import { checkRecipientType, calculateLiquidityRatio, getTransactionHourIST } from '../services/signalService.js';

export const safetyNudgeCheck = async (req, res) => {
    try {
        const userId = req.user.id;
        const amount = req.body.transactionDetails.amount;
        const payeeId = req.body.transactionDetails.payeeId;
        const transactionHour = getTransactionHourIST();

        const recipientType = await checkRecipientType(userId, payeeId);
        const liquidityRatio = await calculateLiquidityRatio(userId, amount);

        const payload = {
            user_id: userId,
            amount: amount,
            hour: transactionHour,
            is_new_recipient: recipientType === 'new',
            liquidity_ratio: liquidityRatio
        };

        const response = await axios.post(
            `${process.env.PHISHING_SERVICE_URL}/generate-safety-nudge`,
            payload
        );

        res.json(response.data);

    } catch (error) {
        res.status(503).json({ error: "Nudge service unavailable" });
    }
}

