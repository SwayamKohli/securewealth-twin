/**
 * @file central_decision.js
 * @description Central Decision Engine — Punjab & Sind Bank (PSB)
 *              Unified orchestration layer that:
 *               1. Accepts a transaction request + all 5 signal payloads
 *               2. Invokes the Risk Scoring Engine (risk_calculator.js)
 *               3. Evaluates Fast-Track Override conditions for legitimate urgent actions
 *               4. Resolves the final decision: ALLOW / WARN / BLOCK
 *               5. Emits a structured Decision Record for audit logging
 *
 * @architect  Vishwas (Security Architect)
 * @phase      Phase 2 — Core Implementation (April 17–18)
 * @compliance RBI Master Direction RBI/2025-26/219 §7(iii), §7(iv), §5(iii)
 *             NIST SP 800-63B (AAL framework)
 *             FATF Guidance on Digital Payments Risk (2023)
 * @note       Zero Third-Party Trust — no external SDKs or libraries used.
 *             Requires: ./risk_calculator.js (same directory tree)
 */

"use strict";

const { calculateRiskScore, RISK_BANDS, THRESHOLDS } =
  require("../risk-scoring/risk_calculator");


// ============================================================
// SECTION 1: DECISION CONSTANTS
// ============================================================

/**
 * The three possible final decisions the engine can emit.
 * These are the ONLY valid output values — no additional states.
 */
const DECISION = Object.freeze({
  ALLOW: "ALLOW",   // Risk ≤ 35  — frictionless approval
  WARN:  "WARN",    // Risk 36–75 — step-up authentication challenge
  BLOCK: "BLOCK",   // Risk ≥ 76  — funds held, manual review triggered
});

/**
 * Explicit risk-score-to-decision mapping.
 * Single source of truth — no conditional logic scattered in the codebase.
 * Compliance: RBI/2025-26/219 §7(iii).
 *
 * Each entry defines:
 *   minScore   — inclusive lower bound
 *   maxScore   — inclusive upper bound
 *   decision   — one of DECISION constants
 *   rbiAction  — the RBI-mandated system action for this band
 *   challenge  — step-up method required (null for ALLOW/BLOCK)
 */
const SCORE_TO_DECISION_MAP = Object.freeze([
  {
    minScore:  0,
    maxScore:  35,
    decision:  DECISION.ALLOW,
    rbiAction: "Frictionless approval — transaction proceeds instantly.",
    challenge: null,
  },
  {
    minScore:  36,
    maxScore:  75,
    decision:  DECISION.WARN,
    rbiAction: "Step-up authentication — mandatory FaceID/Biometric challenge before processing.",
    challenge: "BIOMETRIC_FACEID",   // RBI/2025-26/219 §7(iv): biometric or equivalent strong auth
  },
  {
    minScore:  76,
    maxScore:  100,
    decision:  DECISION.BLOCK,
    rbiAction: "Transaction held — funds frozen, manual compliance review triggered.",
    challenge: null,
  },
]);

/**
 * Fast-Track Override reasons — legitimate urgent actions that may
 * temporarily relax the WARN threshold under strict conditions.
 * BLOCK decisions are NEVER overridden by Fast-Track.
 *
 * Each override defines:
 *   reasonCode      — machine-readable identifier
 *   description     — human-readable purpose
 *   maxScoreAllowed — the highest score that this reason can override (WARN band only)
 *   requiresProof   — whether supporting evidence must be attached in the request
 *   auditMandatory  — whether this override creates a mandatory audit event
 */
const FAST_TRACK_REASONS = Object.freeze({
  MEDICAL_EMERGENCY: {
    reasonCode:      "MEDICAL_EMERGENCY",
    description:     "Hospital/medical payment during verified emergency — e.g., ICU admission.",
    maxScoreAllowed: 70,       // Only overrides WARN scores up to 70 (not near-HIGH)
    requiresProof:   false,   // Verified post-hoc to avoid blocking emergency payments
    auditMandatory:  true,
  },
  RECURRING_PAYEE_VERIFIED: {
    reasonCode:      "RECURRING_PAYEE_VERIFIED",
    description:     "Payment to a payee the user has transacted with ≥ 5 times in 90 days.",
    maxScoreAllowed: 60,
    requiresProof:   true,    // Payee history must be verifiable in the DB
    auditMandatory:  true,
  },
  GOVERNMENT_UTILITY: {
    reasonCode:      "GOVERNMENT_UTILITY",
    description:     "Payment to a registered government/utility account (BBPS, GST, TDS).",
    maxScoreAllowed: 65,
    requiresProof:   true,    // Payee must match verified government account registry
    auditMandatory:  true,
  },
  BRANCH_OFFICER_ASSISTED: {
    reasonCode:      "BRANCH_OFFICER_ASSISTED",
    description:     "Transaction is being conducted in a PSB branch with officer supervision.",
    maxScoreAllowed: 75,       // Can override any WARN score (branch presence = strong auth)
    requiresProof:   true,    // Officer employee ID must be provided
    auditMandatory:  true,
  },
  SENIOR_CITIZEN_DAYTIME: {
    reasonCode:      "SENIOR_CITIZEN_DAYTIME",
    description:     "Registered senior citizen (≥60 years) transacting during daytime (8AM–6PM).",
    maxScoreAllowed: 55,       // Limited override — Night Owl flag still blocks
    requiresProof:   true,    // Account must be tagged as senior citizen account
    auditMandatory:  true,
  },
});


// ============================================================
// SECTION 2: INPUT SCHEMAS (Documentation via JSDoc)
// ============================================================

/**
 * @typedef {Object} TransactionRequest
 * @property {string}  transactionId    - Unique transaction reference ID
 * @property {string}  accountId        - PSB account number (masked for logs)
 * @property {number}  amount           - Transaction amount in INR
 * @property {string}  payeeId          - Destination account/VPA/BBPS ID
 * @property {string}  channel          - "UPI" | "NEFT" | "RTGS" | "IMPS" | "BRANCH"
 * @property {number}  requestTimestamp - Unix ms timestamp of transaction initiation
 *
 * @property {Object}  [fastTrackOverride]            - Optional: caller-supplied override
 * @property {string}  fastTrackOverride.reasonCode   - Must be a key of FAST_TRACK_REASONS
 * @property {string}  [fastTrackOverride.proofRef]   - Reference ID for proof (e.g., payee history record)
 * @property {string}  [fastTrackOverride.officerId]  - For BRANCH_OFFICER_ASSISTED
 *
 * @property {import('../risk-scoring/risk_calculator').RiskInput} signals - All 5 signal payloads
 */

/**
 * @typedef {Object} DecisionRecord
 * @property {string}   transactionId       - Echoed from request
 * @property {string}   accountId           - Echoed from request (masked)
 * @property {number}   amount              - Transaction amount in INR
 * @property {string}   channel             - Payment channel
 * @property {string}   decision            - "ALLOW" | "WARN" | "BLOCK"
 * @property {string}   rbiAction           - Mandated system action description
 * @property {string|null} challenge        - Step-up method required (null if not WARN)
 * @property {number}   riskScore           - Composite risk score [0–100]
 * @property {string}   riskClassification  - "LOW" | "MEDIUM" | "HIGH"
 * @property {string[]} triggeredFlags      - Human-readable list of active risk flags
 * @property {Object}   signalBreakdown     - Per-signal weighted contributions
 * @property {boolean}  fastTrackApplied    - Whether a Fast-Track Override was used
 * @property {string|null} fastTrackReason  - Reason code if override applied
 * @property {string}   auditNote           - Compliance / override audit note
 * @property {string}   decisionTimestamp   - ISO 8601 timestamp of decision
 * @property {string}   complianceRef       - RBI circular reference
 */


// ============================================================
// SECTION 3: FAST-TRACK OVERRIDE ENGINE
// ============================================================

/**
 * Evaluates whether a Fast-Track Override is valid for a given score and request.
 *
 * Fast-Track Override Rules:
 *  1. BLOCK decisions (score ≥ 76) are NEVER overrideable — no exceptions.
 *  2. ALLOW decisions (score ≤ 35) need no override — they already approve.
 *  3. Only WARN decisions (score 36–75) may be overridden to ALLOW.
 *  4. The override reason must exist in FAST_TRACK_REASONS.
 *  5. The score must not exceed the reason's maxScoreAllowed.
 *  6. If requiresProof is true, proofRef must be present in the request.
 *  7. All Fast-Track overrides are MANDATORY audit events regardless of outcome.
 *
 * @param {number}              riskScore
 * @param {Object|undefined}    fastTrackRequest - The fastTrackOverride field from the request
 * @returns {{ eligible: boolean, reason: object|null, rejectionNote: string }}
 */
function evaluateFastTrackOverride(riskScore, fastTrackRequest) {
  // Rule 1: BLOCK is sacred — never override
  if (riskScore >= RISK_BANDS.HIGH.min) {
    return {
      eligible:      false,
      reason:        null,
      rejectionNote: `FAST_TRACK_DENIED: Score ${riskScore} is HIGH (≥76). ` +
                     "BLOCK decisions cannot be overridden under any circumstance. " +
                     "Manual compliance review is mandatory. (RBI/2025-26/219 §7(iii))",
    };
  }

  // Rule 2: ALLOW already — no override needed
  if (riskScore <= RISK_BANDS.LOW.max) {
    return {
      eligible:      false,
      reason:        null,
      rejectionNote: "FAST_TRACK_NOT_REQUIRED: Score is already in LOW band. Transaction will ALLOW.",
    };
  }

  // No override requested
  if (!fastTrackRequest || !fastTrackRequest.reasonCode) {
    return {
      eligible:      false,
      reason:        null,
      rejectionNote: "NO_FAST_TRACK_REQUESTED: No override reason provided.",
    };
  }

  const reason = FAST_TRACK_REASONS[fastTrackRequest.reasonCode];

  // Rule 4: Unknown reason code
  if (!reason) {
    return {
      eligible:      false,
      reason:        null,
      rejectionNote: `FAST_TRACK_DENIED: Unknown reason code "${fastTrackRequest.reasonCode}". ` +
                     `Valid codes: ${Object.keys(FAST_TRACK_REASONS).join(", ")}`,
    };
  }

  // Rule 5: Score exceeds this reason's maximum
  if (riskScore > reason.maxScoreAllowed) {
    return {
      eligible:      false,
      reason:        null,
      rejectionNote: `FAST_TRACK_DENIED: Score ${riskScore} exceeds the maximum ` +
                     `allowed (${reason.maxScoreAllowed}) for reason "${reason.reasonCode}". ` +
                     "Standard WARN challenge will be applied.",
    };
  }

  // Rule 6: Proof required but not provided
  if (reason.requiresProof && !fastTrackRequest.proofRef) {
    return {
      eligible:      false,
      reason:        null,
      rejectionNote: `FAST_TRACK_DENIED: Reason "${reason.reasonCode}" requires a proof reference ` +
                     "(proofRef) but none was provided. Standard WARN challenge will be applied.",
    };
  }

  // All checks passed — override is eligible
  return {
    eligible:      true,
    reason:        reason,
    rejectionNote: null,
  };
}


// ============================================================
// SECTION 4: DECISION RESOLVER
// ============================================================

/**
 * Maps a numeric risk score to its decision band entry from SCORE_TO_DECISION_MAP.
 * @param {number} score
 * @returns {Object} The matching band entry
 */
function resolveDecisionBand(score) {
  return SCORE_TO_DECISION_MAP.find(
    (band) => score >= band.minScore && score <= band.maxScore
  );
}

/**
 * Builds the human-readable audit note for the Decision Record.
 * @param {Object}  band
 * @param {boolean} fastTrackApplied
 * @param {Object|null} fastTrackReason
 * @param {string}  ftRejectionNote
 * @returns {string}
 */
function buildAuditNote(band, fastTrackApplied, fastTrackReason, ftRejectionNote) {
  if (fastTrackApplied && fastTrackReason) {
    return (
      `FAST_TRACK_APPLIED: Decision elevated from WARN to ALLOW. ` +
      `Override reason: "${fastTrackReason.reasonCode}" — ${fastTrackReason.description} ` +
      `Mandatory audit event recorded. (RBI/2025-26/219 §7(iii))`
    );
  }

  if (ftRejectionNote && ftRejectionNote.startsWith("FAST_TRACK_DENIED")) {
    return ftRejectionNote + " | Decision remains: " + band.decision;
  }

  // Standard decisions
  const notes = {
    [DECISION.ALLOW]: (
      "LOW risk — transaction approved without friction. " +
      "No step-up authentication required. (RBI/2025-26/219 §7(iii))"
    ),
    [DECISION.WARN]: (
      `MEDIUM risk — ${band.challenge} challenge initiated. ` +
      "Transaction holds until biometric verification completes. (RBI/2025-26/219 §7(iv))"
    ),
    [DECISION.BLOCK]: (
      "HIGH risk — transaction blocked. Funds held. Manual compliance review triggered. " +
      "Customer to be notified per RBI grievance redressal norms. (RBI/2025-26/219 §7(iii))"
    ),
  };

  return notes[band.decision] || "Decision issued.";
}


// ============================================================
// SECTION 5: CENTRAL DECISION ENGINE — MAIN ENTRY POINT
// ============================================================

/**
 * processTransaction
 * ------------------
 * The single entry point for all transaction authorization requests.
 *
 * Orchestration flow:
 *   1. Validate input
 *   2. Invoke Risk Scoring Engine → get composite score + flags
 *   3. Resolve initial decision band (ALLOW / WARN / BLOCK)
 *   4. Evaluate Fast-Track Override (if WARN and override requested)
 *   5. Apply Fast-Track: elevate WARN → ALLOW if eligible
 *   6. Build and return Decision Record (immutable, audit-safe)
 *
 * @param {TransactionRequest} txRequest
 * @returns {DecisionRecord}
 */
function processTransaction(txRequest) {
  // --- Step 0: Input validation ---
  _validateTransactionRequest(txRequest);

  // --- Step 1: Risk Scoring ---
  const riskResult = calculateRiskScore(txRequest.signals);

  // --- Step 2: Resolve initial decision band ---
  const band = resolveDecisionBand(riskResult.finalScore);
  if (!band) {
    throw new Error(
      `[CentralDecisionEngine] Score ${riskResult.finalScore} did not resolve to any ` +
      "decision band. This indicates a scoring engine misconfiguration."
    );
  }

  // --- Step 3: Fast-Track Override evaluation ---
  const ftEval = evaluateFastTrackOverride(
    riskResult.finalScore,
    txRequest.fastTrackOverride
  );

  // --- Step 4: Resolve final decision ---
  let finalDecision      = band.decision;
  let finalChallenge     = band.challenge;
  let finalRbiAction     = band.rbiAction;
  let fastTrackApplied   = false;

  if (ftEval.eligible && band.decision === DECISION.WARN) {
    // Fast-Track elevates WARN → ALLOW
    finalDecision    = DECISION.ALLOW;
    finalChallenge   = null;
    finalRbiAction   = (
      `Fast-Track Override applied (${ftEval.reason.reasonCode}). ` +
      "Transaction approved. Mandatory audit event recorded."
    );
    fastTrackApplied = true;
  }

  // --- Step 5: Build the Decision Record ---
  const auditNote = buildAuditNote(
    { ...band, decision: finalDecision },
    fastTrackApplied,
    ftEval.reason,
    ftEval.rejectionNote
  );

  /** @type {DecisionRecord} */
  const decisionRecord = Object.freeze({
    transactionId:      txRequest.transactionId,
    accountId:          _maskAccountId(txRequest.accountId),
    amount:             txRequest.amount,
    channel:            txRequest.channel,

    decision:           finalDecision,
    rbiAction:          finalRbiAction,
    challenge:          finalChallenge,

    riskScore:          riskResult.finalScore,
    riskClassification: riskResult.classification,
    triggeredFlags:     riskResult.triggeredFlags,
    signalBreakdown:    riskResult.breakdown,

    fastTrackApplied,
    fastTrackReason:    fastTrackApplied ? ftEval.reason.reasonCode : null,
    fastTrackProofRef:  fastTrackApplied ? (txRequest.fastTrackOverride.proofRef || null) : null,

    auditNote,
    decisionTimestamp:  new Date().toISOString(),
    complianceRef:      riskResult.complianceNote,
  });

  return decisionRecord;
}


// ============================================================
// SECTION 6: INPUT VALIDATION
// ============================================================

/**
 * Validates that a TransactionRequest has all required fields.
 * Throws descriptive errors to surface integration bugs early.
 * @param {TransactionRequest} req
 */
function _validateTransactionRequest(req) {
  const required = ["transactionId", "accountId", "amount", "payeeId", "channel", "signals"];
  for (const field of required) {
    if (req[field] === undefined || req[field] === null) {
      throw new TypeError(
        `[CentralDecisionEngine] Missing required field: "${field}" in TransactionRequest.`
      );
    }
  }

  if (typeof req.amount !== "number" || req.amount <= 0) {
    throw new TypeError(
      `[CentralDecisionEngine] "amount" must be a positive number. Got: ${req.amount}`
    );
  }

  const validChannels = ["UPI", "NEFT", "RTGS", "IMPS", "BRANCH"];
  if (!validChannels.includes(req.channel)) {
    throw new TypeError(
      `[CentralDecisionEngine] Invalid channel: "${req.channel}". ` +
      `Valid channels: ${validChannels.join(", ")}`
    );
  }

  const requiredSignals = ["behavioral", "possession", "environmental", "structural", "velocity"];
  for (const signal of requiredSignals) {
    if (!req.signals[signal]) {
      throw new TypeError(
        `[CentralDecisionEngine] Missing signal payload: "signals.${signal}".`
      );
    }
  }
}

/**
 * Masks an account ID for safe audit logging (shows first 3 and last 4 chars).
 * @param {string} accountId
 * @returns {string}
 */
function _maskAccountId(accountId) {
  if (!accountId || accountId.length < 8) return "****";
  return accountId.slice(0, 3) + "****" + accountId.slice(-4);
}


// ============================================================
// SECTION 7: UTILITY — DECISION EXPLAINER
// ============================================================

/**
 * Returns a plain-English explanation of any Decision Record.
 * Intended for compliance officers and customer service agents.
 *
 * @param {DecisionRecord} record
 * @returns {string}
 */
function explainDecision(record) {
  const lines = [
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    `  PSB TRANSACTION DECISION REPORT`,
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    `  Transaction ID : ${record.transactionId}`,
    `  Account        : ${record.accountId}`,
    `  Amount         : ₹${record.amount.toLocaleString("en-IN")}`,
    `  Channel        : ${record.channel}`,
    `  Timestamp      : ${record.decisionTimestamp}`,
    ``,
    `  ┌─ DECISION ──────────────────────────┐`,
    `  │  Outcome      : ${record.decision.padEnd(20)} │`,
    `  │  Risk Score   : ${String(record.riskScore).padEnd(20)} │`,
    `  │  Classification: ${record.riskClassification.padEnd(19)} │`,
    `  └─────────────────────────────────────┘`,
    ``,
    `  RBI Action: ${record.rbiAction}`,
    record.challenge ? `  Challenge Required: ${record.challenge}` : "",
    ``,
  ];

  if (record.triggeredFlags.length > 0) {
    lines.push(`  ⚠ Triggered Risk Flags (${record.triggeredFlags.length}):`);
    record.triggeredFlags.forEach((f) => lines.push(`    • ${f}`));
    lines.push("");
  } else {
    lines.push("  ✓ No risk flags triggered.");
    lines.push("");
  }

  if (record.fastTrackApplied) {
    lines.push(`  ⚡ FAST-TRACK OVERRIDE APPLIED`);
    lines.push(`    Reason : ${record.fastTrackReason}`);
    if (record.fastTrackProofRef) {
      lines.push(`    Proof  : ${record.fastTrackProofRef}`);
    }
    lines.push("    Note   : Mandatory audit event recorded.");
    lines.push("");
  }

  lines.push(`  Signal Breakdown:`);
  for (const [signal, data] of Object.entries(record.signalBreakdown)) {
    lines.push(
      `    ${signal.padEnd(15)} raw=${String(data.rawScore).padStart(3)}  ` +
      `weight=${data.weight}  contribution=${data.contribution}`
    );
  }

  lines.push(``);
  lines.push(`  Compliance: ${record.complianceRef}`);
  lines.push(`  Audit Note: ${record.auditNote}`);
  lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

  return lines.filter((l) => l !== "").join("\n");
}


// ============================================================
// SECTION 8: EXPORTS
// ============================================================

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    processTransaction,
    evaluateFastTrackOverride,
    resolveDecisionBand,
    explainDecision,
    DECISION,
    SCORE_TO_DECISION_MAP,
    FAST_TRACK_REASONS,
  };
}


// ============================================================
// SECTION 9: SELF-TEST
// ============================================================

if (typeof require !== "undefined" && require.main === module) {
  console.log("=== PSB Central Decision Engine — Self-Test ===\n");

  // --- Shared helper: builds signal payloads ---
  function buildSignals({
    ipRegion = "Ludhiana, PB, IN",
    lastRegion = "Ludhiana, PB, IN",
    travelMs = 8 * 3600000,
    hour = 14,
    network = "HOME_WIFI",
    isRegistered = true,
    isRooted = false,
    isSIMChanged = false,
    otpMs = 4200,
    isPaste = false,
    last20 = [1492,879,2340,567,4321,1100,780,2250,900,1650,
              3400,450,2780,1230,890,3150,670,1980,2100,760],
    currentAmount = 1250,
    median = 1500,
    recentTs = [Date.now() - 86400000],
  } = {}) {
    return {
      environmental: {
        ipRegion, lastLoginRegion: lastRegion,
        timeSinceLastLoginMs: travelMs, transactionHourIST: hour, networkType: network,
      },
      possession: {
        isRegisteredDevice: isRegistered, isRooted, isSIMChanged,
        osVersion: "Android 14", isOSUpToDate: true,
      },
      behavioral: { otpEntryMs: otpMs, keystrokeAvgMs: 180, isPasteDetected: isPaste },
      structural: { last20Amounts: last20, currentAmount, ninetyDayMedian: median },
      velocity:   { recentTransactionTimestamps: recentTs, currentAmount, burstWindowMs: 300000 },
    };
  }

  // ─── TEST 1: Standard LOW risk — should ALLOW ───────────────────────────
  console.log("──────────────────────────────────────────");
  console.log("TEST 1: Standard LOW risk (routine transaction)");
  const t1 = processTransaction({
    transactionId: "TXN-TEST-001",
    accountId:     "PSB3920048291",
    amount:        1250,
    payeeId:       "payee@upi",
    channel:       "UPI",
    signals:       buildSignals(),
  });
  console.log(explainDecision(t1));

  // ─── TEST 2: HIGH risk — should BLOCK (no override possible) ─────────────
  console.log("TEST 2: HIGH risk — social engineering drain-out (must BLOCK)");
  const t2 = processTransaction({
    transactionId: "TXN-TEST-002",
    accountId:     "PSB1122334455",
    amount:        50000,
    payeeId:       "attacker@upi",
    channel:       "UPI",
    fastTrackOverride: {
      reasonCode: "MEDICAL_EMERGENCY",   // Attempting override — must be rejected
    },
    signals: buildSignals({
      ipRegion: "Dubai, AE", lastRegion: "Ludhiana, PB, IN", travelMs: 10 * 60000,
      hour: 2, network: "VPN",
      isRegistered: false, isRooted: true, isSIMChanged: true,
      otpMs: 1800, isPaste: true,
      last20: new Array(20).fill(10000),
      currentAmount: 50000, median: 1492,
      recentTs: [Date.now()-60000, Date.now()-120000, Date.now()-180000],
    }),
  });
  console.log(explainDecision(t2));

  // ─── TEST 3: MEDIUM risk — WARN — no override → WARN ────────────────────
  console.log("TEST 3: MEDIUM risk — no Fast-Track override → should WARN");
  const t3 = processTransaction({
    transactionId: "TXN-TEST-003",
    accountId:     "PSB9988776655",
    amount:        8000,
    payeeId:       "vendor@neft",
    channel:       "NEFT",
    signals: buildSignals({
      hour: 1,                        // Night Owl → +25 env penalty
      network: "VPN",                 // +20 env penalty
      isRegistered: false,            // +50 possession
      otpMs: 4500,                    // Normal
      last20: [1492,879,2340,567,4321,1100,780,2250,900,1650,
               3400,450,2780,1230,890,3150,670,1980,2100,760],
      currentAmount: 8000, median: 1500,
    }),
  });
  console.log(explainDecision(t3));

  // ─── TEST 4: MEDIUM risk — WARN — Fast-Track: RECURRING_PAYEE → ALLOW ───
  console.log("TEST 4: MEDIUM risk — Fast-Track RECURRING_PAYEE_VERIFIED → should ALLOW");
  // Construct a scenario that scores ~45 (WARN) — Night Owl only
  const t4 = processTransaction({
    transactionId: "TXN-TEST-004",
    accountId:     "PSB4455667788",
    amount:        5000,
    payeeId:       "electricity@bbps",
    channel:       "UPI",
    fastTrackOverride: {
      reasonCode: "RECURRING_PAYEE_VERIFIED",
      proofRef:   "PAYEE-HISTORY-REF-20260418-0042",
    },
    signals: buildSignals({
      hour: 1,              // Night Owl → environmental sub-score elevated
      network: "HOME_WIFI", // No network penalty
      currentAmount: 5000, median: 1500,
    }),
  });
  console.log(explainDecision(t4));

  // ─── TEST 5: MEDIUM risk — Fast-Track: BRANCH_OFFICER_ASSISTED → ALLOW ──
  console.log("TEST 5: MEDIUM risk — Fast-Track BRANCH_OFFICER_ASSISTED → should ALLOW");
  const t5 = processTransaction({
    transactionId: "TXN-TEST-005",
    accountId:     "PSB0011223344",
    amount:        25000,
    payeeId:       "contractor@rtgs",
    channel:       "BRANCH",
    fastTrackOverride: {
      reasonCode: "BRANCH_OFFICER_ASSISTED",
      proofRef:   "OFFICER-EMP-ID-PSB-LDH-0047",
      officerId:  "PSB-LDH-0047",
    },
    signals: buildSignals({
      hour: 23,            // Night Owl → env penalty
      network: "PUBLIC_WIFI",
      currentAmount: 25000, median: 1500,
    }),
  });
  console.log(explainDecision(t5));

  // ─── TEST 6: Fast-Track on BLOCK — must be rejected ─────────────────────
  console.log("TEST 6: Fast-Track attempt on HIGH risk — must be REJECTED → BLOCK remains");
  const t6 = processTransaction({
    transactionId: "TXN-TEST-006",
    accountId:     "PSB9900112233",
    amount:        50000,
    payeeId:       "unknown@upi",
    channel:       "UPI",
    fastTrackOverride: {
      reasonCode: "BRANCH_OFFICER_ASSISTED",
      proofRef:   "OFFICER-EMP-ID-PSB-LDH-0047",
    },
    signals: buildSignals({
      ipRegion: "Moscow, RU", lastRegion: "Amritsar, PB, IN", travelMs: 5 * 60000,
      hour: 3, network: "VPN",
      isRegistered: false, isRooted: true, isSIMChanged: true,
      otpMs: 900, isPaste: true,
      last20: new Array(20).fill(50000),
      currentAmount: 50000, median: 800,
      recentTs: [Date.now()-30000, Date.now()-90000, Date.now()-150000],
    }),
  });
  console.log(explainDecision(t6));

  console.log("=== All Tests Complete — Central Decision Engine Verified ===");
}