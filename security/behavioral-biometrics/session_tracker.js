'use strict';

/**
 * session_tracker.js
 * PSB Suraksha Manthan Project — SecureWealth Twin
 *
 * Captures behavioural session signals AND encrypts them
 * using Vishwas’s Crypto-Agility Interface.
 */

const { CryptoProviderFactory, ALGORITHM } = require('../crypto-agility/encryption_interface');

// Use HYBRID encryption (best for demo)
const cryptoProvider = CryptoProviderFactory.create(ALGORITHM.HYBRID_AES_KYBER);

// Mock 256-bit key (hex string)
const ENCRYPTION_KEY = "a".repeat(64);

/** @type {Map<string, Object>} sessionId → session state */
const sessions = new Map();

/* ─────────────────────────── Helpers ─────────────────────────────── */

function getOrCreateSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      sessionId,
      createdAt: Date.now(),
      clicks: [],
      keystrokes: [],
      otpEvents: [],
      copyPaste: [],
      appSwitches: [],
    });
  }
  return sessions.get(sessionId);
}

/* ─────────────────────────── Tracker API ──────────────────────────── */

function trackClick(sessionId, target = 'unknown') {
  const session = getOrCreateSession(sessionId);
  session.clicks.push({ ts: Date.now(), target });
  return session;
}

function trackKeystroke(sessionId, key = '') {
  const session = getOrCreateSession(sessionId);
  session.keystrokes.push({ ts: Date.now(), key });
  return session;
}

function startOTPEntry(sessionId) {
  return { sessionId, startTs: Date.now() };
}

function finishOTPEntry(handle) {
  if (!handle || !handle.sessionId || !handle.startTs) {
    return { durationMs: -1, suspicious: true };
  }

  const endTs = Date.now();
  const durationMs = endTs - handle.startTs;
  const session = getOrCreateSession(handle.sessionId);

  session.otpEvents.push({
    startTs: handle.startTs,
    endTs,
    durationMs,
  });

  return {
    durationMs,
    suspicious: durationMs < 2000,
  };
}

function trackOTPEntry(sessionId, durationMs) {
  const session = getOrCreateSession(sessionId);
  const now = Date.now();

  session.otpEvents.push({
    startTs: now - durationMs,
    endTs: now,
    durationMs,
  });

  return {
    durationMs,
    suspicious: durationMs < 2000,
  };
}

function trackCopyPaste(sessionId, type = 'paste', field = 'unknown') {
  const session = getOrCreateSession(sessionId);
  session.copyPaste.push({ ts: Date.now(), type, field });
  return session;
}

function trackAppSwitch(sessionId, direction = 'away') {
  const session = getOrCreateSession(sessionId);
  session.appSwitches.push({ ts: Date.now(), direction });
  return session;
}

/* ─────────────────────────── Aggregation + Encryption ─────────────────────────── */

function getSessionMetrics(sessionId) {
  const session = sessions.get(sessionId);

  if (!session) {
    const emptyMetrics = {
      sessionId,
      sessionAgeMs: 0,
      clickCount: 0,
      avgInterClickMs: null,
      keystrokeCount: 0,
      avgTypingSpeedMs: null,
      otpDurationMs: null,
      otpSuspicious: false,
      copyPasteCount: 0,
      pasteInAmountField: false,
      appSwitchCount: 0,
    };

    const encrypted = cryptoProvider.encrypt(
      JSON.stringify(emptyMetrics),
      ENCRYPTION_KEY
    );

    return { encrypted_data: encrypted, raw_data: emptyMetrics };
  }

  // Calculate metrics
  let avgInterClickMs = null;
  if (session.clicks.length > 1) {
    const gaps = session.clicks
      .slice(1)
      .map((c, i) => c.ts - session.clicks[i].ts);
    avgInterClickMs = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  }

  let avgTypingSpeedMs = null;
  if (session.keystrokes.length > 1) {
    const gaps = session.keystrokes
      .slice(1)
      .map((k, i) => k.ts - session.keystrokes[i].ts);
    avgTypingSpeedMs = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  }

  let otpDurationMs = null;
  let otpSuspicious = false;
  if (session.otpEvents.length > 0) {
    const last = session.otpEvents[session.otpEvents.length - 1];
    otpDurationMs = last.durationMs;
    otpSuspicious = otpDurationMs < 2000;
  }

  const pasteInAmountField = session.copyPaste.some(
    e => e.type === 'paste' && /amount|pay|transfer/i.test(e.field)
  );

  const rawMetrics = {
    sessionId,
    sessionAgeMs: Date.now() - session.createdAt,
    clickCount: session.clicks.length,
    avgInterClickMs,
    keystrokeCount: session.keystrokes.length,
    avgTypingSpeedMs,
    otpDurationMs,
    otpSuspicious,
    copyPasteCount: session.copyPaste.length,
    pasteInAmountField,
    appSwitchCount: session.appSwitches.length,
  };

  // 🔐 Encrypt behavioral metadata
  const encryptedPayload = cryptoProvider.encrypt(
    JSON.stringify(rawMetrics),
    ENCRYPTION_KEY
  );

  return {
    encrypted_data: encryptedPayload,
    raw_data: rawMetrics, // remove in production if needed
  };
}

/* ─────────────────────────── Cleanup ─────────────────────────── */

function destroySession(sessionId) {
  sessions.delete(sessionId);
}

/* ─────────────────────────── Exports ─────────────────────────── */

module.exports = {
  trackClick,
  trackKeystroke,
  startOTPEntry,
  finishOTPEntry,
  trackOTPEntry,
  trackCopyPaste,
  trackAppSwitch,
  getSessionMetrics,
  destroySession,
};