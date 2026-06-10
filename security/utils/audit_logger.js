'use strict';
/**
 * Tamper-Evident Hash-Chained Audit Logger
 * SecureWealth Twin – PSB Suraksha Manthan
 */

const crypto = require('crypto');
let supabase;

const GENESIS_HASH = '0'.repeat(64);

/* ================= INIT SUPABASE ================= */

async function initSupabase() {
  if (!supabase) {
    const module = await import('../../backend/src/config/supabase.js');
    supabase = module.default;
  }
  return supabase;
}

/* ================= UTILITIES ================= */

function _generateLogId() {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PSB-LOG-${Date.now()}-${rand}`;
}

function _computeHash(signablePayload, prevHash) {
  const sortedPayload = Object.keys(signablePayload)
    .sort()
    .reduce((acc, key) => {
      acc[key] = signablePayload[key];
      return acc;
    }, {});

  const canonical = JSON.stringify(sortedPayload) + prevHash;

  return crypto
    .createHash('sha256')
    .update(canonical, 'utf8')
    .digest('hex');
}

/* ================= PREVIOUS HASH ================= */

async function _getPreviousHash() {
  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('audit_logs')
    .select('current_hash')
    .order('timestamp', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return GENESIS_HASH;

  return data.current_hash;
}

/* ================= CORE LOGGER ================= */

async function logSecurityEvent(data) {
  const supabase = await initSupabase();

  const required = ['user_id', 'user_action', 'risk_score', 'classification', 'decision'];

  for (const field of required) {
    if (data[field] === undefined || data[field] === null) {
      throw new Error(`[AUDIT_LOGGER] Missing required field: "${field}"`);
    }
  }

  const previous_hash = await _getPreviousHash();
  const log_id = _generateLogId();
  const timestamp = new Date().toISOString();

  const signablePayload = {
    log_id,
    timestamp,
    user_id: data.user_id !== 'UNKNOWN' ? data.user_id : null,
    device_id: data.device_id || null,
    user_action: data.user_action,
    risk_score: data.risk_score,
    classification: data.classification,
    decision: data.decision,
    detected_anomalies: Array.isArray(data.detected_anomalies)
      ? data.detected_anomalies
      : [],
    breakdown: data.breakdown || {},
    metadata: data.metadata || {}
  };

  const current_hash = _computeHash(signablePayload, previous_hash);

  const dbEntry = {
    ...signablePayload,
    previous_hash,
    current_hash
  };

  const { error } = await supabase
    .from('audit_logs')
    .insert([dbEntry]);

  if (error) {
    throw new Error(`[AUDIT_DB_ERROR] ${error.message}`);
  }

  console.log(
    `[AUDIT] ${timestamp} | ${log_id} | user=${signablePayload.user_id} | ` +
    `score=${signablePayload.risk_score} | ${signablePayload.classification} → ${signablePayload.decision} | ` +
    `hash=${current_hash.slice(0,16)}...`
  );

  return Object.freeze(dbEntry);
}

/* ================= ADAPTER ================= */

async function logFromRiskResult(riskResult, meta) {
  return logSecurityEvent({
    user_id: meta.user_id,
    device_id: meta.device_id,
    user_action: meta.user_action,
    risk_score: riskResult.finalScore,
    classification: riskResult.classification,
    decision: riskResult.action,
    detected_anomalies: riskResult.triggeredFlags,
    breakdown: riskResult.breakdown,
    metadata: {
      compliance_ref: riskResult.complianceNote,
      scored_at: riskResult.timestamp
    }
  });
}

/* ================= CHAIN VERIFICATION ================= */

async function verifyChain() {
  try {
    const supabase = await initSupabase();

    const { data: logs, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('timestamp', { ascending: true });

    if (error) throw error;

    if (!logs || logs.length === 0) {
      return {
        valid: true,
        totalEntries: 0,
        message: 'Store is empty. Chain intact.'
      };
    }

    let expectedPrevHash = GENESIS_HASH;

    for (let i = 0; i < logs.length; i++) {

      const entry = logs[i];

      const signablePayload = {
        log_id: entry.log_id,
        timestamp: entry.timestamp,
        user_id: entry.user_id,
        device_id: entry.device_id,
        user_action: entry.user_action,
        risk_score: entry.risk_score,
        classification: entry.classification,
        decision: entry.decision,
        detected_anomalies: entry.detected_anomalies,
        breakdown: entry.breakdown,
        metadata: entry.metadata
      };

      if (entry.previous_hash !== expectedPrevHash) {
        return {
          valid: false,
          totalEntries: logs.length,
          brokenAt: i,
          brokenLogId: entry.log_id,
          message:
            `Chain broken at entry [${i}] ${entry.log_id}: ` +
            `previous_hash mismatch`
        };
      }

      const recomputedHash = _computeHash(signablePayload, expectedPrevHash);

      if (entry.current_hash !== recomputedHash) {
        return {
          valid: false,
          totalEntries: logs.length,
          brokenAt: i,
          brokenLogId: entry.log_id,
          message:
            `Chain broken at entry [${i}] ${entry.log_id}: ` +
            `current_hash mismatch`
        };
      }

      expectedPrevHash = entry.current_hash;
    }

    return {
      valid: true,
      totalEntries: logs.length,
      message: `✅ All ${logs.length} entries verified. Chain is intact.`
    };

  } catch (err) {

    console.error('[AUDIT CHAIN VERIFY ERROR]', err);

    return {
      valid: false,
      totalEntries: 0,
      message: `Verification failed: ${err.message}`
    };
  }
}

/* ================= READ HELPERS ================= */

async function getAuditLogs(limit = 100) {

  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(limit);

  if (error) throw error;

  return data;
}

async function getLogsByDecision(decision) {

  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .eq('decision', decision)
    .order('timestamp', { ascending: false });

  if (error) throw error;

  return data;
}

async function getLogCount() {

  const supabase = await initSupabase();

  const { count, error } = await supabase
    .from('audit_logs')
    .select('*', { count: 'exact', head: true });

  if (error) throw error;

  return count;
}

/* ================= EXPORTS ================= */

module.exports = {
  logSecurityEvent,
  logFromRiskResult,
  verifyChain,
  getAuditLogs,
  getLogsByDecision,
  getLogCount
};