import { createRequire } from 'module';
import axios from 'axios';


const require = createRequire(import.meta.url);

const { processTransaction, explainDecision } =
    require('../../../security/decision-engine/central_decision.js');

const { logFromMLResponse } =
    require('../../../security/audit/audit_logger.js');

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


function prepareSecurityPayload(req) {
    const transactionId = randomUUID();

    return {
        transactionId,
        accountId: req.body.transactionDetails.accountNumber,
        amount: req.body.transactionDetails.amount,
        payeeId: req.body.transactionDetails.payeeId,
        channel: req.body.transactionDetails.channel,

        fastTrackOverride: {
            reasonCode: req.body.fastTrackOverride?.reasonCode,
            proofRef: req.body.fastTrackOverride?.proofRef,
            officerId: req.body.fastTrackOverride?.officerId
        },

        signals: {
            environment: {
                ipRegion: await getIPRegion(req.headers['x-forwarded-for'] || req.ip),
                lastLoginRegion: await getLastLoginRegion(req.user.id),
                timeSinceLastLoginMs: await getTimeSinceLastLoginMs(req.user.id),
                transactionHourIST: getTransactionHourIST(),
                networkType: req.body.signals.environment.networkType
            },

            possesion: {
                isRegisteredDevice: !isNewDevice(req.deviceContext.deviceId, req.user.id),
                isRooted: req.body.signals.possesion.isRooted,
                isSIMChanged: !req.body.simResult.trusted,
                osVersion: req.body.signals.possesion.osVersion,
                isOSUpToDate: req.body.signals.possesion.isOSUpToDate
            },

            behavioural: {
                otpEntryMs: req.body.signals.behavioural.otpEntryMs,
                keystrokeAvgMs: req.body.signals.behavioural.keystrokeAvgMs,
                isPasteDetected: req.body.signals.behavioural.isPasteDetected
            },

            structural: {
                last20Amounts: await getLastNTransactionAmounts(req.user.id, 20),
                currentAmount: req.body.transactionDetails.amount,
                ninetyDayMedian: await getNinetyDayMedianTransactionAmount(req.user.id)
            },

            velocity: {
                recentTransactionTimestamps: await getRecentTransactionTimestamps(req.user.id, 5),
                currentAmount: req.body.transactionDetails.amount,
                burstWindowMs: req.body.signals.velocity.burstWindowMs || 300000
            }
        }
    };
}



const intentSecurityMiddleware = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { deviceId } = req.deviceContext;


        const mlPayload = {
            user_id: userId,
            amount: req.body.amount,
            is_round_number: isRoundNumber(req.body.amount),
            recipient_type: checkRecipientType(req.body.payeeId, userId),
            otp_entry_time_sec: req.body.otpEntryTimeSec,
            is_new_device: isNewDevice(deviceId, userId),
            liquidity_ratio: calculateLiquidityRatio(
                userId,
                req.body.amount,
                req.body.accountNumber
            ),
            timestamp: new Date().toISOString(),
            goal_type: req.body.goalType
        };
        const mlResponse = await axios.post(
            `${process.env.ML_SERVICE_URL}/detect-anomaly`,
            mlPayload
        );
        const mlResult = mlResponse.data;


        const securityPayload = prepareSecurityPayload(req);
        const decisionResponse = await processTransaction(securityPayload);
        const explainSecurityDecision = await explainDecision(decisionResponse);


        req.securityDecision = { decisionResponse, explainSecurityDecision };
        req.mlResult = mlResult;


        // try {
        //     await logFromMLResponse(mlResult, {
        //         user_id: userId,
        //         device_id: deviceId,
        //         user_action: 'transaction',
        //         session_id: req.sessionId || null,

        //         // extra metadata
        //         explaination: explainSecurityDecision,
        //         decision: decisionResponse
        //     });
        // } catch (auditErr) {
        //     console.error('[AUDIT LOG FAILED]', auditErr);
        //     // do NOT block transaction if audit fails
        // }

        if (mlResult.action === 'BLOCK') {
            try {
            await logFromMLResponse(mlResult, {
                user_id: userId,
                device_id: deviceId,
                user_action: 'transaction',
                session_id: req.sessionId || null,

                // extra metadata
                explaination: explainSecurityDecision,
                decision: decisionResponse
            });
        } catch (auditErr) {
            console.error('[AUDIT LOG FAILED: TRANSACTION BLOCKED]', auditErr);
        }
            return res.status(403).json({
                error: 'Transaction blocked by security layer',
                mlResult,
                securityDecision: decisionResponse,
                securityExplanation: explainSecurityDecision
            });
        }

        console.log('ML RESULT:', mlResult);
        console.log('SECURITY RESPONSE:', decisionResponse);

        next();

    } catch (err) {
        console.error('[SECURITY MIDDLEWARE ERROR]', err);

        return res.status(500).json({
            error: 'Security processing failed',
            message: err.message
        });
    }
};

export default intentSecurityMiddleware;