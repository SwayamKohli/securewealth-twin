'use strict';

/**
 * fingerprint_service.js
 * PSB Suraksha Manthan Project — SecureWealth Twin
 *
 * Service wrapper around device_fingerprint.js.
 * Extracts metadata from an Express-style request object (or raw meta),
 * produces a device_id, and returns a full device context object.
 */

const { generateDeviceFingerprint } = require('../utils/device_fingerprint');

/**
 * Extract fingerprint metadata from an Express request object.
 * Falls back gracefully for each field that may be absent.
 *
 * @param {Object} req - Express request (or any object with headers + body)
 * @returns {Object} meta
 */
function extractMetaFromRequest(req) {
  const headers = req.headers || {};
  const body    = req.body    || {};
  const meta    = body.deviceMeta || {};   // client-side fields sent in request body

  return {
    ip:         req.ip
                  || headers['x-forwarded-for']
                  || headers['x-real-ip']
                  || 'unknown',

    userAgent:  headers['user-agent'] || 'unknown',

    // Client must send these in body.deviceMeta
    screen:     meta.screen      || headers['x-screen']     || 'unknown',
    timezone:   meta.timezone    || headers['x-timezone']   || 'unknown',
    language:   meta.language    || headers['accept-language']?.split(',')[0] || 'unknown',
    platform:   meta.platform    || headers['x-platform']   || 'unknown',
    colorDepth: meta.colorDepth  || headers['x-color-depth']|| 'unknown',
  };
}

/**
 * Generate a device trust context for the given request.
 * This is the primary entry point called by the security middleware.
 *
 * @param {Object} req - Express-style request object
 * @returns {{
 *   device_id:    string,
 *   payload:      Object,
 *   generatedAt:  string
 * }}
 */
function getDeviceContext(req) {
  const meta                  = extractMetaFromRequest(req);
  const { device_id, payload } = generateDeviceFingerprint(meta);

  return {
    device_id,
    payload,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Lightweight variant: accept a plain meta object directly
 * (useful when calling from non-Express contexts or tests).
 *
 * @param {Object} meta
 * @returns {{ device_id: string, payload: Object, generatedAt: string }}
 */
function getDeviceContextFromMeta(meta) {
  const { device_id, payload } = generateDeviceFingerprint(meta);
  return {
    device_id,
    payload,
    generatedAt: new Date().toISOString(),
  };
}

module.exports = { getDeviceContext, getDeviceContextFromMeta, extractMetaFromRequest };