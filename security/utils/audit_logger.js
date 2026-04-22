
'use strict';

const crypto = require('crypto');

let supabase;

// ================= INIT SUPABASE =================
async function initSupabase() {
  if (!supabase) {
    const module = await import('../../backend/src/config/supabase.js');
    supabase = module.default;
  }
  return supabase;
}

// ================= UTILITIES =================

function _generateLogId() {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PSB-LOG-${Date.now()}-${rand}`;
}

function _computeHash(logData, prevHash) {
  const canonical =
    JSON.stringify(logData, Object.keys(logData).sort()) + prevHash;

  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

// ================= GET PREVIOUS HASH FROM DB =================

async function _getPreviousHash() {
  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('audit_logs')
    .select('current_hash')
    .order('timestamp', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return '0'.repeat(64); // GENESIS
  }

  return data.current_hash;
}

// ================= CORE LOGGER =================

async function logSecurityEvent(data) {
  const supabase = await initSupabase();

  if (!data.user_id || !data.user_action) {
    throw new Error('[AUDIT] user_id and user_action are required');
  }

  const previous_hash = await _getPreviousHash();
  const log_id = _generateLogId();
  const timestamp = new Date().toISOString();

  const signablePayload = {
    log_id,
    timestamp,

    user_id: data.user_id,
    device_id: data.device_id || null,
    user_action: data.user_action,

    risk_score: data.risk_score ?? null,
    classification: data.classification ?? null,
    decision: data.decision ?? null,

    detected_anomalies: data.detected_anomalies || [],
    breakdown: data.breakdown || {},

    metadata: data.metadata || {}
  };

  const current_hash = _computeHash(signablePayload, previous_hash);

  const entry = {
    ...signablePayload,
    previous_hash,
    current_hash
  };

  // ================= SAVE TO DB =================
  const { error } = await supabase
    .from('audit_logs')
    .insert([entry]);

  if (error) {
    throw new Error('[AUDIT DB ERROR] ' + error.message);
  }

  return entry;
}

// ================= ML HELPER =================

async function logFromMLResponse(response, meta) {
  return logSecurityEvent({
    user_id: meta.user_id,
    device_id: meta.device_id,
    user_action: meta.user_action,

    risk_score: response.risk_score,

    classification:
      response.risk_score <= 35
        ? 'LOW'
        : response.risk_score <= 75
        ? 'MEDIUM'
        : 'HIGH',

    decision:
      response.action === 'ALLOW'
        ? 'APPROVE'
        : response.action === 'CHALLENGE'
        ? 'CHALLENGE'
        : 'BLOCK_REVIEW',

    detected_anomalies: response.reasons || [],

    breakdown: {},

    metadata: {
      anomaly_flag: response.anomaly_flag,
      baseline_used: response.baseline_used,
      wealth_advice: response.wealth_advice,
      scored_at: response.scored_at,
      session_id: meta.session_id,
      explaination: meta.explaination || null,
      decision_response: meta.decision || null
    }
  });
}

module.exports = {
  logSecurityEvent,
  logFromMLResponse
};























//////////////////////////////////////////////////////////////NO DB ////////////////////////////////////////////////////////////////

// 'use strict';

// /**
//  * @file audit_logger.js
//  * @description Tamper-Evident, Hash-Chained, Append-Only Audit Logger
//  * @project SecureWealth Twin — PSB Suraksha Manthan
//  * @phase Phase 3 — Security Layer Integration
//  * @engineer Aayat (Security Engineer)
//  * @compliance RBI Master Direction RBI/2025-26/219; NIST SP 800-63B (AAL3)
//  *
//  * Hash Chain Formula:
//  *   current_hash = SHA256( JSON(log_data_without_hashes) + previous_hash )
//  *
//  * Tamper Detection:
//  *   Any modification to any log entry breaks the entire chain from that entry
//  *   onward, making tampering immediately detectable via verifyChain().
//  *
//  * Field Mapping from risk_calculator.js output:
//  *   risk_score         ← result.finalScore
//  *   classification     ← result.classification
//  *   decision           ← result.action
//  *   detected_anomalies ← result.triggeredFlags
//  *   breakdown          ← result.breakdown
//  */

// const crypto = require('crypto');

// // ============================================================
// // SECTION 1: INTERNAL STATE
// // ============================================================

// /** @type {Array<Readonly<Object>>} Append-only, freeze-protected log store */
// const _auditStore = [];

// /** Genesis hash — used as previous_hash for the very first log entry */
// const GENESIS_HASH = '0'.repeat(64);

// // ============================================================
// // SECTION 2: HASH UTILITIES
// // ============================================================

// /**
//  * Generates a unique log ID using timestamp + cryptographic random bytes.
//  * Format: PSB-LOG-<timestamp>-<6 hex chars>
//  * @returns {string}
//  */
// function _generateLogId() {
//   const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
//   return `PSB-LOG-${Date.now()}-${rand}`;
// }

// /**
//  * Computes SHA-256 hash of the log payload concatenated with the previous hash.
//  * The payload is serialised with sorted keys to ensure deterministic output.
//  *
//  * @param {Object} logData   - Log entry WITHOUT previous_hash / current_hash fields
//  * @param {string} prevHash  - current_hash of the immediately preceding log entry
//  * @returns {string}         - 64-char hex SHA-256 digest
//  */
// function _computeHash(logData, prevHash) {
//   const canonical = JSON.stringify(logData, Object.keys(logData).sort()) + prevHash;
//   return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
// }

// /**
//  * Returns the current_hash of the last entry in the store,
//  * or GENESIS_HASH if the store is empty.
//  * @returns {string}
//  */
// function _getPreviousHash() {
//   if (_auditStore.length === 0) return GENESIS_HASH;
//   return _auditStore[_auditStore.length - 1].current_hash;
// }

// // ============================================================
// // SECTION 3: CORE LOG FUNCTION
// // ============================================================

// /**
//  * Appends a tamper-evident, frozen security event to the audit store.
//  *
//  * @param {{
//  *   user_id:            string,
//  *   device_id:          string,
//  *   user_action:        string,
//  *   risk_score:         number,
//  *   classification:     'LOW' | 'MEDIUM' | 'HIGH',
//  *   decision:           'APPROVE' | 'CHALLENGE' | 'BLOCK_REVIEW',
//  *   detected_anomalies: string[],
//  *   breakdown:          Object,
//  * }} data
//  *
//  * @returns {Readonly<Object>} The frozen, hash-chained log entry
//  */
// function logSecurityEvent(data) {
//   const required = [
//     'user_id', 'device_id', 'user_action',
//     'risk_score', 'classification', 'decision', 'detected_anomalies',
//   ];
//   for (const field of required) {
//     if (data[field] === undefined || data[field] === null) {
//       throw new Error(`[AUDIT_LOGGER] Missing required field: "${field}"`);
//     }
//   }

//   const previousHash = _getPreviousHash();
//   const log_id       = _generateLogId();
//   const timestamp    = new Date().toISOString();

//   // Build signable payload (no hash fields yet)
//   const signablePayload = {
//     log_id,
//     timestamp,
//     user_id:            data.user_id,
//     device_id:          data.device_id,
//     user_action:        data.user_action,
//     risk_score:         data.risk_score,
//     classification:     data.classification,
//     decision:           data.decision,
//     detected_anomalies: Array.isArray(data.detected_anomalies)
//                           ? [...data.detected_anomalies]
//                           : [],
//     breakdown:          data.breakdown || {},
//   };

//   const current_hash = _computeHash(signablePayload, previousHash);

//   const entry = Object.freeze({
//     ...signablePayload,
//     previous_hash: previousHash,
//     current_hash,
//   });

//   // Append-only — never splice, shift, or delete
//   _auditStore.push(entry);

//   console.log(
//     `[AUDIT] ${entry.timestamp} | ${entry.log_id}` +
//     ` | user=${entry.user_id} | score=${entry.risk_score}` +
//     ` | ${entry.classification} → ${entry.decision}` +
//     ` | hash=${entry.current_hash.slice(0, 16)}...`
//   );

//   return entry;
// }

// // ============================================================
// // SECTION 4: CONVENIENCE ADAPTER
// // ============================================================

// /**
//  * Accepts the direct output of calculateRiskScore() and logs it.
//  * This is the PRIMARY integration point — always use this in the pipeline.
//  *
//  *   const result = calculateRiskScore(input);
//  *   const log    = logFromRiskResult(result, { user_id, device_id, user_action });
//  *
//  * @param {Object} riskResult  - Full output of calculateRiskScore()
//  * @param {{ user_id: string, device_id: string, user_action: string }} meta
//  * @returns {Readonly<Object>} Frozen audit log entry
//  */
// function logFromRiskResult(riskResult, meta) {
//   return logSecurityEvent({
//     user_id:            meta.user_id,
//     device_id:          meta.device_id,
//     user_action:        meta.user_action,
//     risk_score:         riskResult.finalScore,
//     classification:     riskResult.classification,
//     decision:           riskResult.action,
//     detected_anomalies: riskResult.triggeredFlags,
//     breakdown:          riskResult.breakdown,
//   });
// }

// // ============================================================
// // SECTION 5: CHAIN INTEGRITY VERIFICATION
// // ============================================================

// /**
//  * Recomputes every hash from scratch and validates the chain end-to-end.
//  * A mismatch at index N means entries N–end have been tampered with.
//  *
//  * @returns {{
//  *   valid:         boolean,
//  *   totalEntries:  number,
//  *   brokenAt?:     number,
//  *   brokenLogId?:  string,
//  *   message:       string
//  * }}
//  */
// function verifyChain() {
//   if (_auditStore.length === 0) {
//     return { valid: true, totalEntries: 0, message: 'Store is empty. Chain intact.' };
//   }

//   let expectedPrevHash = GENESIS_HASH;

//   for (let i = 0; i < _auditStore.length; i++) {
//     const entry = _auditStore[i];
//     // eslint-disable-next-line no-unused-vars
//     const { previous_hash, current_hash, ...signable } = entry;

//     if (entry.previous_hash !== expectedPrevHash) {
//       return {
//         valid:        false,
//         totalEntries: _auditStore.length,
//         brokenAt:     i,
//         brokenLogId:  entry.log_id,
//         message:      `Chain broken at entry [${i}] ${entry.log_id}: previous_hash mismatch.`,
//       };
//     }

//     const recomputed = _computeHash(signable, expectedPrevHash);
//     if (entry.current_hash !== recomputed) {
//       return {
//         valid:        false,
//         totalEntries: _auditStore.length,
//         brokenAt:     i,
//         brokenLogId:  entry.log_id,
//         message:      `Chain broken at entry [${i}] ${entry.log_id}: current_hash was tampered.`,
//       };
//     }

//     expectedPrevHash = entry.current_hash;
//   }

//   return {
//     valid:        true,
//     totalEntries: _auditStore.length,
//     message:      `✅ All ${_auditStore.length} entries verified. Chain is intact.`,
//   };
// }

// // ============================================================
// // SECTION 6: READ ACCESSORS (no mutations allowed)
// // ============================================================

// /** Returns a shallow read-only copy of all audit logs */
// function getAuditLogs()          { return [..._auditStore]; }

// /** Returns all logs for a specific user */
// function getLogsByUser(userId)   { return _auditStore.filter(e => e.user_id === userId); }

// /** Returns all logs for a specific device */
// function getLogsByDevice(did)    { return _auditStore.filter(e => e.device_id === did); }

// /** Returns all logs matching a specific decision */
// function getLogsByDecision(dec)  { return _auditStore.filter(e => e.decision === dec); }

// /** Returns total entry count */
// function getLogCount()           { return _auditStore.length; }

// // ============================================================
// // SECTION 7: TEST-ONLY UTILITIES
// // ============================================================

// /** @internal — ONLY for unit tests. Never expose in production routes. */
// function _clearStore_TEST_ONLY() { _auditStore.length = 0; }

// // ============================================================
// // EXPORTS
// // ============================================================

// module.exports = {
//   logSecurityEvent,
//   logFromRiskResult,
//   verifyChain,
//   getAuditLogs,
//   getLogsByUser,
//   getLogsByDevice,
//   getLogsByDecision,
//   getLogCount,
//   GENESIS_HASH,
//   _clearStore_TEST_ONLY,
// };