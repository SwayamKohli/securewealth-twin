import supabase from "../config/supabase.js";
import { recordAuditEvent } from "../services/auditService.js";

export const allowTransaction = async (req, res) => {
  try {

    const userId = req.user?.id;
    const deviceId = req.deviceContext?.deviceId || req.deviceContext?.device_id;

    const {
      amount,
      payeeId,
      accountNumber,
      channel
    } = req.body.transactionDetails;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    if (!accountNumber) {
      return res.status(400).json({ error: "Account number required" });
    }

    const { data: account, error: accError } = await supabase
      .from("accounts")
      .select("*")
      .eq("user_id", userId)
      .eq("account_number", accountNumber)
      .single();

    if (accError || !account) {
      return res.status(404).json({ error: "Account not found" });
    }

    if (account.balance < amount) {
      return res.status(400).json({ error: "Insufficient balance" });
    }

    // ============================================================
    // FAST TRACK LOGGING
    // ============================================================
    if (req.securityDecision?.decisionResponse?.fastTrackApplied) {
      try {
        await recordAuditEvent({
          user_id: userId,
          device_id: deviceId,
          user_action: "FAST_TRACK_APPLIED",
          risk_score: req.securityDecision.decisionResponse.riskScore,
          classification: req.securityDecision.decisionResponse.riskClassification,
          decision: req.securityDecision.decisionResponse.decision,
          detected_anomalies: req.securityDecision.decisionResponse.triggeredFlags,
          breakdown: req.securityDecision.decisionResponse.signalBreakdown,
          metadata: {
            fast_track_reason: req.securityDecision.decisionResponse.fastTrackReason,
            fast_track_proof: req.securityDecision.decisionResponse.fastTrackProofRef,
            compliance_ref: req.securityDecision.decisionResponse.complianceRef
          }
        });
      } catch (auditErr) {
        console.error('[AUDIT LOG FAILED: FAST_TRACK]', auditErr.message);
      }

      res.locals.fastTrackMetadata = {
        reason: req.securityDecision.decisionResponse.fastTrackReason,
        proofRef: req.securityDecision.decisionResponse.fastTrackProofRef,
        appliedAt: new Date().toISOString()
      };
    }

    // ============================================================
    // UPDATE BALANCE
    // ============================================================
    const newBalance = account.balance - amount;

    const { error: updateError } = await supabase
      .from("accounts")
      .update({ balance: newBalance })
      .eq("id", account.id);

    if (updateError) throw updateError;

    // ============================================================
    // INSERT TRANSACTION
    // ============================================================
    const { data: txn, error: txnError } = await supabase
      .from("transactions")
      .insert([
        {
          user_id: userId,
          account_number: accountNumber,
          payee_id: payeeId,
          amount: amount,
          channel: channel,
          status: "SUCCESS",
          type: "DEBIT",
          created_at: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (txnError) throw txnError;

    // ============================================================
    // FINAL TRANSACTION AUDIT LOG
    // ============================================================
    try {
      await recordAuditEvent({
        user_id: userId,
        device_id: deviceId,
        user_action: "TRANSACTION_SUCCESS",
        risk_score: req.securityDecision?.decisionResponse?.riskScore || 0,
        classification: req.securityDecision?.decisionResponse?.riskClassification || "LOW",
        decision: req.securityDecision?.decisionResponse?.decision || "APPROVE",
        detected_anomalies: req.securityDecision?.decisionResponse?.triggeredFlags || [],
        breakdown: req.securityDecision?.decisionResponse?.signalBreakdown || {},
        metadata: {
          transaction_id: txn.id,
          amount,
          channel,
          compliance_ref: req.securityDecision?.decisionResponse?.complianceRef
        }
      });
    } catch (auditErr) {
      console.error('[AUDIT LOG FAILED]', auditErr.message);
    }

    return res.status(200).json({
      message: "Transaction successful",
      transactionId: txn.id,
      remainingBalance: newBalance,
      fastTrack: res.locals.fastTrackMetadata || null
    });

  } catch (err) {

    console.error("Transaction Error:", err);

    return res.status(500).json({
      error: "Transaction failed",
      details: err.message
    });
  }
};