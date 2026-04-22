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

async function prepareSecurityPayload(req) {
  const transactionId = randomUUID();
  return {
    transactionId,
    accountId: req.body.transactionDetails.accountNumber,
    amount: req.body.transactionDetails.amount,
    payeeId: req.body.transactionDetails.payeeId,
    channel: req.body.transactionDetails.channel,
    fastTrackOverride: req.body.fastTrackOverride,
    signals: {
      environmental: {
        ipRegion: await getIPRegion(req.headers['x-forwarded-for'] || req.ip),
        lastLoginRegion: await getLastLoginRegion(req.user.id),
        timeSinceLastLoginMs: await getTimeSinceLastLoginMs(req.user.id),
        transactionHourIST: getTransactionHourIST(),
        networkType: req.body.signals?.environmental?.networkType || 'UNKNOWN'
      },
      possession: {
        isRegisteredDevice: !await isNewDevice(req.deviceContext.device_id, req.user.id),
        isRooted: req.body.signals?.possession?.isRooted || false,
        isSIMChanged: !req.simResult?.trusted,
        osVersion: req.body.signals?.possession?.osVersion || 'unknown',
        isOSUpToDate: req.body.signals?.possession?.isOSUpToDate || true
      },
      behavioral: {
        otpEntryMs: req.body.signals?.behavioral?.otpEntryMs || req.body.transactionDetails.otpEntryTimeSec * 1000,
        keystrokeAvgMs: req.body.signals?.behavioral?.keystrokeAvgMs || 0,
        isPasteDetected: req.body.signals?.behavioral?.isPasteDetected || false
      },
      structural: {
        last20Amounts: await getLastNTransactionAmounts(req.user.id, 20),
        currentAmount: req.body.transactionDetails.amount,
        ninetyDayMedian: await getNinetyDayMedianTransactionAmount(req.user.id)
      },
      velocity: {
        recentTransactionTimestamps: await getRecentTransactionTimestamps(req.user.id, 5),
        currentAmount: req.body.transactionDetails.amount,
        burstWindowMs: req.body.signals?.velocity?.burstWindowMs || 300000
      }
    }
  };
}

const intentSecurityMiddleware = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { device_id } = req.deviceContext;

    // 1. Call AI/ML Gateway for Fraud Detection
    const mlPayload = {
      user_id: userId,
      amount: req.body.transactionDetails.amount,
      is_round_number: isRoundNumber(req.body.transactionDetails.amount),
      recipient_type: await checkRecipientType(userId, req.body.transactionDetails.payeeId),
      otp_entry_time_sec: req.body.transactionDetails.otpEntryTimeSec,
      is_new_device: await isNewDevice(device_id, userId),
      liquidity_ratio: await calculateLiquidityRatio(userId, req.body.transactionDetails.amount, req.body.transactionDetails.accountNumber),
      timestamp: new Date().toISOString(),
      goal_type: req.body.transactionDetails.goalType
    };

    const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/detect-anomaly`, mlPayload, { timeout: 5000 });
    const mlResult = mlResponse.data;

    // 2. Call Vishwas's Central Decision Engine for RBI Compliance & Fast-Track
    const securityPayload = await prepareSecurityPayload(req);
    const decisionResponse = await processTransaction(securityPayload);
    const explainSecurityDecision = await explainDecision(decisionResponse);

    req.securityDecision = { decisionResponse, explainSecurityDecision };
    req.mlResult = mlResult;

    // 3. Audit Logging
    try {
      await logSecurityEvent({
        user_id: userId,
        device_id,
        user_action: 'TRANSACTION_EVALUATION',
        risk_score: mlResult.risk_score,
        classification: mlResult.risk_score <= 35 ? 'LOW' : mlResult.risk_score <= 75 ? 'MEDIUM' : 'HIGH',
        decision: mlResult.action === 'ALLOW' ? 'APPROVE' : mlResult.action === 'CHALLENGE' ? 'CHALLENGE' : 'BLOCK_REVIEW',
        detected_anomalies: mlResult.reasons || [],
        breakdown: {}
      });
    } catch (auditErr) {
      console.error('[AUDIT LOG FAILED]', auditErr.message);
    }

    // 4. Enforce Decision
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

    // 5. Pass to Controller (ALLOW)
    next();
  } catch (err) {
    console.error('[IntentSecurityMiddleware Error]', err);
    // Fail-Secure: If security processing fails, block the transaction
    return res.status(500).json({ 
      status: 'INTERNAL_ERROR',
      message: 'Security processing failed. Transaction held as precaution.' 
    });
  }
};

export default intentSecurityMiddleware;