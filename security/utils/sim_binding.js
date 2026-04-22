/////////////////////////////////////////// DB ENABLED /////////////////////////////////////////////////////

'use strict';

/**
 * sim_binding.js
 * Supabase-backed SIM binding (CommonJS + ESM bridge)
 */

let supabase;

// Load ES module inside CommonJS (ONCE)
async function initSupabase() {
  if (!supabase) {
    const module = await import('../../backend/src/config/supabase.js');
    supabase = module.default;
  }
  return supabase;
}

/**
 * Bind a SIM to a device (first-time registration).
 */
async function bindSIM(userId, deviceId, simId) {
  const supabase = await initSupabase();

  if (!deviceId || !simId) {
    return { success: false, message: 'deviceId and simId are required.' };
  }

  // Check device
  const { data: device, error: deviceError } = await supabase
    .from('devices')
    .select('*')
    .eq('device_id', deviceId)
    .maybeSingle();

  if (deviceError) throw deviceError;

  // NEW DEVICE
  if (!device) {
    const { error: deviceInsertError } = await supabase
      .from('devices')
      .insert({
        user_id: userId,
        device_id: deviceId,
        current_sim_id: simId,
        is_trusted: true
      });

    if (deviceInsertError) throw deviceInsertError;

    const { error: simInsertError } = await supabase
      .from('sim_bindings')
      .insert({
        device_id: deviceId,
        sim_id: simId,
        is_current: true
      });

    if (simInsertError) throw simInsertError;

    return { success: true, message: 'SIM successfully bound to new device.' };
  }

  // 🔍 Existing device → check SIM
  const { data: simData, error: simError } = await supabase
    .from('sim_bindings')
    .select('sim_id')
    .eq('device_id', deviceId)
    .eq('is_current', true)
    .maybeSingle();

  if (simError) throw simError;

  const existingSim = simData?.sim_id;

  if (existingSim === simId) {
    return {
      success: true,
      message: 'SIM already bound to this device.',
      existing: existingSim
    };
  }

  return {
    success: false,
    message: 'Device already has a different SIM bound. Rebind denied.',
    existing: existingSim
  };
}

/**
 * Validate SIM for a device
 */
async function validateSIM(userId, deviceId, simId) {
  const supabase = await initSupabase();

  if (!deviceId || !simId) {
    throw new Error('deviceId and simId are required.');
  }

  // 🔍 Check device
  const { data: device, error: deviceError } = await supabase
    .from('devices')
    .select('*')
    .eq('device_id', deviceId)
    .maybeSingle();

  if (deviceError) throw deviceError;

  // NEW DEVICE
  if (!device) {
    await bindSIM(userId, deviceId, simId);

    return {
      status: 'NEW_DEVICE',
      riskContribution: 10,
      message: 'Device not seen before. SIM auto-registered.'
    };
  }

  // 🔍 Get current SIM
  const { data: simData, error: simError } = await supabase
    .from('sim_bindings')
    .select('sim_id')
    .eq('device_id', deviceId)
    .eq('is_current', true)
    .maybeSingle();

  if (simError) throw simError;

  const registeredSim = simData?.sim_id;

  // MATCH
  if (registeredSim === simId) {
    const { error: updateError } = await supabase
      .from('devices')
      .update({ last_seen_at: new Date() })
      .eq('device_id', deviceId);

    if (updateError) throw updateError;

    return {
      status: 'MATCH',
      riskContribution: 0,
      registeredSim,
      message: 'SIM matches registered device. Trust confirmed.'
    };
  }

  // MISMATCH (no DB mutation, FUTURE SCOPE)
  return {
    status: 'MISMATCH',
    riskContribution: 30,
    registeredSim,
    message: 'SIM does not match registered device. HIGH RISK.'
  };
}

/**
 * Dump registry (debug)
 */
async function dumpRegistry() {
  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('sim_bindings')
    .select('device_id, sim_id, is_current');

  if (error) throw error;

  return data;
}

/**
 * Clear registry (testing only)
 */
async function clearRegistry() {
  const supabase = await initSupabase();

  const { error: e1 } = await supabase
    .from('sim_bindings')
    .delete()
    .neq('id', '');

  if (e1) throw e1;

  const { error: e2 } = await supabase
    .from('devices')
    .delete()
    .neq('id', '');

  if (e2) throw e2;
}

module.exports = {
  bindSIM,
  validateSIM,
  dumpRegistry,
  clearRegistry
};

//////////////////////////////////////////////////////////////////////////////////////////SIM REGISTRY//////////////////////////////////////////////////////////////////////
// 'use strict';

// /**
//  * sim_binding.js
//  * PSB Suraksha Manthan Project — SecureWealth Twin
//  *
//  * In-memory registry that binds a device_id to its registered SIM.
//  * A SIM mismatch on an already-registered device is HIGH RISK.
//  *
//  * Production note: Replace `simRegistry` with a Redis / DynamoDB call.
//  */

// /** @type {Map<string, string>}  device_id → sim_id */
// const simRegistry = new Map();

// /**
//  * Bind a SIM to a device (first-time registration).
//  * If the device already has a SIM bound, this call is a no-op and returns
//  * a warning so the caller can log the attempt.
//  *
//  * @param {string} deviceId
//  * @param {string} simId  - e.g. MSISDN / subscriber ID hash
//  * @returns {{ success: boolean, message: string, existing?: string }}
//  */
// function bindSIM(deviceId, simId) {
//   if (!deviceId || !simId) {
//     return { success: false, message: 'deviceId and simId are required.' };
//   }

//   if (simRegistry.has(deviceId)) {
//     const existing = simRegistry.get(deviceId);
//     if (existing === simId) {
//       return { success: true, message: 'SIM already bound to this device.', existing };
//     }
//     // Attempt to rebind — reject silently and flag
//     return {
//       success: false,
//       message: 'Device already has a different SIM bound. Rebind denied.',
//       existing,
//     };
//   }

//   simRegistry.set(deviceId, simId);
//   return { success: true, message: 'SIM successfully bound to device.' };
// }

// /**
//  * Validate that the presented SIM matches the registered SIM for the device.
//  *
//  * @param {string} deviceId
//  * @param {string} simId
//  * @returns {{
//  *   status: 'NEW_DEVICE' | 'MATCH' | 'MISMATCH',
//  *   riskContribution: number,
//  *   registeredSim?: string,
//  *   message: string
//  * }}
//  */
// function validateSIM(deviceId, simId) {
//   if (!simRegistry.has(deviceId)) {
//     // First time we see this device — register and mark as new
//     simRegistry.set(deviceId, simId);
//     return {
//       status: 'NEW_DEVICE',
//       riskContribution: 10,   // small bump for brand-new devices
//       message: 'Device not seen before. SIM auto-registered.',
//     };
//   }

//   const registeredSim = simRegistry.get(deviceId);

//   if (registeredSim === simId) {
//     return {
//       status: 'MATCH',
//       riskContribution: 0,
//       registeredSim,
//       message: 'SIM matches registered device. Trust confirmed.',
//     };
//   }

//   // Mismatch — high risk
//   return {
//     status: 'MISMATCH',
//     riskContribution: 30,
//     registeredSim,
//     message: 'SIM does not match registered device. HIGH RISK.',
//   };
// }

// /**
//  * Utility: dump the entire registry (admin / debug only).
//  * @returns {Object}
//  */
// function dumpRegistry() {
//   return Object.fromEntries(simRegistry);
// }

// /**
//  * Utility: clear the registry (useful in tests).
//  */
// function clearRegistry() {
//   simRegistry.clear();
// }

// module.exports = { bindSIM, validateSIM, dumpRegistry, clearRegistry };