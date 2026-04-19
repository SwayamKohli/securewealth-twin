/**
 * @file security_interceptor.js
 * @description Security Interceptor Middleware — Punjab & Sind Bank (PSB)
 *
 *              Acts as the HTTP middleware layer between the payment API gateway
 *              and the backend transaction processors. Every inbound payment
 *              request is intercepted here before any funds move.
 *
 *              Responsibilities:
 *                1. Parse and validate the incoming API request body
 *                2. Map request fields to the 5-signal RiskInput schema
 *                3. Invoke the Central Decision Engine (processTransaction)
 *                4. Attach an intent-based plain-English explanation to the response
 *                5. Enforce rate limiting (per account, per IP)
 *                6. Verify Bearer token authentication (API key + HMAC signature)
 *                7. Halt the request on BLOCK decisions before it reaches handlers
 *                8. Emit structured audit events for every interception
 *
 * @architect  Vishwas (Security Architect)
 * @phase      Phase 3 — Integration Prep (April 18–19)
 * @compliance RBI/2025-26/219 §4, §5, §6, §7 | NIST SP 800-63B | OWASP API Top 10
 * @note       Zero Third-Party Trust — uses Node.js built-in `crypto` only.
 *             Framework: Express.js (^4.x) — the only permitted runtime dependency.
 */

"use strict";

const crypto = require("crypto");
const { processTransaction, DECISION } = require("../decision-engine/central_decision");


// ============================================================
// SECTION 1: MIDDLEWARE CONFIGURATION
// ============================================================

/**
 * Rate limiting configuration.
 * Compliance: RBI/2025-26/219 §7(ii) Velocity Ceiling Rules.
 */
const RATE_LIMIT_CONFIG = Object.freeze({
  // Per-account limits (prevents a single compromised account draining via API)
  ACCOUNT_MAX_REQUESTS_PER_MINUTE:  10,
  ACCOUNT_MAX_REQUESTS_PER_HOUR:    60,

  // Per-IP limits (prevents distributed credential stuffing)
  IP_MAX_REQUESTS_PER_MINUTE:       30,
  IP_MAX_REQUESTS_PER_HOUR:         200,

  // Lockout window after exceeding limits
  LOCKOUT_DURATION_MS: 15 * 60 * 1000, // 15-minute lockout
});

/**
 * Authentication configuration.
 * Compliance: NIST SP 800-63B AAL2; OWASP API Security Top 10 — API2 (Broken Auth).
 */
const AUTH_CONFIG = Object.freeze({
  // Header names — lowercase per HTTP/2 spec
  API_KEY_HEADER:       "x-psb-api-key",
  SIGNATURE_HEADER:     "x-psb-signature",
  TIMESTAMP_HEADER:     "x-psb-timestamp",
  CHANNEL_ID_HEADER:    "x-psb-channel-id",

  // Maximum age of a signed request — prevents replay attacks
  MAX_REQUEST_AGE_MS:   60 * 1000,  // 60 seconds

  // Valid API channels that may call this endpoint
  VALID_CHANNELS: ["UPI_SWITCH", "NEFT_GATEWAY", "RTGS_GATEWAY", "IMPS_GATEWAY",
                   "BRANCH_TELLER", "MOBILE_APP", "INTERNET_BANKING"],
});

/**
 * In-memory rate limit store.
 * Production: Replace with Redis (SCAN-safe, TTL-based) — no third-party client in this file.
 * @type {Map<string, { count: number, windowStart: number, locked: boolean, lockExpiry: number }>}
 */
const _rateLimitStore = new Map();

/**
 * Registered API keys store.
 * Production: Replace with HSM-backed key vault lookup.
 * Format: { [apiKeyId]: { secret: string, channel: string, accountWhitelist: string[]|null } }
 * @type {Map<string, Object>}
 */
const _apiKeyStore = new Map([
  // Seeded test keys — DO NOT use in production
  ["PSB-KEY-UPI-001", {
    secret:           "test-secret-upi-001-replace-in-prod",
    channel:          "UPI_SWITCH",
    accountWhitelist: null,  // null = all accounts permitted
  }],
  ["PSB-KEY-BRANCH-001", {
    secret:           "test-secret-branch-001-replace-in-prod",
    channel:          "BRANCH_TELLER",
    accountWhitelist: null,
  }],
]);


// ============================================================
// SECTION 2: AUTHENTICATION MIDDLEWARE
// ============================================================

/**
 * authMiddleware
 * --------------
 * Verifies that the incoming request carries a valid PSB API key and
 * a correct HMAC-SHA256 signature over the request body + timestamp.
 *
 * Signature construction (caller must implement identically):
 *   SIGNING_STRING = `${TIMESTAMP}:${METHOD}:${PATH}:${SHA256(body)}`
 *   SIGNATURE = HMAC-SHA256(SIGNING_STRING, apiSecret)
 *   Header: x-psb-signature: <hex-encoded HMAC>
 *
 * Compliance: OWASP API Security Top 10 — API2 Broken Authentication;
 *             RBI/2025-26/219 §4(ii) API Authentication Controls.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function authMiddleware(req, res, next) {
  const apiKeyId  = req.headers[AUTH_CONFIG.API_KEY_HEADER];
  const signature = req.headers[AUTH_CONFIG.SIGNATURE_HEADER];
  const timestamp = req.headers[AUTH_CONFIG.TIMESTAMP_HEADER];
  const channelId = req.headers[AUTH_CONFIG.CHANNEL_ID_HEADER];

  // --- 1. Presence check ---
  if (!apiKeyId || !signature || !timestamp || !channelId) {
    return _sendAuthError(res, "AUTH_MISSING_HEADERS",
      "Required authentication headers missing: x-psb-api-key, x-psb-signature, " +
      "x-psb-timestamp, x-psb-channel-id.");
  }

  // --- 2. Timestamp freshness — prevents replay attacks ---
  const requestAge = Date.now() - Number(timestamp);
  if (isNaN(requestAge) || requestAge < 0 || requestAge > AUTH_CONFIG.MAX_REQUEST_AGE_MS) {
    return _sendAuthError(res, "AUTH_STALE_REQUEST",
      `Request timestamp is stale or invalid. Requests must be signed within ` +
      `${AUTH_CONFIG.MAX_REQUEST_AGE_MS / 1000}s. Received age: ${requestAge}ms.`);
  }

  // --- 3. API key lookup ---
  const keyRecord = _apiKeyStore.get(apiKeyId);
  if (!keyRecord) {
    return _sendAuthError(res, "AUTH_INVALID_API_KEY",
      "API key not recognised. Ensure the correct x-psb-api-key header is sent.");
  }

  // --- 4. Channel validation ---
  if (!AUTH_CONFIG.VALID_CHANNELS.includes(channelId)) {
    return _sendAuthError(res, "AUTH_INVALID_CHANNEL",
      `Channel "${channelId}" is not a registered PSB payment channel.`);
  }
  if (keyRecord.channel !== channelId) {
    return _sendAuthError(res, "AUTH_CHANNEL_MISMATCH",
      `API key "${apiKeyId}" is not authorised for channel "${channelId}".`);
  }

  // --- 5. HMAC-SHA256 signature verification ---
  const bodyStr      = JSON.stringify(req.body || {});
  const bodyHash     = crypto.createHash("sha256").update(bodyStr).digest("hex");
  const signingStr   = `${timestamp}:${req.method}:${req.path}:${bodyHash}`;
  const expectedSig  = crypto
    .createHmac("sha256", keyRecord.secret)
    .update(signingStr)
    .digest("hex");

  // Constant-time comparison — prevents timing attacks
  const sigBuffer      = Buffer.from(signature,    "hex");
  const expectedBuffer = Buffer.from(expectedSig,  "hex");

  if (
    sigBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    return _sendAuthError(res, "AUTH_INVALID_SIGNATURE",
      "HMAC-SHA256 signature verification failed. Ensure signing string is: " +
      "`${timestamp}:${METHOD}:${path}:${sha256(body)}`");
  }

  // --- 6. Attach auth context for downstream middleware ---
  req.psbAuth = {
    apiKeyId,
    channel: channelId,
    keyRecord,
    verifiedAt: new Date().toISOString(),
  };

  next();
}


// ============================================================
// SECTION 3: RATE LIMITING MIDDLEWARE
// ============================================================

/**
 * rateLimitMiddleware
 * -------------------
 * Enforces per-account and per-IP rate limits.
 * Uses a sliding-window counter stored in _rateLimitStore.
 *
 * Compliance: RBI/2025-26/219 §7(ii) Velocity Ceiling Rules;
 *             OWASP API Security Top 10 — API4 Lack of Rate Limiting.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function rateLimitMiddleware(req, res, next) {
  const accountId = req.body?.transaction?.accountId || "UNKNOWN";
  const ip        = req.ip || req.connection?.remoteAddress || "UNKNOWN_IP";
  const now       = Date.now();

  // Check both account-level and IP-level limits
  const checks = [
    {
      key:       `ACC:${accountId}:MIN`,
      maxCount:  RATE_LIMIT_CONFIG.ACCOUNT_MAX_REQUESTS_PER_MINUTE,
      windowMs:  60 * 1000,
      limitType: "ACCOUNT_PER_MINUTE",
    },
    {
      key:       `ACC:${accountId}:HOUR`,
      maxCount:  RATE_LIMIT_CONFIG.ACCOUNT_MAX_REQUESTS_PER_HOUR,
      windowMs:  60 * 60 * 1000,
      limitType: "ACCOUNT_PER_HOUR",
    },
    {
      key:       `IP:${ip}:MIN`,
      maxCount:  RATE_LIMIT_CONFIG.IP_MAX_REQUESTS_PER_MINUTE,
      windowMs:  60 * 1000,
      limitType: "IP_PER_MINUTE",
    },
    {
      key:       `IP:${ip}:HOUR`,
      maxCount:  RATE_LIMIT_CONFIG.IP_MAX_REQUESTS_PER_HOUR,
      windowMs:  60 * 60 * 1000,
      limitType: "IP_PER_HOUR",
    },
  ];

  for (const check of checks) {
    let record = _rateLimitStore.get(check.key);

    // Check if currently locked out
    if (record?.locked && now < record.lockExpiry) {
      const remainingSec = Math.ceil((record.lockExpiry - now) / 1000);
      res.set("Retry-After", String(remainingSec));
      return _sendRateLimitError(res, check.limitType, remainingSec);
    }

    // Reset window if expired
    if (!record || now - record.windowStart > check.windowMs) {
      record = { count: 0, windowStart: now, locked: false, lockExpiry: 0 };
    }

    record.count++;

    // Check if limit exceeded
    if (record.count > check.maxCount) {
      record.locked    = true;
      record.lockExpiry = now + RATE_LIMIT_CONFIG.LOCKOUT_DURATION_MS;
      _rateLimitStore.set(check.key, record);

      const lockMinutes = RATE_LIMIT_CONFIG.LOCKOUT_DURATION_MS / 60000;
      res.set("Retry-After", String(RATE_LIMIT_CONFIG.LOCKOUT_DURATION_MS / 1000));
      return _sendRateLimitError(res, check.limitType,
        RATE_LIMIT_CONFIG.LOCKOUT_DURATION_MS / 1000,
        `Rate limit exceeded (${check.limitType}). Account/IP locked for ${lockMinutes} minutes.`
      );
    }

    _rateLimitStore.set(check.key, record);

    // Attach rate limit headers for transparency
    const remaining = check.maxCount - record.count;
    const headerBase = check.limitType.startsWith("ACCOUNT") ? "X-RateLimit-Account" : "X-RateLimit-IP";
    res.set(`${headerBase}-Remaining`, String(remaining));
    res.set(`${headerBase}-Reset`, String(Math.ceil((record.windowStart + check.windowMs) / 1000)));
  }

  next();
}


// ============================================================
// SECTION 4: INPUT VALIDATION MIDDLEWARE
// ============================================================

/**
 * inputValidationMiddleware
 * -------------------------
 * Validates the structure and types of the incoming request body before
 * passing it to the decision engine. Returns structured 400 errors.
 *
 * Compliance: OWASP API Security Top 10 — API8 Injection; API7 Security Misconfiguration.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function inputValidationMiddleware(req, res, next) {
  const body = req.body;
  const errors = [];

  if (!body || typeof body !== "object") {
    return _sendValidationError(res, [{ field: "body", issue: "Request body must be a JSON object." }]);
  }

  // --- Transaction-level validation ---
  const txn = body.transaction;
  if (!txn) errors.push({ field: "transaction", issue: "Required object missing." });
  else {
    if (!txn.transactionId || typeof txn.transactionId !== "string")
      errors.push({ field: "transaction.transactionId", issue: "Must be a non-empty string." });
    if (!txn.accountId || typeof txn.accountId !== "string")
      errors.push({ field: "transaction.accountId", issue: "Must be a non-empty string." });
    if (typeof txn.amount !== "number" || txn.amount <= 0)
      errors.push({ field: "transaction.amount", issue: "Must be a positive number (INR)." });
    if (!txn.payeeId || typeof txn.payeeId !== "string")
      errors.push({ field: "transaction.payeeId", issue: "Must be a non-empty string." });
    if (!["UPI", "NEFT", "RTGS", "IMPS", "BRANCH"].includes(txn.channel))
      errors.push({ field: "transaction.channel", issue: "Must be one of: UPI, NEFT, RTGS, IMPS, BRANCH." });
  }

  // --- Signals validation ---
  const sig = body.signals;
  if (!sig) errors.push({ field: "signals", issue: "Required object missing." });
  else {
    // Environmental
    const env = sig.environmental;
    if (!env) errors.push({ field: "signals.environmental", issue: "Required object missing." });
    else {
      if (typeof env.ipRegion !== "string")
        errors.push({ field: "signals.environmental.ipRegion", issue: "Must be a string." });
      if (typeof env.lastLoginRegion !== "string")
        errors.push({ field: "signals.environmental.lastLoginRegion", issue: "Must be a string." });
      if (typeof env.timeSinceLastLoginMs !== "number" || env.timeSinceLastLoginMs < 0)
        errors.push({ field: "signals.environmental.timeSinceLastLoginMs", issue: "Must be a non-negative number (ms)." });
      if (typeof env.transactionHourIST !== "number" || env.transactionHourIST < 0 || env.transactionHourIST > 23)
        errors.push({ field: "signals.environmental.transactionHourIST", issue: "Must be an integer 0–23." });
      if (!["HOME_WIFI", "MOBILE_DATA", "PUBLIC_WIFI", "VPN"].includes(env.networkType))
        errors.push({ field: "signals.environmental.networkType", issue: "Must be one of: HOME_WIFI, MOBILE_DATA, PUBLIC_WIFI, VPN." });
    }

    // Possession
    const pos = sig.possession;
    if (!pos) errors.push({ field: "signals.possession", issue: "Required object missing." });
    else {
      ["isRegisteredDevice", "isRooted", "isSIMChanged", "isOSUpToDate"].forEach((f) => {
        if (typeof pos[f] !== "boolean")
          errors.push({ field: `signals.possession.${f}`, issue: "Must be a boolean." });
      });
      if (typeof pos.osVersion !== "string")
        errors.push({ field: "signals.possession.osVersion", issue: "Must be a string." });
    }

    // Behavioral
    const beh = sig.behavioral;
    if (!beh) errors.push({ field: "signals.behavioral", issue: "Required object missing." });
    else {
      if (typeof beh.otpEntryMs !== "number" || beh.otpEntryMs < 0)
        errors.push({ field: "signals.behavioral.otpEntryMs", issue: "Must be a non-negative number (ms)." });
      if (typeof beh.keystrokeAvgMs !== "number" || beh.keystrokeAvgMs < 0)
        errors.push({ field: "signals.behavioral.keystrokeAvgMs", issue: "Must be a non-negative number (ms)." });
      if (typeof beh.isPasteDetected !== "boolean")
        errors.push({ field: "signals.behavioral.isPasteDetected", issue: "Must be a boolean." });
    }

    // Structural
    const str = sig.structural;
    if (!str) errors.push({ field: "signals.structural", issue: "Required object missing." });
    else {
      if (!Array.isArray(str.last20Amounts) || str.last20Amounts.length !== 20 ||
          !str.last20Amounts.every((n) => typeof n === "number" && n > 0))
        errors.push({ field: "signals.structural.last20Amounts", issue: "Must be an array of exactly 20 positive numbers." });
      if (typeof str.currentAmount !== "number" || str.currentAmount <= 0)
        errors.push({ field: "signals.structural.currentAmount", issue: "Must be a positive number (INR)." });
      if (typeof str.ninetyDayMedian !== "number" || str.ninetyDayMedian <= 0)
        errors.push({ field: "signals.structural.ninetyDayMedian", issue: "Must be a positive number (INR)." });
    }

    // Velocity
    const vel = sig.velocity;
    if (!vel) errors.push({ field: "signals.velocity", issue: "Required object missing." });
    else {
      if (!Array.isArray(vel.recentTransactionTimestamps) ||
          !vel.recentTransactionTimestamps.every((n) => typeof n === "number"))
        errors.push({ field: "signals.velocity.recentTransactionTimestamps", issue: "Must be an array of Unix ms timestamps." });
      if (typeof vel.currentAmount !== "number" || vel.currentAmount <= 0)
        errors.push({ field: "signals.velocity.currentAmount", issue: "Must be a positive number (INR)." });
    }
  }

  if (errors.length > 0) {
    return _sendValidationError(res, errors);
  }

  next();
}


// ============================================================
// SECTION 5: CORE SECURITY INTERCEPTOR MIDDLEWARE
// ============================================================

/**
 * securityInterceptor
 * --------------------
 * The primary middleware function. Runs after auth and rate limiting.
 * Invokes the decision engine and either:
 *   - ALLOW : calls next() so the request reaches the payment handler
 *   - WARN  : calls next() with the challenge attached to res.locals
 *   - BLOCK : terminates the request immediately with a structured 403 response
 *
 * Every decision is accompanied by an intent-based plain-English explanation
 * that the payment channel can surface to the customer or compliance officer.
 *
 * Compliance: RBI/2025-26/219 §7(iii) Three-Tier Decision; §7(iv) Biometric Challenge.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function securityInterceptor(req, res, next) {
  const { transaction, signals, fastTrackOverride } = req.body;

  // --- Build the transaction request object ---
  /** @type {import('../decision-engine/central_decision').TransactionRequest} */
  const txRequest = {
    transactionId:    transaction.transactionId,
    accountId:        transaction.accountId,
    amount:           transaction.amount,
    payeeId:          transaction.payeeId,
    channel:          transaction.channel,
    requestTimestamp: Date.now(),
    fastTrackOverride: fastTrackOverride || undefined,
    signals,
  };

  let decisionRecord;
  try {
    decisionRecord = processTransaction(txRequest);
  } catch (err) {
    return _sendInternalError(res, err.message);
  }

  // --- Build the intent-based explanation ---
  const intentExplanation = _buildIntentExplanation(decisionRecord);

  // --- Attach to res.locals for downstream handlers ---
  res.locals.psbDecision = {
    ...decisionRecord,
    intentExplanation,
  };

  // --- Emit audit event ---
  _emitAuditEvent(req, decisionRecord, intentExplanation);

  // --- Route based on decision ---
  if (decisionRecord.decision === DECISION.BLOCK) {
    // BLOCK: terminate immediately — funds must not move
    return res.status(403).json(
      _buildResponsePayload(decisionRecord, intentExplanation, "BLOCKED")
    );
  }

  if (decisionRecord.decision === DECISION.WARN) {
    // WARN: proceed to handler but attach challenge instruction
    res.set("X-PSB-Challenge-Required", decisionRecord.challenge || "BIOMETRIC_FACEID");
    res.set("X-PSB-Risk-Score", String(decisionRecord.riskScore));
    // Handler must check res.locals.psbDecision.challenge and trigger the step-up
  }

  if (decisionRecord.decision === DECISION.ALLOW) {
    res.set("X-PSB-Risk-Score", String(decisionRecord.riskScore));
    res.set("X-PSB-Decision", "ALLOW");
  }

  next();
}


// ============================================================
// SECTION 6: INTENT-BASED EXPLANATION BUILDER
// ============================================================

/**
 * Builds a plain-English, customer/officer-facing explanation of WHY
 * the decision was made — the "intent-based explanation" requirement.
 *
 * The explanation has three layers:
 *   1. PRIMARY: The main reason (most impactful flag)
 *   2. SUPPORTING: Any additional contributing flags
 *   3. ACTION: What the customer or officer should do next
 *
 * @param {import('../decision-engine/central_decision').DecisionRecord} record
 * @returns {{ primary: string, supporting: string[], action: string, customerFacing: string }}
 */
function _buildIntentExplanation(record) {
  const flagMessages = {
    IMPOSSIBLE_TRAVEL:       "Your account was accessed from a location inconsistent with your recent session.",
    NIGHT_OWL:               "This transaction was initiated during high-risk overnight hours (11 PM – 6 AM).",
    RISKY_NETWORK:           "The transaction originated from an unsecured or anonymised network.",
    UNREGISTERED_DEVICE:     "This device has not been registered to your account.",
    ROOTED_DEVICE:           "The device's operating system security has been compromised.",
    SIM_SWAP_DETECTED:       "Your SIM card has recently changed — a common fraud indicator.",
    OTP_DISTRESS_SIGNAL:     "The OTP was entered unusually fast, suggesting possible coercion or automation.",
    SESSION_RELAY_RISK:      "The OTP entry was significantly delayed, suggesting a possible relay attack.",
    CLIPBOARD_PASTE:         "The OTP was pasted rather than typed manually.",
    ROUND_NUMBER_ANOMALY:    "An unusually high proportion of your recent transactions are round amounts.",
    LARGE_ROUND_SPIKE:       "This transaction is a large round amount, significantly above your usual spending.",
    VELOCITY_BURST:          "Multiple transactions were detected in rapid succession — a potential drain-out pattern.",
  };

  const actionMessages = {
    [DECISION.ALLOW]: "Your transaction has been approved and is being processed.",
    [DECISION.WARN]:  "Please complete the biometric verification step to proceed with your transaction.",
    [DECISION.BLOCK]: "Your transaction has been held for security review. Please contact PSB customer support at 1800-419-8300 or visit your nearest branch.",
  };

  const flags = record.triggeredFlags.map((f) => {
    const key = f.split(":")[0].trim();
    return flagMessages[key] || f;
  });

  const primary    = flags[0] || "Transaction evaluated — no specific risk indicator triggered.";
  const supporting = flags.slice(1);
  const action     = actionMessages[record.decision];

  // Customer-facing single-sentence summary
  const decisionWord = {
    [DECISION.ALLOW]: "approved",
    [DECISION.WARN]:  "paused for verification",
    [DECISION.BLOCK]: "blocked for your security",
  }[record.decision];

  const customerFacing = flags.length > 0
    ? `Your transaction has been ${decisionWord}. ${primary} ${action}`
    : `Your transaction has been ${decisionWord}. ${action}`;

  return { primary, supporting, action, customerFacing };
}


// ============================================================
// SECTION 7: RESPONSE PAYLOAD BUILDER
// ============================================================

/**
 * Builds the standardised API response payload.
 * This is the shape of every response from the security layer.
 *
 * @param {Object} record           - Decision record
 * @param {Object} intentExplanation
 * @param {string} status           - "BLOCKED" | "CHALLENGED" | "APPROVED"
 * @returns {Object}
 */
function _buildResponsePayload(record, intentExplanation, status) {
  return {
    status,
    transactionId:    record.transactionId,
    decision:         record.decision,
    riskScore:        record.riskScore,
    riskBand:         record.riskClassification,
    challenge:        record.challenge,
    fastTrackApplied: record.fastTrackApplied,

    explanation: {
      primary:        intentExplanation.primary,
      supporting:     intentExplanation.supporting,
      action:         intentExplanation.action,
      customerFacing: intentExplanation.customerFacing,
    },

    flags:            record.triggeredFlags,
    auditNote:        record.auditNote,
    complianceRef:    record.complianceRef,
    decidedAt:        record.decisionTimestamp,
  };
}


// ============================================================
// SECTION 8: AUDIT EMISSION
// ============================================================

/**
 * Emits a structured audit event.
 * Production: Replace console output with your SIEM/audit log pipeline
 * (e.g., write to append-only audit DB, push to Splunk, etc.).
 *
 * @param {import('express').Request} req
 * @param {Object} record
 * @param {Object} intentExplanation
 */
function _emitAuditEvent(req, record, intentExplanation) {
  const auditEvent = {
    eventType:      "PSB_SECURITY_INTERCEPT",
    transactionId:  record.transactionId,
    accountId:      record.accountId,
    amount:         record.amount,
    channel:        record.channel,
    decision:       record.decision,
    riskScore:      record.riskScore,
    triggeredFlags: record.triggeredFlags,
    fastTrack:      record.fastTrackApplied ? record.fastTrackReason : null,
    apiKeyId:       req.psbAuth?.apiKeyId,
    sourceIP:       req.ip,
    userAgent:      req.headers["user-agent"] || "UNKNOWN",
    intentSummary:  intentExplanation.primary,
    timestamp:      new Date().toISOString(),
  };

  // Production: Replace with SIEM pipeline write
  console.log("[PSB_AUDIT]", JSON.stringify(auditEvent));
}


// ============================================================
// SECTION 9: ERROR RESPONSE HELPERS
// ============================================================

function _sendAuthError(res, code, message) {
  return res.status(401).json({
    status:  "UNAUTHORIZED",
    error:   { code, message },
    helpUrl: "https://developer.psb.in/docs/security/authentication",
  });
}

function _sendRateLimitError(res, limitType, retryAfterSec, message) {
  return res.status(429).json({
    status:       "RATE_LIMITED",
    error: {
      code:       "RATE_LIMIT_EXCEEDED",
      limitType,
      message:    message || `Rate limit exceeded. Retry after ${retryAfterSec} seconds.`,
      retryAfterSeconds: retryAfterSec,
    },
    helpUrl: "https://developer.psb.in/docs/security/rate-limits",
  });
}

function _sendValidationError(res, errors) {
  return res.status(400).json({
    status: "BAD_REQUEST",
    error: {
      code:    "VALIDATION_FAILED",
      message: "One or more required fields are missing or invalid.",
      fields:  errors,
    },
    helpUrl: "https://developer.psb.in/docs/security/api-contract",
  });
}

function _sendInternalError(res, detail) {
  console.error("[PSB_SECURITY] Internal error in decision engine:", detail);
  return res.status(500).json({
    status: "INTERNAL_ERROR",
    error: {
      code:    "DECISION_ENGINE_FAILURE",
      message: "The security decision engine encountered an unexpected error. The transaction has been held as a precaution.",
      detail,
    },
  });
}


// ============================================================
// SECTION 10: MIDDLEWARE STACK EXPORT
// ============================================================

/**
 * psbSecurityStack
 * ----------------
 * The complete ordered middleware stack for a PSB payment endpoint.
 * Mount in this exact order — sequence is security-critical.
 *
 * Usage in your Express router:
 *
 *   const { psbSecurityStack } = require('./security/middleware/security_interceptor');
 *   router.post('/payment/initiate', ...psbSecurityStack, paymentHandler);
 *
 * The payment handler (paymentHandler) only executes if the security stack
 * calls next() — i.e., only for ALLOW and WARN decisions.
 * BLOCK decisions return a 403 response before reaching the handler.
 */
const psbSecurityStack = [
  authMiddleware,
  rateLimitMiddleware,
  inputValidationMiddleware,
  securityInterceptor,
];

module.exports = {
  psbSecurityStack,
  authMiddleware,
  rateLimitMiddleware,
  inputValidationMiddleware,
  securityInterceptor,
  RATE_LIMIT_CONFIG,
  AUTH_CONFIG,
  // Exported for test access
  _buildIntentExplanation,
  _buildResponsePayload,
  _apiKeyStore,
  _rateLimitStore,
};