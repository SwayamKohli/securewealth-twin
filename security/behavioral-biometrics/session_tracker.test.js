'use strict';

/**
 * session_tracker.test.js
 * Tests behavioral tracking logic
 */

const {
  trackClick,
  trackKeystroke,
  trackOTPEntry,
  trackCopyPaste,
  trackAppSwitch,
  getSessionMetrics,
  destroySession
} = require('./session_tracker');

function runSessionTrackerTests() {
  console.log("\n===== SESSION TRACKER TESTS =====\n");

  const sessionId = "test-session-1";

  // Simulate clicks
  trackClick(sessionId);
  trackClick(sessionId);

  // Simulate typing
  trackKeystroke(sessionId, '1');
  trackKeystroke(sessionId, '2');
  trackKeystroke(sessionId, '3');

  // Simulate OTP (fast entry)
  trackOTPEntry(sessionId, 1500);

  // Simulate copy-paste
  trackCopyPaste(sessionId, 'paste', 'amount');

  // Simulate app switch
  trackAppSwitch(sessionId, 'away');

  // Get metrics
  const result = getSessionMetrics(sessionId);

  console.log("Session Metrics:\n", result.raw_data);

  // Assertions
  if (result.raw_data.otpSuspicious !== true) {
    throw new Error("❌ OTP distress not detected");
  }

  if (!result.raw_data.pasteInAmountField) {
    throw new Error("❌ Paste detection failed");
  }

  if (result.raw_data.clickCount < 2) {
    throw new Error("❌ Click tracking failed");
  }

  console.log("✅ Session Tracker Test Passed");

  destroySession(sessionId);
}

runSessionTrackerTests();