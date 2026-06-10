'use strict';

/**
 * device_fingerprint.js
 * PSB Suraksha Manthan Project — SecureWealth Twin
 * Generates a deterministic, privacy-safe device fingerprint using
 * available HTTP metadata. No IMEI, no third-party SDK required.
 */

const crypto = require('crypto');

/**
 * Builds a raw fingerprint payload from request metadata.
 * @param {Object} meta - Metadata object extracted from request
 * @returns {Object} Raw fingerprint payload
 */
function buildFingerprintPayload(meta) {
  return {
    ip:         meta.ip         || 'unknown',
    userAgent:  meta.userAgent  || 'unknown',
    screen:     meta.screen     || 'unknown',      // e.g. "1920x1080"
    timezone:   meta.timezone   || 'unknown',      // e.g. "Asia/Kolkata"
    language:   meta.language   || 'unknown',      // e.g. "en-IN"
    platform:   meta.platform   || 'unknown',      // e.g. "Win32", "Linux"
    colorDepth: meta.colorDepth || 'unknown',      // e.g. "24"
  };
}

/**
 * Serialises the payload to a canonical, sorted JSON string
 * to guarantee stable hashing regardless of key insertion order.
 * @param {Object} payload
 * @returns {string}
 */
function canonicalise(payload) {
  const sorted = Object.keys(payload)
    .sort()
    .reduce((acc, key) => {
      acc[key] = payload[key];
      return acc;
    }, {});
  return JSON.stringify(sorted);
}

/**
 * Hashes a string with SHA-256 and returns hex digest.
 * @param {string} input
 * @returns {string} 64-char hex string
 */
function sha256(input) {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

/**
 * Main export: generate a device_id from request metadata.
 * @param {Object} meta - { ip, userAgent, screen, timezone, language, platform, colorDepth }
 * @returns {{ device_id: string, payload: Object }}
 */
function generateDeviceFingerprint(meta) {
  const payload   = buildFingerprintPayload(meta);
  const canonical = canonicalise(payload);
  const device_id = sha256(canonical);

  return { device_id, payload };
}

module.exports = { generateDeviceFingerprint, buildFingerprintPayload, sha256 };