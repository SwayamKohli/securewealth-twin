/**
 * @file intentSecurityMiddleware.js
 * @description Core security orchestration layer for SecureWealth Twin
 *
 * Responsibilities:
 * 1. Extract transaction context + user identity
 * 2. Call AI/ML service for anomaly detection (Port 8000)
 * 3. Build 5-signal payload for security decision engine
 * 4. Call Central Decision Engine (security/decision-engine/central_decision.js)
 * 5. Log audit event to immutable store
 * 6. Enforce decision: ALLOW / WARN / BLOCK
 *
 * @architect Vishwas + Mahak
 * @compliance RBI/2025-26/219 | NIST SP 800-63B | Zero Third-Party Trust
 */

import { createRequire } from 'module';
import axios from 'axios';
import supabase from '../config/supabase.js';

const require = createRequire(import.meta.url);

// Import Security modules (CommonJS)
const { processTransaction, explainDecision } = require('../../../security/decision-engine/central_decision.js');
const { logSecurityEvent } = require('../../../security/utils/audit_logger.js');
const { randomUUID } = require('crypto');

// Import signal extraction functions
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

/**
 * Prepare the 5-signal payload for the Central Decision Engine
 * @param {Object} req - Express request object
 * @param {string} userId - Authenticated user ID
 * @param {string} device_id - Fingerprinted device ID
 * @returns {Object} Security payload matching TransactionRequest schema
 */
async function prepareSecurityPayload(req, userId, device_id) {
  const transactionId = randomUUID();

  return {
    transactionId,
    accountId: req.body.transactionDetails?.accountNumber || 'UNKNOWN',
    amount: req.body.transactionDetails?.amount || 0,
    payeeId: req.body.transactionDetails?.payeeId || 'UNKNOWN',
    channel: req.body.transactionDetails?.channel || 'UPI',

    // Fast-track override (optional)
    fastTrackOverride: req.body.fastTrackOverride,

    // The 5 signals per SURAKSHA Framework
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
        isSIMChanged: !req.simResult?.trusted, // From SIM validation middleware
        osVersion: req.body.signals?.possession?.osVersion || 'unknown',
        isOSUpToDate: req.body.signals?.possession?.isOSUpToDate || true
      },

      behavioral: {
        // Convert seconds to milliseconds for consistency with security engine
        otpEntryMs:
          req.body.signals?.behavioral?.otpEntryMs ||
          (req.body.transactionDetails?.otpEntryTimeSec || 4) * 1000,
        keystrokeAvgMs: req.body.signals?.behavioral?.keystrokeAvgMs || 0,
        isPasteDetected: req.body.signals?.behavioral?.isPasteDetected || false
      },

      structural: {
        last20Amounts: await getLastNTransactionAmounts(userId, 20),
        currentAmount: req.body.transactionDetails?.amount || 0,
        ninetyDayMedian: await getNinetyDayMedianTransactionAmount(userId)
      },

      velocity: {
        recentTransactionTimestamps: await getRecentTransactionTimestamps(userId, 5),
        currentAmount: req.body.transactionDetails?.amount || 0,
        burstWindowMs: req.body.signals?.velocity?.burstWindowMs || 300000
      }
    }
  };
}

/**
 * Main middleware function — orchestrates the full security pipeline
 */
const intentSecurityMiddleware = async (req, res, next) => {
  try {
    // ============================================================
    // 1. Extract authenticated context
    // ============================================================
    let userId = req.user?.id;
    let device_id = req.deviceContext?.device_id;

    // Demo mode override (for judge testing)
    if (process.env.DEMO_MODE === 'true') {
      userId = '550e8400-e29b-41d4-a716-446655440000';
      device_id = '11111111-1111-1111-1111-111111111111';
    }

    if (!userId || !device_id) {
      return res.status(401).json({
        status: 'UNAUTHORIZED',
        message: 'Missing authentication or device context'
      });
    }

    // ============================================================
    // 2. Call AI/ML Anomaly Detection Service (Port 8000)
    // ============================================================
    const mlPayload = {
      user_id: userId,
      amount: req.body.transactionDetails?.amount || 0,
      is_round_number: isRoundNumber(req.body.transactionDetails?.amount),
      recipient_type: await checkRecipientType(userId, req.body.transactionDetails?.payeeId),
      otp_entry_time_sec: req.body.transactionDetails?.otpEntryTimeSec || 4,
      is_new_device: await isNewDevice(device_id, userId),
      liquidity_ratio: await calculateLiquidityRatio(
        userId,
        req.body.transactionDetails?.amount,
        req.body.transactionDetails?.accountNumber
      ),
      timestamp: new Date().toISOString(),
      goal_type: req.body.transactionDetails?.goalType || 'general'
    };

    let mlResult;
    try {
      const mlResponse = await axios.post(
        `${process.env.ML_SERVICE_URL || 'http://localhost:8000'}/detect-anomaly`,
        mlPayload,
        { timeout: 5000 } // Fail fast if AI service is down
      );
      mlResult = mlResponse.data;
    } catch (mlErr) {
      console.warn('[ML_SERVICE_UNAVAILABLE]', mlErr.message);
      // Fail secure: treat as high risk if AI service is unreachable
      mlResult = {
        risk_score: 100,
        action: 'BLOCK',
        reasons: ['AI service unavailable — security precaution'],
        baseline_used: 'global_fallback'
      };
    }

    // ============================================================
    // 3. Build security payload + call Central Decision Engine
    // ============================================================
    const securityPayload = await prepareSecurityPayload(req, userId, device_id);
    const decisionResponse = processTransaction(securityPayload);
    const explainSecurityDecision = explainDecision(decisionResponse);

    // Attach to request for downstream controllers
    req.securityDecision = { decisionResponse, explainSecurityDecision };
    req.mlResult = mlResult;

    // ============================================================
    // 4. Immutable audit logging (Supabase PostgreSQL)
    // ============================================================
    try {
      await logSecurityEvent({
        user_id: userId,
        device_id,
        user_action: `TRANSACTION_INIT:${req.body.transactionDetails?.channel || 'UNKNOWN'}`,
        risk_score: decisionResponse.riskScore,
        classification: decisionResponse.riskClassification,
        decision: decisionResponse.decision,
        detected_anomalies: decisionResponse.triggeredFlags,
        breakdown: decisionResponse.signalBreakdown,
        metadata: {
          ml_risk_score: mlResult.risk_score,
          ml_action: mlResult.action,
          ml_reasons: mlResult.reasons,
          transaction_amount: req.body.transactionDetails?.amount,
          payee_id: req.body.transactionDetails?.payeeId
        }
      });
    } catch (auditErr) {
      console.error('[AUDIT_LOG_FAILED]', auditErr.message);
      // Do NOT block transaction if audit fails — but log the failure
    }

    // ============================================================
    // 5. Enforce decision: ALLOW / WARN / BLOCK
    // ============================================================

    // BLOCK: Terminate immediately — funds must not move
    if (decisionResponse.decision === 'BLOCK' || mlResult.action === 'BLOCK') {
      return res.status(403).json({
        status: 'BLOCKED',
        riskScore: decisionResponse.riskScore,
        flags: decisionResponse.triggeredFlags,
        explanation: explainSecurityDecision.customerFacing,
        message: 'Transaction blocked due to high security risk',
        auditNote: decisionResponse.auditNote
      });
    }

    // WARN: Return challenge instruction — frontend triggers biometric step-up
    if (decisionResponse.decision === 'WARN' || mlResult.action === 'CHALLENGE') {
      return res.status(200).json({
        status: 'CHALLENGE_REQUIRED',
        challenge: decisionResponse.challenge || 'BIOMETRIC_FACEID',
        riskScore: decisionResponse.riskScore,
        flags: decisionResponse.triggeredFlags,
        explanation: explainSecurityDecision.customerFacing,
        message: 'Additional verification required to proceed'
      });
    }

    // ALLOW: Proceed to transaction controller
    next();

  } catch (err) {
    console.error('[IntentSecurityMiddleware CRITICAL ERROR]', err);

    // Fail secure: block transaction on any unexpected error
    return res.status(500).json({
      status: 'INTERNAL_ERROR',
      message: 'Security processing failed. Transaction held as precaution.',
      detail: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

export default intentSecurityMiddleware;