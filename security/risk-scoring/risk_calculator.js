/**
 * @file risk_calculator.js
 * @description Intent-Aware Risk Scoring Engine — Punjab & Sind Bank (PSB)
 * @architect Vishwas (Security Architect)
 * @phase Phase 2 — Core Implementation (April 17–18)
 * @compliance RBI Master Direction on Digital Payment Security Controls (2025/26),
 *             Circular RBI/2025-26/219; NIST SP 800-63B (AAL3); FATF Guidelines.
 * @license Zero Third-Party Trust — No external SDKs or libraries used.
 */

"use strict";

// ============================================================
// SECTION 1: CONSTANTS & WEIGHT DEFINITIONS
// ============================================================

/**
 * Signal weights derived from the Intent-Aware Risk Matrix (Phase 1).
 * Total must always equal 1.0 (100%).
 *
 * Alignment:
 *  - Behavioral (30%): Hardest for attackers to simulate (NIST SP 800-63B priority).
 *  - Possession  (25%): Device Binding — mandated by RBI 2026.
 *  - Environmental(20%): Contextual Geofencing — mandated by RBI 2026.
 *  - Structural   (15%): Mule/AML detection via Round Number analysis (FATF).
 *  - Velocity     (10%): Bot/drain-out prevention (RBI Velocity Ceiling Rules).
 */
const SIGNAL_WEIGHTS = Object.freeze({
  behavioral:   0.30,   // OTP distress, keystroke dynamics
  possession:   0.25,   // Device ID, OS reputation, SIM binding
  environmental:0.20,   // IP geolocation, time-of-day (IST), network type
  structural:   0.15,   // Round-number frequency, amount deviation
  velocity:     0.10,   // Transaction burst within time window
});

/**
 * Risk Score classification bands and automated system actions.
 * Source: PSB Intent-Aware Risk Matrix (Phase 1, Section 2.3).
 */
const RISK_BANDS = Object.freeze({
  LOW:    { min: 0,  max: 35,  label: "LOW",    action: "APPROVE"      },
  MEDIUM: { min: 36, max: 75,  label: "MEDIUM",  action: "CHALLENGE"    },
  HIGH:   { min: 76, max: 100, label: "HIGH",    action: "BLOCK_REVIEW" },
});

/**
 * Sub-signal thresholds validated in Phase 1 research.
 */
const THRESHOLDS = Object.freeze({
  // 1.1 Round Number Fraud (Benford's Law baseline + RBI 2026 RBA guidance)
  ROUND_NUMBER_BASELINE_PCT:    0.15,  // <15% is normal organic spending
  ROUND_NUMBER_HIGH_RISK_PCT:   0.35,  // >35% in last 20 txns → structural flag
  ROUND_NUMBER_AMOUNT_MULTIPLIER: 3.0, // Single round txn > 3× 90-day median → flag

  // 1.2 Night Owl Anomaly (Circadian Low — Federal Reserve CFI 2022 + RBI 2025-26/219)
  NIGHT_OWL_START_HOUR: 23,   // 11:01 PM IST
  NIGHT_OWL_END_HOUR:   6,    //  5:59 AM IST
  NIGHT_OWL_PENALTY:    25,   // +25 risk points applied to environmental sub-score

  // 1.3 OTP Distress Signal (HCI latency + NIST SP 800-63B Dynamic Factors)
  OTP_DISTRESS_MS:      2500, // <2.5s → bot/coercion distress signal
  OTP_HIJACK_MS:        60000,// >60s  → session relay/phishing risk

  // 1.5 Velocity Burst (RBI Velocity Ceiling Rules)
  VELOCITY_TEST_COUNT:  3,    // ≥3 small "test" transactions before large transfer
  VELOCITY_BURST_WINDOW_MS: 300000, // 5-minute burst window
});


// ============================================================
// SECTION 2: INDIVIDUAL SIGNAL SCORERS
// Each scorer returns a raw sub-score in the range [0, 100].
// ============================================================

/**
 * @typedef {Object} EnvironmentalSignal
 * @property {string}  ipRegion          - Derived geolocation region (e.g., "Ludhiana, PB, IN")
 * @property {string}  lastLoginRegion   - Region from the user's previous session
 * @property {number}  timeSinceLastLoginMs - Milliseconds since last login
 * @property {number}  transactionHourIST  - Hour (0–23) in Indian Standard Time
 * @property {string}  networkType       - "HOME_WIFI" | "MOBILE_DATA" | "PUBLIC_WIFI" | "VPN"
 */

/**
 * Scores the Environmental signal (Where & When).
 * Detects Impossible Travel and Night Owl anomalies.
 * Compliance: RBI 2026 Contextual Geofencing requirement.
 *
 * @param {EnvironmentalSignal} signal
 * @returns {number} Sub-score [0, 100]
 */
function scoreEnvironmental(signal) {
  let score = 0;

  // --- Impossible Travel Detection ---
  // If regions differ AND elapsed time is physically impossible (< 3 hours), max-flag.
  if (
    signal.ipRegion !== signal.lastLoginRegion &&
    signal.timeSinceLastLoginMs < 3 * 60 * 60 * 1000
  ) {
    score += 60; // Severe: impossible travel in < 3 hours
  } else if (signal.ipRegion !== signal.lastLoginRegion) {
    score += 25; // Moderate: new region but travel timing is plausible
  }

  // --- Night Owl Penalty (Circadian Low Window: 11:01 PM – 05:59 AM IST) ---
  const h = signal.transactionHourIST;
  const isNightOwl = h >= THRESHOLDS.NIGHT_OWL_START_HOUR || h < THRESHOLDS.NIGHT_OWL_END_HOUR;
  if (isNightOwl) {
    score += THRESHOLDS.NIGHT_OWL_PENALTY; // +25 pts per Phase 1 specification
  }

  // --- Network Type Risk ---
  const networkRisk = {
    HOME_WIFI:    0,
    MOBILE_DATA:  5,
    PUBLIC_WIFI:  15,
    VPN:          20,
  };
  score += networkRisk[signal.networkType] ?? 10; // Default 10 for unknown types

  return Math.min(score, 100);
}

// ------------------------------------------------------------

/**
 * @typedef {Object} PossessionSignal
 * @property {boolean} isRegisteredDevice  - Device ID matches RBI-bound device on record
 * @property {boolean} isRooted            - Device has root/jailbreak detected
 * @property {boolean} isSIMChanged        - SIM card changed since last registration
 * @property {string}  osVersion           - e.g., "Android 14", "iOS 17.4"
 * @property {boolean} isOSUpToDate        - OS is on a supported, patched version
 */

/**
 * Scores the Possession signal (Device Binding).
 * Detects SIM swapping, rooted devices, and unregistered device logins.
 * Compliance: RBI 2026 Device Binding Mandate.
 *
 * @param {PossessionSignal} signal
 * @returns {number} Sub-score [0, 100]
 */
function scorePossession(signal) {
  let score = 0;

  // Unregistered device is the primary trigger for AFA (Additional Factor of Auth)
  if (!signal.isRegisteredDevice) {
    score += 50; // Critical — triggers 24-hour cooling period for high-value transfers
  }

  // Rooted/jailbroken devices bypass OS security controls
  if (signal.isRooted) {
    score += 30;
  }

  // SIM swap is a primary vector for OTP interception in India
  if (signal.isSIMChanged) {
    score += 25;
  }

  // Outdated OS has unpatched vulnerabilities
  if (!signal.isOSUpToDate) {
    score += 10;
  }

  return Math.min(score, 100);
}

// ------------------------------------------------------------

/**
 * @typedef {Object} BehavioralSignal
 * @property {number} otpEntryMs       - Milliseconds from OTP render to user submission
 * @property {number} keystrokeAvgMs   - Average inter-key delay in milliseconds
 * @property {boolean} isPasteDetected - True if clipboard paste was used for OTP entry
 */

/**
 * Scores the Behavioral signal (Intent Detector).
 * Detects coerced/automated OTP entry and non-human keystroke patterns.
 * Compliance: NIST SP 800-63B Dynamic Factors; RBI Human-in-the-loop Validation.
 * Source: International Journal of Information Security (2021).
 *
 * @param {BehavioralSignal} signal
 * @returns {number} Sub-score [0, 100]
 */
function scoreBehavioral(signal) {
  let score = 0;

  // --- OTP Distress Signal ---
  // HCI baseline: minimum ~330ms/digit × 6 digits = ~2000ms for human entry.
  // Threshold set at 2500ms to include variability.
  if (signal.otpEntryMs < THRESHOLDS.OTP_DISTRESS_MS) {
    score += 60; // Sub-human speed → bot or coerced entry (social engineering scam)
  }

  // --- Session Hijack / Relay Attack Signal ---
  // >60s gap suggests OTP was relayed to an attacker who is entering it remotely.
  if (signal.otpEntryMs > THRESHOLDS.OTP_HIJACK_MS) {
    score += 40; // Probable relay attack or phishing hold
  }

  // --- Clipboard Paste Detection ---
  // Coercion scripts often auto-paste OTPs to reduce entry time.
  if (signal.isPasteDetected) {
    score += 20;
  }

  // --- Keystroke Dynamics ---
  // Below 80ms avg inter-key delay is non-human (bot threshold).
  if (signal.keystrokeAvgMs > 0 && signal.keystrokeAvgMs < 80) {
    score += 25;
  }

  return Math.min(score, 100);
}

// ------------------------------------------------------------

/**
 * @typedef {Object} StructuralSignal
 * @property {number[]} last20Amounts      - Array of the user's last 20 transaction amounts (INR)
 * @property {number}   currentAmount      - The current transaction amount (INR)
 * @property {number}   ninetyDayMedian    - User's 90-day transaction amount median (INR)
 */

/**
 * Checks if an amount qualifies as a "round number" (ends in .00, divisible by 10).
 * @param {number} amount
 * @returns {boolean}
 */
function _isRoundNumber(amount) {
  return Number.isInteger(amount) && amount % 10 === 0;
}

/**
 * Scores the Structural signal (Mule Hunter).
 * Detects round-number frequency anomalies consistent with money laundering.
 * Compliance: FATF Layering Red Flags; RBI 2026 Transaction Hygiene / RBA.
 * Source: Nigrini, M. J. (2012). Benford's Law.
 *
 * @param {StructuralSignal} signal
 * @returns {number} Sub-score [0, 100]
 */
function scoreStructural(signal) {
  let score = 0;

  // --- Round Number Frequency Analysis ---
  const roundCount = signal.last20Amounts.filter(_isRoundNumber).length;
  const roundPct = roundCount / signal.last20Amounts.length;

  if (roundPct > THRESHOLDS.ROUND_NUMBER_HIGH_RISK_PCT) {
    // >35% of last 20 transactions are round → strong mule/layering indicator
    score += 50;
  } else if (roundPct > THRESHOLDS.ROUND_NUMBER_BASELINE_PCT) {
    // Between 15–35% → elevated but not conclusive
    score += 20;
  }

  // --- Single Large Round Amount Spike ---
  // A single round transaction >3× the 90-day median is a classic fraud pull.
  if (
    _isRoundNumber(signal.currentAmount) &&
    signal.currentAmount > signal.ninetyDayMedian * THRESHOLDS.ROUND_NUMBER_AMOUNT_MULTIPLIER
  ) {
    score += 40;
  }

  return Math.min(score, 100);
}

// ------------------------------------------------------------

/**
 * @typedef {Object} VelocitySignal
 * @property {number[]} recentTransactionTimestamps - Unix ms timestamps of last N transactions
 * @property {number}   currentAmount               - Current transaction amount (INR)
 * @property {number}   burstWindowMs               - Lookback window in ms (default 300,000 = 5 min)
 */

/**
 * Scores the Velocity signal (Burst Controller).
 * Detects rapid drain-out sequences: "test" micro-payments followed by a large transfer.
 * Compliance: RBI Velocity Ceiling Rules.
 *
 * @param {VelocitySignal} signal
 * @returns {number} Sub-score [0, 100]
 */
function scoreVelocity(signal) {
  let score = 0;
  const now = Date.now();
  const windowMs = signal.burstWindowMs || THRESHOLDS.VELOCITY_BURST_WINDOW_MS;

  // Filter transactions within the burst window
  const burstTxns = signal.recentTransactionTimestamps.filter(
    (ts) => now - ts <= windowMs
  );

  // ≥3 transactions in a 5-minute window → drain-out pattern
  if (burstTxns.length >= THRESHOLDS.VELOCITY_TEST_COUNT) {
    score += 50;
  } else if (burstTxns.length === 2) {
    score += 25; // Two rapid transactions — elevated but not conclusive
  }

  // High-value transaction immediately after a burst is the classic drain-out finale
  if (burstTxns.length >= THRESHOLDS.VELOCITY_TEST_COUNT && signal.currentAmount >= 10000) {
    score += 30; // Final large transfer after test payments — hard block territory
  }

  return Math.min(score, 100);
}


// ============================================================
// SECTION 3: MASTER RISK SCORE CALCULATOR
// ============================================================

/**
 * @typedef {Object} RiskInput
 * @property {EnvironmentalSignal} environmental
 * @property {PossessionSignal}    possession
 * @property {BehavioralSignal}    behavioral
 * @property {StructuralSignal}    structural
 * @property {VelocitySignal}      velocity
 */

/**
 * @typedef {Object} RiskOutput
 * @property {number}   finalScore         - Weighted composite score [0, 100]
 * @property {string}   classification     - "LOW" | "MEDIUM" | "HIGH"
 * @property {string}   action             - "APPROVE" | "CHALLENGE" | "BLOCK_REVIEW"
 * @property {Object}   breakdown          - Per-signal raw scores and weighted contributions
 * @property {string[]} triggeredFlags     - Human-readable list of active risk flags
 * @property {string}   timestamp          - ISO 8601 timestamp of evaluation
 * @property {string}   complianceNote     - Regulatory alignment statement
 */

/**
 * Calculates the Intent-Aware Risk Score for a transaction.
 *
 * Formula:
 *   Risk Score = (Behavioral × 0.30) + (Possession × 0.25) +
 *                (Environmental × 0.20) + (Structural × 0.15) + (Velocity × 0.10)
 *
 * @param {RiskInput} input - All five signal payloads
 * @returns {RiskOutput}    - Full risk assessment result
 */
function calculateRiskScore(input) {
  // --- 1. Score each signal independently ---
  const rawScores = {
    behavioral:    scoreBehavioral(input.behavioral),
    possession:    scorePossession(input.possession),
    environmental: scoreEnvironmental(input.environmental),
    structural:    scoreStructural(input.structural),
    velocity:      scoreVelocity(input.velocity),
  };

  // --- 2. Apply weights and compute final composite score ---
  let finalScore = 0;
  const weightedContributions = {};

  for (const [signal, weight] of Object.entries(SIGNAL_WEIGHTS)) {
    const contribution = rawScores[signal] * weight;
    weightedContributions[signal] = {
      rawScore:     rawScores[signal],
      weight:       weight,
      contribution: parseFloat(contribution.toFixed(2)),
    };
    finalScore += contribution;
  }

  finalScore = Math.round(Math.min(Math.max(finalScore, 0), 100));

  // --- 3. Classify into risk band ---
  let band = RISK_BANDS.LOW;
  if (finalScore >= RISK_BANDS.HIGH.min) band = RISK_BANDS.HIGH;
  else if (finalScore >= RISK_BANDS.MEDIUM.min) band = RISK_BANDS.MEDIUM;

  // --- 4. Collect human-readable triggered flags ---
  const triggeredFlags = _collectTriggeredFlags(input, rawScores);

  // --- 5. Build and return the full output object ---
  return {
    finalScore,
    classification: band.label,
    action:         band.action,
    breakdown:      weightedContributions,
    triggeredFlags,
    timestamp:      new Date().toISOString(),
    complianceNote: (
      "Evaluated per RBI Master Direction RBI/2025-26/219, " +
      "NIST SP 800-63B (AAL3), and FATF Layering Detection Guidelines."
    ),
  };
}

/**
 * Internal helper — derives human-readable flag descriptions from raw signal inputs.
 * @param {RiskInput} input
 * @param {Object}    rawScores
 * @returns {string[]}
 */
function _collectTriggeredFlags(input, rawScores) {
  const flags = [];

  // Environmental flags
  if (input.environmental.ipRegion !== input.environmental.lastLoginRegion) {
    const travelHours = (input.environmental.timeSinceLastLoginMs / 3600000).toFixed(1);
    flags.push(
      `IMPOSSIBLE_TRAVEL: Region changed from "${input.environmental.lastLoginRegion}" ` +
      `to "${input.environmental.ipRegion}" in ${travelHours}h.`
    );
  }
  const h = input.environmental.transactionHourIST;
  if (h >= THRESHOLDS.NIGHT_OWL_START_HOUR || h < THRESHOLDS.NIGHT_OWL_END_HOUR) {
    flags.push(`NIGHT_OWL: Transaction at ${h}:00 IST falls within 23:01–05:59 high-risk window.`);
  }
  if (["PUBLIC_WIFI", "VPN"].includes(input.environmental.networkType)) {
    flags.push(`RISKY_NETWORK: Network type is "${input.environmental.networkType}".`);
  }

  // Possession flags
  if (!input.possession.isRegisteredDevice) {
    flags.push("UNREGISTERED_DEVICE: Transaction from a device not bound to this account.");
  }
  if (input.possession.isRooted) {
    flags.push("ROOTED_DEVICE: OS integrity compromised — root/jailbreak detected.");
  }
  if (input.possession.isSIMChanged) {
    flags.push("SIM_SWAP_DETECTED: SIM card has changed since last device registration.");
  }

  // Behavioral flags
  if (input.behavioral.otpEntryMs < THRESHOLDS.OTP_DISTRESS_MS) {
    flags.push(
      `OTP_DISTRESS_SIGNAL: OTP entered in ${input.behavioral.otpEntryMs}ms ` +
      `(threshold: >${THRESHOLDS.OTP_DISTRESS_MS}ms). Possible coercion or bot.`
    );
  }
  if (input.behavioral.otpEntryMs > THRESHOLDS.OTP_HIJACK_MS) {
    flags.push(
      `SESSION_RELAY_RISK: OTP entry delayed by ${(input.behavioral.otpEntryMs/1000).toFixed(0)}s ` +
      `— possible phishing relay attack.`
    );
  }
  if (input.behavioral.isPasteDetected) {
    flags.push("CLIPBOARD_PASTE: OTP was pasted rather than manually typed.");
  }

  // Structural flags
  const roundCount = input.structural.last20Amounts.filter(_isRoundNumber).length;
  const roundPct   = (roundCount / input.structural.last20Amounts.length * 100).toFixed(0);
  if (roundPct > THRESHOLDS.ROUND_NUMBER_HIGH_RISK_PCT * 100) {
    flags.push(
      `ROUND_NUMBER_ANOMALY: ${roundPct}% of last 20 transactions are round numbers ` +
      `(threshold: <${THRESHOLDS.ROUND_NUMBER_HIGH_RISK_PCT * 100}%). Possible mule account.`
    );
  }
  if (
    _isRoundNumber(input.structural.currentAmount) &&
    input.structural.currentAmount > input.structural.ninetyDayMedian * THRESHOLDS.ROUND_NUMBER_AMOUNT_MULTIPLIER
  ) {
    flags.push(
      `LARGE_ROUND_SPIKE: ₹${input.structural.currentAmount.toLocaleString("en-IN")} is ` +
      `a round number >3× the 90-day median of ₹${input.structural.ninetyDayMedian.toLocaleString("en-IN")}.`
    );
  }

  // Velocity flags
  const now = Date.now();
  const burstCount = input.velocity.recentTransactionTimestamps.filter(
    (ts) => now - ts <= (input.velocity.burstWindowMs || THRESHOLDS.VELOCITY_BURST_WINDOW_MS)
  ).length;
  if (burstCount >= THRESHOLDS.VELOCITY_TEST_COUNT) {
    flags.push(
      `VELOCITY_BURST: ${burstCount} transactions detected within 5-minute window. ` +
      `Drain-out pattern suspected.`
    );
  }

  return flags;
}


// ============================================================
// SECTION 4: EXPORT & SELF-TEST
// ============================================================

// CommonJS export (Node.js compatible — no third-party module system required)
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    calculateRiskScore,
    scoreEnvironmental,
    scorePossession,
    scoreBehavioral,
    scoreStructural,
    scoreVelocity,
    SIGNAL_WEIGHTS,
    RISK_BANDS,
    THRESHOLDS,
  };
}

// ---- Built-in Self-Test (run with: node risk_calculator.js) ----
if (typeof require !== "undefined" && require.main === module) {
  console.log("=== PSB Risk Scoring Engine — Self-Test ===\n");

  // --- Test Case 1: HIGH RISK — Classic Social Engineering Drain-Out ---
  const highRiskInput = {
    environmental: {
      ipRegion:           "Dubai, AE",
      lastLoginRegion:    "Ludhiana, PB, IN",
      timeSinceLastLoginMs: 10 * 60 * 1000, // 10 minutes — impossible travel
      transactionHourIST: 2,               // 2:00 AM IST — Night Owl
      networkType:        "VPN",
    },
    possession: {
      isRegisteredDevice: false,           // New, unbound device
      isRooted:           true,            // Rooted device
      isSIMChanged:       true,            // SIM swap detected
      osVersion:          "Android 9",
      isOSUpToDate:       false,
    },
    behavioral: {
      otpEntryMs:      1800,               // 1.8s — below 2.5s distress threshold
      keystrokeAvgMs:  40,                 // Bot-level keystroke speed
      isPasteDetected: true,
    },
    structural: {
      last20Amounts:   [5000, 10000, 5000, 50000, 10000, 5000, 10000, 5000,
                        20000, 10000, 5000, 10000, 50000, 10000, 5000, 10000,
                        5000, 20000, 10000, 50000], // All round numbers
      currentAmount:   50000,
      ninetyDayMedian: 1492,                // Genuine customer baseline
    },
    velocity: {
      recentTransactionTimestamps: [
        Date.now() - 60000,   // 1 min ago
        Date.now() - 120000,  // 2 min ago
        Date.now() - 180000,  // 3 min ago
      ],
      currentAmount: 50000,
      burstWindowMs: 300000,
    },
  };

  const result1 = calculateRiskScore(highRiskInput);
  console.log("[TEST 1] HIGH RISK — Social Engineering Drain-Out");
  console.log("Final Score     :", result1.finalScore);
  console.log("Classification  :", result1.classification);
  console.log("Action          :", result1.action);
  console.log("Triggered Flags :");
  result1.triggeredFlags.forEach((f) => console.log("  •", f));
  console.log("Breakdown       :", JSON.stringify(result1.breakdown, null, 2));
  console.log();

  // --- Test Case 2: LOW RISK — Routine PSB Customer ---
  const lowRiskInput = {
    environmental: {
      ipRegion:             "Ludhiana, PB, IN",
      lastLoginRegion:      "Ludhiana, PB, IN",
      timeSinceLastLoginMs: 8 * 60 * 60 * 1000, // 8 hours — plausible
      transactionHourIST:   14,                  // 2:00 PM IST — active hours
      networkType:          "HOME_WIFI",
    },
    possession: {
      isRegisteredDevice: true,
      isRooted:           false,
      isSIMChanged:       false,
      osVersion:          "Android 14",
      isOSUpToDate:       true,
    },
    behavioral: {
      otpEntryMs:      4200,  // 4.2s — normal human speed
      keystrokeAvgMs:  180,   // Normal human typing
      isPasteDetected: false,
    },
    structural: {
      last20Amounts:   [1492, 879, 2340, 567, 4321, 1100, 780, 2250, 900, 1650,
                        3400, 450, 2780, 1230, 890, 3150, 670, 1980, 2100, 760],
      currentAmount:   1250,
      ninetyDayMedian: 1500,
    },
    velocity: {
      recentTransactionTimestamps: [Date.now() - 24 * 60 * 60 * 1000], // 1 day ago
      currentAmount: 1250,
      burstWindowMs: 300000,
    },
  };

  const result2 = calculateRiskScore(lowRiskInput);
  console.log("[TEST 2] LOW RISK — Routine Customer Transaction");
  console.log("Final Score     :", result2.finalScore);
  console.log("Classification  :", result2.classification);
  console.log("Action          :", result2.action);
  console.log("Triggered Flags :", result2.triggeredFlags.length === 0 ? "None" : result2.triggeredFlags);
  console.log();

  console.log("Compliance Note :", result1.complianceNote);
  console.log("\n=== Self-Test Complete ===");
}