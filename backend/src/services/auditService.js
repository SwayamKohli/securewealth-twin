// backend/src/services/auditService.js
import { createRequire } from "module";
const require = createRequire(import.meta.url);

// Import CommonJS audit logger with hash chaining
const {
  logSecurityEvent,
  logFromRiskResult
} = require("../../../security/utils/audit_logger.js");

// Import Supabase client (ESM)
import supabase from "../config/supabase.js";

/**
 * Record audit event to Supabase with hash chaining.
 * Aligns fields with AUDIT_LOGS schema.
 *
 * @param {Object} data - Audit event data from security decision
 * @returns {Promise<Object>} The hash-chained log entry
 */
export async function recordAuditEvent(data) {
  try {
    // Validate input
    if (!data.user_id || !data.user_action) {
      throw new Error('[AUDIT] user_id and user_action are required');
    }
    
    // Ensure classification is valid per schema CHECK constraint
    const validClassifications = ['LOW', 'MEDIUM', 'HIGH'];
    const classification = validClassifications.includes(data.classification)
      ? data.classification
      : 'LOW';
      
    // Ensure decision is valid per schema CHECK constraint
    const validDecisions = ['APPROVE', 'CHALLENGE', 'BLOCK_REVIEW', 'INFO'];
    const decision = validDecisions.includes(data.decision)
      ? data.decision
      : 'INFO';
    
    // Map input to audit logger format
    const loggerData = {
      user_id: data.user_id,
      device_id: data.device_id || null,
      user_action: data.user_action,
      risk_score: typeof data.risk_score === 'number' ? Math.round(data.risk_score) : 0,
      classification,
      decision,
      detected_anomalies: Array.isArray(data.detected_anomalies) 
        ? data.detected_anomalies 
        : (Array.isArray(data.anomalies) ? data.anomalies : []),
      breakdown: data.breakdown || data.signal_breakdown || {},
      metadata: {
        ...(data.metadata || {}),
        transaction_id: data.transaction_id || null,
        amount: data.amount || null,
        channel: data.channel || null,
        fast_track_applied: data.fast_track_applied || false,
        fast_track_reason: data.fast_track_reason || null,
        compliance_ref: data.compliance_ref || 'RBI/2025-26/219'
      }
    };
    
    // Log to Supabase with hash chaining
    const entry = await logSecurityEvent(loggerData);
    
    return entry;
    
  } catch (err) {
    console.error('❌ Audit Service Error:', err.message);
    // Never block transaction if audit fails — log and continue
    // But throw in dev mode for debugging
    if (process.env.NODE_ENV === 'development') {
      throw err;
    }
    return null;
  }
}

/**
 * Convenience wrapper for logging from risk calculation result.
 *
 * @param {Object} riskResult - Output from calculateRiskScore()
 * @param {Object} meta - { user_id, device_id, user_action }
 * @returns {Promise<Object>}
 */
export async function recordFromRiskResult(riskResult, meta) {
  try {
    return await logFromRiskResult(riskResult, meta);
  } catch (err) {
    console.error('❌ Audit Service (Risk Result) Error:', err.message);
    if (process.env.NODE_ENV === 'development') {
      throw err;
    }
    return null;
  }
}

/**
 * Fetch audit logs for Judge Dashboard.
 *
 * @param {Object} options - { limit, decision_filter, user_id }
 * @returns {Promise<Array>}
 */
export async function fetchAuditLogs(options = {}) {
  try {
    const { limit = 100, decision_filter, user_id } = options;
    
    let query = supabase
      .from('audit_logs')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(limit);
      
    if (decision_filter) {
      query = query.eq('decision', decision_filter);
    }
    if (user_id) {
      query = query.eq('user_id', user_id);
    }
    
    const { data, error } = await query;
    if (error) throw error;
    
    return data;
  } catch (err) {
    console.error('❌ Fetch Audit Logs Error:', err.message);
    return [];
  }
}

/**
 * Verify hash chain integrity (for judge demo).
 *
 * @returns {Promise<Object>} Verification result
 */
export async function verifyAuditChain() {
  try {
    return await require("../../../security/utils/audit_logger.js").verifyChain();
  } catch (err) {
    console.error('❌ Chain Verification Error:', err.message);
    return { valid: false, message: `Verification failed: ${err.message}` };
  }
}