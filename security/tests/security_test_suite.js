'use strict';

/**
 * @file security_test_suite.js
 * @description Full Pipeline Security Test Suite — PSB Suraksha Manthan Phase 3
 * @engineer Aayat (Security Engineer)
 * @integrates calculateRiskScore (Vishwas) + logFromRiskResult (Aayat)
 * @compliance RBI/2025-26/219 | NIST SP 800-63B | FATF
 *
 * Pipeline per test:
 *   Mock Input → calculateRiskScore → logFromRiskResult → console output
 *
 * Test Coverage:
 *   TC-01  HIGH RISK   — Social Engineering Drain-Out   → BLOCK_REVIEW
 *   TC-02  MEDIUM RISK — Single Anomaly (Night Owl)     → CHALLENGE
 *   TC-03  LOW RISK    — Routine PSB Customer           → APPROVE
 *   TC-04  CHAIN INTEGRITY — Tamper-detection verify    → Chain valid / broken
 */

const { calculateRiskScore } = require('../risk-scoring/risk_calculator');
const {
  logFromRiskResult,
  verifyChain,
  getAuditLogs,
  getLogsByDecision,
  getLogCount,
  _clearStore_TEST_ONLY,
} = require('../utils/audit_logger');

// ============================================================
// TEST HARNESS
// ============================================================

let _passed = 0;
let _failed = 0;
const _results = [];

/**
 * Assertion helper — logs pass/fail and accumulates result.
 * @param {string}  label
 * @param {boolean} condition
 * @param {string}  [detail]
 */
function assert(label, condition, detail = '') {
  if (condition) {
    console.log(`  ✅ PASS  ${label}${detail ? ' — ' + detail : ''}`);
    _passed++;
  } else {
    console.error(`  ❌ FAIL  ${label}${detail ? ' — ' + detail : ''}`);
    _failed++;
  }
}

/**
 * Prints a section header.
 */
function section(title) {
  console.log('\n' + '═'.repeat(68));
  console.log(`  ${title}`);
  console.log('═'.repeat(68));
}

/**
 * Prints a test-case header.
 */
function testHeader(name) {
  console.log('\n' + '─'.repeat(68));
  console.log(`  TEST CASE: ${name}`);
  console.log('─'.repeat(68));
}

// ============================================================
// SHARED FIXTURE BUILDERS
// ============================================================

/**
 * Returns the canonical HIGH RISK input payload.
 * Scenario: Social engineering drain-out at 2 AM from Dubai via VPN
 * on a rooted, unregistered device with a swapped SIM.
 */
function buildHighRiskInput() {
  return {
    environmental: {
      ipRegion:              'Dubai, AE',
      lastLoginRegion:       'Ludhiana, PB, IN',
      timeSinceLastLoginMs:  10 * 60 * 1000,    // 10 min — impossible travel
      transactionHourIST:   2,                  // 2:00 AM IST — Night Owl
      networkType:           'VPN',
    },
    possession: {
      isRegisteredDevice:   false,   // unbound device
      isRooted:             true,    // root detected
      isSIMChanged:         true,    // SIM swap
      osVersion:            'Android 9',
      isOSUpToDate:         false,
    },
    behavioral: {
      otpEntryMs:       1800,        // 1.8s — below 2.5s distress threshold
      keystrokeAvgMs:   40,          // bot-level speed (<80ms)
      isPasteDetected:  true,
    },
    structural: {
      last20Amounts:   [5000,10000,5000,50000,10000,5000,10000,5000,
                        20000,10000,5000,10000,50000,10000,5000,10000,
                        5000,20000,10000,50000],   // 100% round numbers
      currentAmount:   50000,
      ninetyDayMedian: 1492,         // genuine customer baseline
    },
    velocity: {
      recentTransactionTimestamps: [
        Date.now() - 60000,    // 1 min ago
        Date.now() - 120000,   // 2 min ago
        Date.now() - 180000,   // 3 min ago
      ],
      currentAmount:  50000,
      burstWindowMs:  300000,
    },
  };
}

/**
 * Returns the MEDIUM RISK input payload.
 * Scenario: Unregistered (new) device at 1 AM on Public WiFi.
 * No behavioral or velocity flags — single-cluster possession+environmental.
 *
 * Expected weighted total:
 *   behavioral   (0.30) × 0   =  0.0
 *   possession   (0.25) × 50  = 12.5   ← unregistered device (+50 raw)
 *   environmental(0.20) × 40  =  8.0   ← Night Owl (+25) + Public WiFi (+15)
 *   structural   (0.15) × 0   =  0.0   ← all organic non-round amounts
 *   velocity     (0.10) × 0   =  0.0
 *                                ──────
 *   finalScore = 20.5 → add SIM changed (+25 × 0.25 = 6.25) → 26.75 …
 *   Need more: add NEW region mismatch (plausible travel, +25 env raw) →
 *   environmental raw = 25(travel) + 25(night) + 15(wifi) = 65, capped at 65
 *   environmental contribution = 65 × 0.20 = 13.0
 *   possession raw = 50(unreg) + 25(SIM) = 75
 *   possession contribution = 75 × 0.25 = 18.75
 *   finalScore ≈ 0 + 18.75 + 13.0 + 0 + 0 = 31.75 … still borderline
 *
 *   Add rooted device: possession raw = 50+25+30 = 100 → 100×0.25 = 25
 *   finalScore ≈ 25 + 13 = 38 → MEDIUM ✅
 */
function buildMediumRiskInput() {
  return {
    environmental: {
      ipRegion:              'Amritsar, PB, IN',   // different city (plausible travel)
      lastLoginRegion:       'Chandigarh, PB, IN',
      timeSinceLastLoginMs:  5 * 60 * 60 * 1000,   // 5 hours — plausible travel
      transactionHourIST:   1,                     // 1:00 AM IST — Night Owl (+25)
      networkType:           'PUBLIC_WIFI',         // +15
    },
    possession: {
      isRegisteredDevice:   false,   // unregistered device → +50 raw
      isRooted:             false,
      isSIMChanged:         true,    // SIM changed → +25 raw; total = 75 → 75×0.25 = 18.75
      osVersion:            'Android 14',
      isOSUpToDate:         true,
    },
    behavioral: {
      otpEntryMs:       5500,        // 5.5s — normal human speed — no distress flag
      keystrokeAvgMs:   155,         // normal typing — no bot flag
      isPasteDetected:  true,        // clipboard paste → +20 raw → 20×0.30 = 6.0
      // Total: 18.75 (possession) + 13.0 (environmental) + 6.0 (behavioral) = 37.75 → MEDIUM ✅
    },
    structural: {
      // Zero round numbers (all organic) — structural score = 0
      last20Amounts:   [1493,881,2341,569,4323,1103,783,2253,901,1651,
                        3403,453,2783,1233,893,3153,673,1983,2103,763],
      currentAmount:   1803,
      ninetyDayMedian: 1603,
    },
    velocity: {
      recentTransactionTimestamps: [Date.now() - 10 * 60 * 60 * 1000], // 10h ago
      currentAmount:  1803,
      burstWindowMs:  300000,
    },
  };
}

/**
 * Returns the LOW RISK input payload.
 * Scenario: Routine daytime transfer from home WiFi on registered device.
 */
function buildLowRiskInput() {
  return {
    environmental: {
      ipRegion:              'Ludhiana, PB, IN',
      lastLoginRegion:       'Ludhiana, PB, IN',
      timeSinceLastLoginMs:  8 * 60 * 60 * 1000,   // 8 hours
      transactionHourIST:   14,                    // 2:00 PM IST
      networkType:           'HOME_WIFI',
    },
    possession: {
      isRegisteredDevice:   true,
      isRooted:             false,
      isSIMChanged:         false,
      osVersion:            'Android 14',
      isOSUpToDate:         true,
    },
    behavioral: {
      otpEntryMs:       4200,        // 4.2s — natural human
      keystrokeAvgMs:   180,         // comfortable typing
      isPasteDetected:  false,
    },
    structural: {
      // Only 2 of 20 amounts are round (10%) — below the 15% organic baseline
      last20Amounts:   [1492,879,2341,567,4321,1103,781,2253,901,1651,
                        3401,451,2783,1233,891,3153,673,1983,2103,763],
      currentAmount:   1250,
      ninetyDayMedian: 1500,
    },
    velocity: {
      recentTransactionTimestamps: [Date.now() - 24 * 60 * 60 * 1000],  // 1 day ago
      currentAmount:  1250,
      burstWindowMs:  300000,
    },
  };
}

// ============================================================
// TC-01: HIGH RISK — Social Engineering Drain-Out
// ============================================================

function runTC01() {
  testHeader('TC-01 — HIGH RISK: Social Engineering Drain-Out');

  const input  = buildHighRiskInput();
  const result = calculateRiskScore(input);
  const log    = logFromRiskResult(result, {
    user_id:     'PSB_USER_VICTIM_001',
    device_id:   'DEVICE_UNKNOWN_DUBAI_9X7',
    user_action: `TRANSFER Rs.50,000 → ACC_MULE_4471`,
  });

  console.log(`\n  Score          : ${result.finalScore}`);
  console.log(`  Classification : ${result.classification}`);
  console.log(`  Decision       : ${result.action}`);
  console.log(`  Flags (${result.triggeredFlags.length}):`);
  result.triggeredFlags.forEach(f => console.log(`    • ${f}`));
  console.log(`  Audit Log ID   : ${log.log_id}`);
  console.log(`  Hash (first16) : ${log.current_hash.slice(0, 16)}...`);
  console.log();

  assert('Score is HIGH band (≥76)',           result.finalScore >= 76,
         `score=${result.finalScore}`);
  assert('Classification is HIGH',             result.classification === 'HIGH');
  assert('Decision is BLOCK_REVIEW',           result.action === 'BLOCK_REVIEW');
  assert('OTP_DISTRESS_SIGNAL flag present',   result.triggeredFlags.some(f => f.startsWith('OTP_DISTRESS')));
  assert('SIM_SWAP_DETECTED flag present',     result.triggeredFlags.some(f => f.startsWith('SIM_SWAP')));
  assert('NIGHT_OWL flag present',             result.triggeredFlags.some(f => f.startsWith('NIGHT_OWL')));
  assert('IMPOSSIBLE_TRAVEL flag present',     result.triggeredFlags.some(f => f.startsWith('IMPOSSIBLE_TRAVEL')));
  assert('VELOCITY_BURST flag present',        result.triggeredFlags.some(f => f.startsWith('VELOCITY_BURST')));
  assert('Audit log risk_score matches',       log.risk_score === result.finalScore);
  assert('Audit log decision matches',         log.decision === result.action);
  assert('Audit log anomalies match flags',    log.detected_anomalies.length === result.triggeredFlags.length);
  assert('Audit entry is frozen',              Object.isFrozen(log));
  assert('Hash chain link is 64 hex chars',    /^[a-f0-9]{64}$/.test(log.current_hash));

  _results.push({ tc: 'TC-01', score: result.finalScore, decision: result.action, logId: log.log_id });
  console.log('  Audit Log Created ✅');
}

// ============================================================
// TC-02: MEDIUM RISK — Single Cluster (Night + Public WiFi)
// ============================================================

function runTC02() {
  testHeader('TC-02 — MEDIUM RISK: Night Owl + Public WiFi');

  const input  = buildMediumRiskInput();
  const result = calculateRiskScore(input);
  const log    = logFromRiskResult(result, {
    user_id:     'PSB_USER_RETAIL_042',
    device_id:   'DEVICE_SAMSUNG_A54_REG',
    user_action: `TRANSFER Rs.1,800 → ACC_FRIEND_7723`,
  });

  console.log(`\n  Score          : ${result.finalScore}`);
  console.log(`  Classification : ${result.classification}`);
  console.log(`  Decision       : ${result.action}`);
  console.log(`  Flags (${result.triggeredFlags.length}):`);
  result.triggeredFlags.forEach(f => console.log(`    • ${f}`));
  console.log(`  Audit Log ID   : ${log.log_id}`);
  console.log(`  Hash (first16) : ${log.current_hash.slice(0, 16)}...`);
  console.log();

  assert('Score is MEDIUM band (36–75)',        result.finalScore >= 36 && result.finalScore <= 75,
         `score=${result.finalScore}`);
  assert('Classification is MEDIUM',            result.classification === 'MEDIUM');
  assert('Decision is CHALLENGE',               result.action === 'CHALLENGE');
  assert('NIGHT_OWL flag present',              result.triggeredFlags.some(f => f.startsWith('NIGHT_OWL')));
  assert('RISKY_NETWORK flag present',          result.triggeredFlags.some(f => f.startsWith('RISKY_NETWORK')));
  assert('UNREGISTERED_DEVICE flag present',    result.triggeredFlags.some(f => f.startsWith('UNREGISTERED_DEVICE')));
  assert('SIM_SWAP_DETECTED flag present',      result.triggeredFlags.some(f => f.startsWith('SIM_SWAP')));
  assert('CLIPBOARD_PASTE flag present',        result.triggeredFlags.some(f => f.startsWith('CLIPBOARD_PASTE')));
  assert('No OTP_DISTRESS (normal entry time)', !result.triggeredFlags.some(f => f.startsWith('OTP_DISTRESS')));
  assert('Audit log decision = CHALLENGE',      log.decision === 'CHALLENGE');
  assert('Audit log anomalies ≥ 3',             log.detected_anomalies.length >= 3);
  assert('Audit entry is frozen',               Object.isFrozen(log));

  _results.push({ tc: 'TC-02', score: result.finalScore, decision: result.action, logId: log.log_id });
  console.log('  Audit Log Created ✅');
}

// ============================================================
// TC-03: LOW RISK — Routine PSB Customer
// ============================================================

function runTC03() {
  testHeader('TC-03 — LOW RISK: Routine Daytime Transfer');

  const input  = buildLowRiskInput();
  const result = calculateRiskScore(input);
  const log    = logFromRiskResult(result, {
    user_id:     'PSB_USER_LOYAL_007',
    device_id:   'DEVICE_PIXEL_6A_REG',
    user_action: `TRANSFER Rs.1,250 → ACC_UTILITY_9901`,
  });

  console.log(`\n  Score          : ${result.finalScore}`);
  console.log(`  Classification : ${result.classification}`);
  console.log(`  Decision       : ${result.action}`);
  console.log(`  Flags          : ${result.triggeredFlags.length === 0 ? 'None' : result.triggeredFlags.join(', ')}`);
  console.log(`  Audit Log ID   : ${log.log_id}`);
  console.log(`  Hash (first16) : ${log.current_hash.slice(0, 16)}...`);
  console.log();

  assert('Score is LOW band (0–35)',    result.finalScore <= 35,
         `score=${result.finalScore}`);
  assert('Classification is LOW',       result.classification === 'LOW');
  assert('Decision is APPROVE',         result.action === 'APPROVE');
  assert('No risk flags triggered',     result.triggeredFlags.length === 0);
  assert('Audit log decision = APPROVE', log.decision === 'APPROVE');
  assert('Audit log anomalies = empty', log.detected_anomalies.length === 0);
  assert('Audit entry is frozen',       Object.isFrozen(log));

  _results.push({ tc: 'TC-03', score: result.finalScore, decision: result.action, logId: log.log_id });
  console.log('  Audit Log Created ✅');
}

// ============================================================
// TC-04: HASH CHAIN INTEGRITY
// ============================================================

function runTC04() {
  testHeader('TC-04 — CHAIN INTEGRITY: Tamper-Evident Verification');

  // A) Verify chain is intact after TC-01, TC-02, TC-03
  const intactResult = verifyChain();
  console.log(`\n  [4a] Chain verification (intact): ${intactResult.message}`);
  assert('Chain is valid after 3 log entries', intactResult.valid);
  assert('Total entries = 3',                  intactResult.totalEntries === 3);

  // B) Simulate tamper attempt — freeze prevents mutation, but we verify
  //    that attempting to write to a frozen entry throws a TypeError
  const logs = getAuditLogs();
  let tamperCaught = false;
  try {
    // This MUST throw in strict mode because entry is Object.frozen()
    logs[0].risk_score = 0;
  } catch (e) {
    tamperCaught = (e instanceof TypeError);
  }
  console.log(`\n  [4b] Tamper mutation attempt on frozen entry:`);
  assert('TypeError thrown when mutating frozen log entry', tamperCaught);

  // C) Verify log counts by decision
  const blocked    = getLogsByDecision('BLOCK_REVIEW');
  const challenged = getLogsByDecision('CHALLENGE');
  const approved   = getLogsByDecision('APPROVE');

  console.log(`\n  [4c] Decision distribution:`);
  console.log(`    BLOCK_REVIEW: ${blocked.length}`);
  console.log(`    CHALLENGE   : ${challenged.length}`);
  console.log(`    APPROVE     : ${approved.length}`);

  assert('1 BLOCK_REVIEW entry',  blocked.length === 1);
  assert('1 CHALLENGE entry',     challenged.length === 1);
  assert('1 APPROVE entry',       approved.length === 1);

  // D) Verify hash linkage manually between entries 0 and 1
  const e0 = logs[0];
  const e1 = logs[1];
  console.log(`\n  [4d] Manual hash linkage check (entry[0] → entry[1]):`);
  console.log(`    entry[0].current_hash  = ${e0.current_hash.slice(0,20)}...`);
  console.log(`    entry[1].previous_hash = ${e1.previous_hash.slice(0,20)}...`);
  assert('entry[1].previous_hash = entry[0].current_hash',
         e1.previous_hash === e0.current_hash);

  // E) Full chain re-verify
  const finalCheck = verifyChain();
  console.log(`\n  [4e] Final chain state: ${finalCheck.message}`);
  assert('Final chain verification passes', finalCheck.valid);

  _results.push({ tc: 'TC-04', score: 'N/A', decision: 'CHAIN_VERIFIED', logId: 'N/A' });
}

// ============================================================
// MAIN RUNNER
// ============================================================

function runAllTests() {
  _clearStore_TEST_ONLY();   // Fresh store for this run

  section('PSB SURAKSHA MANTHAN — PHASE 3 SECURITY TEST SUITE');
  console.log('  Integrates: calculateRiskScore (Vishwas) + logFromRiskResult (Aayat)');
  console.log(`  Run time  : ${new Date().toISOString()}`);

  runTC01();
  runTC02();
  runTC03();
  runTC04();

  // ── Summary ───────────────────────────────────────────────
  section('TEST SUITE SUMMARY');

  console.log('\n  Per-Case Results:');
  for (const r of _results) {
    const status = r.decision.includes('VERIFIED') || r.decision === 'BLOCK_REVIEW' ||
                   r.decision === 'CHALLENGE'       || r.decision === 'APPROVE'
                   ? '✅' : '⚠️';
    console.log(`  ${status}  ${r.tc} | Score: ${r.score} | Decision: ${r.decision}`);
  }

  console.log(`\n  Total Audit Log Entries : ${getLogCount()}`);

  const chainStatus = verifyChain();
  console.log(`  Hash Chain Integrity    : ${chainStatus.valid ? '✅ INTACT' : '❌ BROKEN'}`);
  console.log(`  Chain Message           : ${chainStatus.message}`);

  console.log(`\n  Assertions Passed : ${_passed}`);
  console.log(`  Assertions Failed : ${_failed}`);
  console.log(`  Pass Rate         : ${(((_passed)/(_passed+_failed))*100).toFixed(1)}%`);

  console.log('\n' + '═'.repeat(68));
  if (_failed === 0) {
    console.log('  ✅ ALL TESTS PASSED — Phase 3 Security Layer Verified');
  } else {
    console.log(`  ⚠️  ${_failed} TEST(S) FAILED — Review output above`);
  }
  console.log('═'.repeat(68) + '\n');

  // ── Full Audit Log Dump ───────────────────────────────────
  console.log('\n  📋 IMMUTABLE AUDIT LOG (Full Chain):');
  console.log(JSON.stringify(getAuditLogs(), null, 2));

  // Exit with non-zero code if any assertions failed (useful for CI/Docker)
  process.exitCode = _failed > 0 ? 1 : 0;
}

// ── Execute ───────────────────────────────────────────────────
runAllTests();