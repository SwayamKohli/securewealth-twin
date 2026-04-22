import { createRequire } from "module";
const require = createRequire(import.meta.url);

// Import CommonJS module
const {
  logSecurityEvent
} = require("../../../security/utils/audit_logger.js");

// Import Supabase client (ESM)
import supabase from "../config/supabase.js";

/**
 * Record audit event:
 * 1. Log locally (immutable)
 * 2. Persist to Supabase
 */
export async function recordAuditEvent(data) {
  try {
    // Step 1: log using your logger
    const entry = logSecurityEvent(data);

    // 🔄 Map fields (IMPORTANT: timestamp → created_at)
    const dbEntry = {
      log_id: entry.log_id,
      user_id: entry.user_id !== "UNKNOWN" ? entry.user_id : null,
      device_id: entry.device_id,
      user_action: entry.user_action,
      risk_score: entry.risk_score,
      anomalies: entry.anomalies,
      decision: entry.decision,
      explanation: entry.explanation,
      created_at: entry.timestamp
    };

    // Step 2: insert into Supabase
    const { error } = await supabase
      .from("audit_logs")
      .insert([dbEntry]);

    if (error) {
      console.error("❌ Supabase insert failed:", error.message);
    }

    return entry;

  } catch (err) {
    console.error("❌ Audit Service Error:", err.message);
    throw err;
  }
}