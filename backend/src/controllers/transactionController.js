import {createRequire} from 'module';
import supabase from "../config/supabase.js";
const require = createRequire(import.meta.url);

const { logFromMLResponse } = require('../../../security/audit/audit_logger.js');


export const allowTransaction = async (req, res) => {
  try {
    // =============================
    // 1. Extract data
    // =============================
    const userId = req.user.id;
    const deviceId = req.deviceContext.deviceId;

    const {
      amount,
      payeeId,
      accountNumber,
      Channel
    } = req.body.transactionDetails;

    // =============================
    // 2. Basic validation
    // =============================
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    if (!accountNumber) {
      return res.status(400).json({ error: "Account number required" });
    }

    // =============================
    // 3. Fetch account
    // =============================
    const { data: account, error: accError } = await supabase
      .from("accounts")
      .select("*")
      .eq("user_id", userId)
      .eq("account_number", accountNumber)
      .single();

    if (accError || !account) {
      return res.status(404).json({ error: "Account not found" });
    }

    // =============================
    // 4. Balance check
    // =============================
    if (account.balance < amount) {
      return res.status(400).json({ error: "Insufficient balance" });
    }

    // =============================
    // 5. Start pseudo-transaction (Supabase doesn't support real TX easily)
    // =============================

    // 5.1 Deduct balance
    const newBalance = account.balance - amount;

    const { error: updateError } = await supabase
      .from("accounts")
      .update({ balance: newBalance })
      .eq("id", account.id);

    if (updateError) {
      throw updateError;
    }

    // =============================
    // 6. Create transaction record
    // =============================
    const { data: txn, error: txnError } = await supabase
      .from("transactions")
      .insert([
        {
          user_id: userId,
          account_number: accountNumber,
          payee_id: payeeId,
          amount: amount,
          channel: Channel,
          status: "SUCCESS",
          type: "DEBIT",
          created_at: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (txnError) {
      throw txnError;
    }

    // Save in audit_logs if transaction successful
    try {
      await logFromMLResponse(req.mlResult, {
        user_id: userId,
        device_id: deviceId,
        user_action: 'transaction',
        session_id: req.sessionId || null,

        // extra metadata
        explaination: req.securityDecision.explainSecurityDecision,
        decision: req.securityDecision.decisionResponse
      });
    } catch (auditErr) {
      console.error('[AUDIT LOG FAILED]', auditErr);
      // do NOT block transaction if audit fails
    }

    // =============================
    // 7. Response
    // =============================
    return res.status(200).json({
      message: "Transaction successful",
      transactionId: txn.id,
      remainingBalance: newBalance
    });

  } catch (err) {
    console.error("Transaction Error:", err);

    return res.status(500).json({
      error: "Transaction failed",
      details: err.message
    });
  }
};