'use strict';

/**
 * sim_binding.js
 * PSB Suraksha Manthan Project — SecureWealth Twin
 *
 * In-memory registry that binds a device_id to its registered SIM.
 * A SIM mismatch on an already-registered device is HIGH RISK.
 *
 * Production note: Replace `simRegistry` with a Redis / DynamoDB call.
 */

/** @type {Map<string, string>}  device_id → sim_id */
const simRegistry = new Map();

/**
 * Bind a SIM to a device (first-time registration).
 * If the device already has a SIM bound, this call is a no-op and returns
 * a warning so the caller can log the attempt.
 *
 * @param {string} deviceId
 * @param {string} simId  - e.g. MSISDN / subscriber ID hash
 * @returns {{ success: boolean, message: string, existing?: string }}
 */
function bindSIM(deviceId, simId) {
  if (!deviceId || !simId) {
    return { success: false, message: 'deviceId and simId are required.' };
  }

  if (simRegistry.has(deviceId)) {
    const existing = simRegistry.get(deviceId);
    if (existing === simId) {
      return { success: true, message: 'SIM already bound to this device.', existing };
    }
    // Attempt to rebind — reject silently and flag
    return {
      success: false,
      message: 'Device already has a different SIM bound. Rebind denied.',
      existing,
    };
  }

  simRegistry.set(deviceId, simId);
  return { success: true, message: 'SIM successfully bound to device.' };
}

/**
 * Validate that the presented SIM matches the registered SIM for the device.
 *
 * @param {string} deviceId
 * @param {string} simId
 * @returns {{
 *   status: 'NEW_DEVICE' | 'MATCH' | 'MISMATCH',
 *   riskContribution: number,
 *   registeredSim?: string,
 *   message: string
 * }}
 */
function validateSIM(deviceId, simId) {
  if (!simRegistry.has(deviceId)) {
    // First time we see this device — register and mark as new
    simRegistry.set(deviceId, simId);
    return {
      status: 'NEW_DEVICE',
      riskContribution: 10,   // small bump for brand-new devices
      message: 'Device not seen before. SIM auto-registered.',
    };
  }

  const registeredSim = simRegistry.get(deviceId);

  if (registeredSim === simId) {
    return {
      status: 'MATCH',
      riskContribution: 0,
      registeredSim,
      message: 'SIM matches registered device. Trust confirmed.',
    };
  }

  // Mismatch — high risk
  return {
    status: 'MISMATCH',
    riskContribution: 30,
    registeredSim,
    message: 'SIM does not match registered device. HIGH RISK.',
  };
}

/**
 * Utility: dump the entire registry (admin / debug only).
 * @returns {Object}
 */
function dumpRegistry() {
  return Object.fromEntries(simRegistry);
}

/**
 * Utility: clear the registry (useful in tests).
 */
function clearRegistry() {
  simRegistry.clear();
}

module.exports = { bindSIM, validateSIM, dumpRegistry, clearRegistry };