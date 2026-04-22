'use strict';

/**
 * sim_validator.js
 * PSB Suraksha Manthan Project — SecureWealth Twin
 *
 * Service wrapper around sim_binding.js.
 * Validates the SIM presented in the request against the registered SIM
 * for the resolved device_id, and returns a structured trust result.
 */

const { validateSIM, bindSIM } = require('../utils/sim_binding');

/**
 * Validate the SIM/subscriber identity for a device.
 *
 * @param {string} deviceId  - SHA-256 device fingerprint
 * @param {string} simId     - SIM identifier sent from the client
 *                             (e.g. hashed MSISDN, subscriber token)
 * @returns {{
 *   deviceId:         string,
 *   simId:            string,
 *   status:           'NEW_DEVICE' | 'MATCH' | 'MISMATCH',
 *   riskContribution: number,
 *   trusted:          boolean,
 *   message:          string,
 *   evaluatedAt:      string
 * }}
 */
function validateDeviceSIM(userId,deviceId, simId) {
  if (!deviceId || !simId) {
    return {
      deviceId,
      simId,
      status:           'MISMATCH',
      riskContribution: 30,
      trusted:          false,
      message:          'Missing deviceId or simId. Treated as high risk.',
      evaluatedAt:      new Date().toISOString(),
    };
  }

  const result = validateSIM(userId, deviceId, simId);

  return {
    deviceId,
    simId,
    status:           result.status,
    riskContribution: result.riskContribution,
    trusted:          result.status === 'MATCH',
    message:          result.message,
    registeredSim:    result.registeredSim,
    evaluatedAt:      new Date().toISOString(),
  };
}

/**
 * Force-bind a SIM to a device (admin / onboarding flow).
 * Wraps sim_binding.bindSIM with logging.
 *
 * @param {string} deviceId
 * @param {string} simId
 * @returns {Object}
 */
function registerDeviceSIM(deviceId, simId) {
  const result = bindSIM(deviceId, simId);
  if (result.success) {
    console.log(`[SIM_VALIDATOR] Registered SIM ${simId} → device ${deviceId.slice(0, 12)}...`);
  } else {
    console.warn(`[SIM_VALIDATOR] Bind failed for device ${deviceId.slice(0, 12)}...: ${result.message}`);
  }
  return result;
}

module.exports = { validateDeviceSIM, registerDeviceSIM };