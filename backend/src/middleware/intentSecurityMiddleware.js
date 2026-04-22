import { createRequire } from 'module';
import axios from 'axios';

const require = createRequire(import.meta.url);

const { processTransaction, explainDecision } = require('../../../security/decision-engine/central_decision.js');
const { logSecurityEvent } = require('../../../security/utils/audit_logger.js');

const { randomUUID } = require('crypto');

import {
  isRoundNumber,
  checkRecipientType,
  isNewDevice,
  calculateLiquidityRatio,
  getIPRegion,
  getLastLoginRegion,
  getTimeSinceLastLoginMs,
  getTransactionHourIST,
  getLastNTransactionAmounts,
  getNinetyDayMedianTransactionAmount,
  getRecentTransactionTimestamps
} from '../services/signalService.js';


async function prepareSecurityPayload(req, userId, device_id) {

  const transactionId = randomUUID();

  return {
    transactionId,

    accountId: req.body.transactionDetails.accountNumber,
    amount: req.body.transactionDetails.amount,
    payeeId: req.body.transactionDetails.payeeId,

    // FIX: channel case mismatch
    channel: req.body.transactionDetails.Channel,

    fastTrackOverride: req.body.fastTrackOverride,

    signals: {

      environmental: {
        ipRegion: await getIPRegion(req.headers['x-forwarded-for'] || req.ip),
        lastLoginRegion: await getLastLoginRegion(userId),
        timeSinceLastLoginMs: await getTimeSinceLastLoginMs(userId),
        transactionHourIST: getTransactionHourIST(),
        networkType: req.body.signals?.environmental?.networkType || 'UNKNOWN'
      },

      possession: {
        isRegisteredDevice: !(await isNewDevice(device_id, userId)),
        isRooted: req.body.signals?.possession?.isRooted || false,
        isSIMChanged: !req.simResult?.trusted,
        osVersion: req.body.signals?.possession?.osVersion || 'unknown',
        isOSUpToDate: req.body.signals?.possession?.isOSUpToDate || true
      },

      behavioral: {
        otpEntryMs:
          req.body.signals?.behavioral?.otpEntryMs ||
          (req.body.transactionDetails.otpEntryTimeSec || 4) * 1000,

        keystrokeAvgMs: req.body.signals?.behavioral?.keystrokeAvgMs || 0,
        isPasteDetected: req.body.signals?.behavioral?.isPasteDetected || false
      },

      structural: {
        last20Amounts: await getLastNTransactionAmounts(userId, 20),
        currentAmount: req.body.transactionDetails.amount,
        ninetyDayMedian: await getNinetyDayMedianTransactionAmount(userId)
      },

      velocity: {
        recentTransactionTimestamps: await getRecentTransactionTimestamps(userId, 5),
        currentAmount: req.body.transactionDetails.amount,
        burstWindowMs: req.body.signals?.velocity?.burstWindowMs || 300000
      }
    }
  };
}


const intentSecurityMiddleware = async (req, res, next) => {

  try {

    // ------------------------------------------------
    // SAFE USER + DEVICE IDS
    // ------------------------------------------------

    let userId = req.user.id;
    let device_id = req.deviceContext.device_id;

    // DEMO MODE UUID FIX
    if (process.env.DEMO_MODE === 'true') {

      userId = '550e8400-e29b-41d4-a716-446655440000';
      device_id = '11111111-1111-1111-1111-111111111111';

      console.log('[DEMO MODE] Using mock UUIDs');
    }


    // ------------------------------------------------
    // ML SERVICE PAYLOAD
    // ------------------------------------------------

    const mlPayload = {

      user_id: userId,

      amount: req.body.transactionDetails.amount,

      is_round_number: isRoundNumber(req.body.transactionDetails.amount),

      recipient_type: await checkRecipientType(
        userId,
        req.body.transactionDetails.payeeId
      ),

      otp_entry_time_sec: req.body.transactionDetails.otpEntryTimeSec || 4,

      is_new_device: await isNewDevice(device_id, userId),

      liquidity_ratio: await calculateLiquidityRatio(
        userId,
        req.body.transactionDetails.amount,
        req.body.transactionDetails.accountNumber
      ),

      timestamp: new Date().toISOString(),

      goal_type: req.body.transactionDetails.goalType || 'general'
    };


    const mlResponse = await axios.post(
      `${process.env.ML_SERVICE_URL}/detect-anomaly`,
      mlPayload,
      { timeout: 5000 }
    );

    const mlResult = mlResponse.data;


    // ------------------------------------------------
    // PREPARE SECURITY PAYLOAD
    // ------------------------------------------------

    const securityPayload = await prepareSecurityPayload(req, userId, device_id);


    // ------------------------------------------------
    // FAST TRACK VALIDATION
    // ------------------------------------------------

    if (req.body.fastTrackOverride?.reasonCode) {

      const { reasonCode, proofRef, officerId } = req.body.fastTrackOverride;

      const validReasons = [
        'MEDICAL_EMERGENCY',
        'RECURRING_PAYEE_VERIFIED',
        'GOVERNMENT_UTILITY',
        'BRANCH_OFFICER_ASSISTED',
        'SENIOR_CITIZEN_DAYTIME'
      ];

      if (!validReasons.includes(reasonCode)) {

        console.warn(`[FastTrack] Invalid reasonCode: ${reasonCode}`);

        delete req.body.fastTrackOverride;
        delete securityPayload.fastTrackOverride;
      }

      const reasonsRequiringProof = [
        'RECURRING_PAYEE_VERIFIED',
        'GOVERNMENT_UTILITY',
        'BRANCH_OFFICER_ASSISTED',
        'SENIOR_CITIZEN_DAYTIME'
      ];

      if (reasonsRequiringProof.includes(reasonCode) && !proofRef) {

        console.warn(`[FastTrack] Missing proofRef for reason: ${reasonCode}`);

        delete req.body.fastTrackOverride;
        delete securityPayload.fastTrackOverride;
      }

      if (reasonCode === 'BRANCH_OFFICER_ASSISTED' && !officerId) {

        console.warn(`[FastTrack] Missing officerId for BRANCH_OFFICER_ASSISTED`);

        delete req.body.fastTrackOverride;
        delete securityPayload.fastTrackOverride;
      }

      console.log(`[FastTrack] Override requested: ${reasonCode}`);
    }


    // ------------------------------------------------
    // DECISION ENGINE
    // ------------------------------------------------

    const decisionResponse = await processTransaction(securityPayload);

    const explainSecurityDecision =
      await explainDecision(decisionResponse);

    req.securityDecision = {
      decisionResponse,
      explainSecurityDecision
    };

    req.mlResult = mlResult;


    // ------------------------------------------------
    // AUDIT LOG
    // ------------------------------------------------

    try {

      await logSecurityEvent({

        user_id: userId,
        device_id,

        user_action: 'TRANSACTION_EVALUATION',

        risk_score: mlResult.risk_score,

        classification:
          mlResult.risk_score <= 35
            ? 'LOW'
            : mlResult.risk_score <= 75
            ? 'MEDIUM'
            : 'HIGH',

        decision:
          mlResult.action === 'ALLOW'
            ? 'APPROVE'
            : mlResult.action === 'CHALLENGE'
            ? 'CHALLENGE'
            : 'BLOCK_REVIEW',

        detected_anomalies: mlResult.reasons || [],

        breakdown: {}
      });

    } catch (auditErr) {

      console.error('[AUDIT LOG FAILED]', auditErr.message);
    }


    // ------------------------------------------------
    // SECURITY ENFORCEMENT
    // ------------------------------------------------

    if (mlResult.action === 'BLOCK' || decisionResponse.decision === 'BLOCK') {

      return res.status(403).json({

        status: 'BLOCKED',

        riskScore: mlResult.risk_score,

        flags: decisionResponse.triggeredFlags,

        explanation: explainSecurityDecision.customerFacing,

        message: 'Transaction blocked by security layer'
      });
    }


    if (mlResult.action === 'CHALLENGE' || decisionResponse.decision === 'WARN') {

      return res.status(200).json({

        status: 'CHALLENGE_REQUIRED',

        challenge: decisionResponse.challenge || 'BIOMETRIC_FACEID',

        riskScore: mlResult.risk_score,

        flags: decisionResponse.triggeredFlags,

        message: 'Additional verification required'
      });
    }


    next();

  }

  catch (err) {

    console.error('[IntentSecurityMiddleware Error]', err);

    return res.status(500).json({

      status: 'INTERNAL_ERROR',

      message: 'Security processing failed. Transaction held as precaution.'
    });
  }
};


export default intentSecurityMiddleware;