import axios from 'axios';
import {
  checkRecipientType,
  calculateLiquidityRatio,
  getTransactionHourIST
} from '../services/signalService.js';

export const safetyNudgeCheck = async (req, res) => {
  try {
    const isAuthenticatedUser = !!req.user?.id;
    const userId = req.user?.id || null;

    const amount =
      req.body?.transactionDetails?.amount ||
      req.body?.amount ||
      10000;

    const payeeId =
      req.body?.transactionDetails?.payeeId ||
      req.body?.payeeId ||
      'demo-payee';

    const transactionHour = getTransactionHourIST();

    let recipientType = 'new';
    let liquidityRatio = 0.5;

    if (isAuthenticatedUser) {
      try {
        recipientType = await checkRecipientType(userId, payeeId);
      } catch (err) {
        console.warn('[RECIPIENT_CHECK_FALLBACK]', err.message);
      }

      try {
        liquidityRatio = await calculateLiquidityRatio(userId, amount);
      } catch (err) {
        console.warn('[LIQUIDITY_FALLBACK]', err.message);
      }
    }

    const payload = {
      user_id: userId || 'demo-user',
      amount: Number(amount),
      hour: transactionHour,
      is_new_recipient: recipientType === 'new',
      liquidity_ratio: liquidityRatio
    };

    const serviceUrl = process.env.NUDGE_SERVICE_URL;

    const response = await axios.post(
      `${serviceUrl}/generate-safety-nudge`,
      payload,
      { timeout: 5000 }
    );

    return res.status(200).json(response.data);

  } catch (error) {
    console.error('[NUDGE ERROR]', error.message);

    return res.status(503).json({
      error: 'Nudge service unavailable'
    });
  }
};