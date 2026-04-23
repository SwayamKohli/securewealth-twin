import express from 'express';
import { createRequire } from 'module';
import { recordAuditEvent } from '../services/auditService.js';

const require = createRequire(import.meta.url);
const { processTransaction } = require('../../../security/decision-engine/central_decision.js');

const router = express.Router();

// ============================================================
// DEMO SCENARIOS
// ============================================================
const DEMO_SCENARIOS = {
  round_number_fraud: {
    description: "Round number transfer at night from new device",
    signals: {
      environmental: {
        ipRegion: "Dubai, AE",
        lastLoginRegion: "Ludhiana, PB, IN",
        timeSinceLastLoginMs: 10 * 60 * 1000,
        transactionHourIST: 2,
        networkType: "VPN"
      },
      possession: {
        isRegisteredDevice: false,
        isRooted: true,
        isSIMChanged: true,
        osVersion: "Android 9",
        isOSUpToDate: false
      },
      behavioral: {
        otpEntryMs: 1800,
        keystrokeAvgMs: 40,
        isPasteDetected: true
      },
      structural: {
        last20Amounts: Array(20).fill(50000),
        currentAmount: 50000,
        ninetyDayMedian: 1492
      },
      velocity: {
        recentTransactionTimestamps: [
          Date.now() - 60000,
          Date.now() - 120000,
          Date.now() - 180000
        ],
        currentAmount: 50000,
        burstWindowMs: 300000
      }
    }
  },

  night_owl_attack: {
    description: "Late-night high-value transfer to new recipient",
    signals: {
      environmental: {
        ipRegion: "Amritsar, PB, IN",
        lastLoginRegion: "Chandigarh, PB, IN",
        timeSinceLastLoginMs: 5 * 60 * 60 * 1000,
        transactionHourIST: 1,
        networkType: "PUBLIC_WIFI"
      },
      possession: {
        isRegisteredDevice: false,
        isRooted: false,
        isSIMChanged: true,
        osVersion: "Android 14",
        isOSUpToDate: true
      },
      behavioral: {
        otpEntryMs: 5500,
        keystrokeAvgMs: 155,
        isPasteDetected: true
      },
      structural: {
        last20Amounts: [1493,881,2341,569,4323,1103,783,2253,901,1651,3403,453,2783,1233,893,3153,673,1983,2103,763],
        currentAmount: 1803,
        ninetyDayMedian: 1603
      },
      velocity: {
        recentTransactionTimestamps: [Date.now() - 10 * 60 * 60 * 1000],
        currentAmount: 1803,
        burstWindowMs: 300000
      }
    }
  },

  otp_coercion: {
    description: "OTP entered too fast - possible social engineering",
    signals: {
      environmental: {
        ipRegion: "Ludhiana, PB, IN",
        lastLoginRegion: "Ludhiana, PB, IN",
        timeSinceLastLoginMs: 8 * 60 * 60 * 1000,
        transactionHourIST: 14,
        networkType: "HOME_WIFI"
      },
      possession: {
        isRegisteredDevice: true,
        isRooted: false,
        isSIMChanged: false,
        osVersion: "Android 14",
        isOSUpToDate: true
      },
      behavioral: {
        otpEntryMs: 1800,
        keystrokeAvgMs: 40,
        isPasteDetected: true
      },
      structural: {
        last20Amounts: [1492,879,2341,567,4321,1103,781,2253,901,1651,3401,451,2783,1233,891,3153,673,1983,2103,763],
        currentAmount: 25000,
        ninetyDayMedian: 1500
      },
      velocity: {
        recentTransactionTimestamps: [Date.now() - 24 * 60 * 60 * 1000],
        currentAmount: 25000,
        burstWindowMs: 300000
      }
    }
  },

  legitimate_urgent: {
    description: "Legitimate urgent withdrawal - should ALLOW",
    signals: {
      environmental: {
        ipRegion: "Ludhiana, PB, IN",
        lastLoginRegion: "Ludhiana, PB, IN",
        timeSinceLastLoginMs: 8 * 60 * 60 * 1000,
        transactionHourIST: 14,
        networkType: "HOME_WIFI"
      },
      possession: {
        isRegisteredDevice: true,
        isRooted: false,
        isSIMChanged: false,
        osVersion: "Android 14",
        isOSUpToDate: true
      },
      behavioral: {
        otpEntryMs: 4200,
        keystrokeAvgMs: 180,
        isPasteDetected: false
      },
      structural: {
        last20Amounts: [1492,879,2341,567,4321,1103,781,2253,901,1651,3401,451,2783,1233,891,3153,673,1983,2103,763],
        currentAmount: 120000,
        ninetyDayMedian: 1500
      },
      velocity: {
        recentTransactionTimestamps: [Date.now() - 24 * 60 * 60 * 1000],
        currentAmount: 120000,
        burstWindowMs: 300000
      }
    }
  }
};

// ============================================================
// ROUTE
// ============================================================
router.post('/demo/trigger-scenario', async (req, res) => {
  try {
    const { scenario } = req.body;

    if (!scenario || !DEMO_SCENARIOS[scenario]) {
      return res.status(400).json({
        error: `Invalid scenario. Valid options: ${Object.keys(DEMO_SCENARIOS).join(', ')}`
      });
    }

    const scenarioData = DEMO_SCENARIOS[scenario];

    const txRequest = {
      transactionId: `DEMO-${Date.now()}`,
      accountId: 'DEMO_USER_001',
      amount: scenarioData.signals.structural.currentAmount,
      payeeId: 'demo_payee@upi',
      channel: 'UPI',
      requestTimestamp: Date.now(),
      signals: scenarioData.signals
    };

    // ===============================
    // DECISION ENGINE
    // ===============================
    const decisionRecord = processTransaction(txRequest);

    // ===============================
    // AUDIT LOG (FIX)
    // ===============================
    try {
      await recordAuditEvent({
        user_id: '550e8400-e29b-41d4-a716-446655440000',
        device_id: '11111111-1111-1111-1111-111111111111',
        user_action: 'DEMO_SCENARIO',
        risk_score: decisionRecord.riskScore,
        classification: decisionRecord.riskClassification,
        decision: decisionRecord.decision,
        detected_anomalies: decisionRecord.triggeredFlags,
        breakdown: decisionRecord.signalBreakdown,
        metadata: {
          scenario,
          description: scenarioData.description,
          demo: true,
          compliance_ref: decisionRecord.complianceRef
        }
      });
    } catch (err) {
      console.error('[DEMO AUDIT FAILED]', err.message);
    }

    // ===============================
    // RESPONSE
    // ===============================
    return res.status(200).json({
      scenario,
      description: scenarioData.description,
      riskScore: decisionRecord.riskScore,
      riskClassification: decisionRecord.riskClassification,
      decision: decisionRecord.decision,
      triggeredFlags: decisionRecord.triggeredFlags,
      explanation: decisionRecord.auditNote,
      timestamp: new Date().toISOString()
    });

  } catch (err) {
    console.error('[Demo Endpoint Error]', err);
    return res.status(500).json({
      error: 'Failed to process demo scenario',
      message: err.message
    });
  }
});

export default router;