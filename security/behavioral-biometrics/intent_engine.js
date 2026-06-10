'use strict';

/**
 * UPDATED INTENT ENGINE (RBI + API ALIGNED)
 */

function isRound(num) {
  return Number.isInteger(num) && num % 10 === 0;
}

/* ================= STRUCTURAL ================= */
function detectStructural(structural) {
  const flags = [];
  let score = 0;

  const { last20Amounts, currentAmount, ninetyDayMedian } = structural;

  const roundCount = last20Amounts.filter(isRound).length;
  const ratio = roundCount / last20Amounts.length;

  if (ratio > 0.35) {
    flags.push('ROUND_FREQ_ANOMALY');
    score += 20;
  }

  if (isRound(currentAmount) && currentAmount > 3 * ninetyDayMedian) {
    flags.push('ROUND_SPIKE');
    score += 25;
  }

  return { score, flags };
}

/* ================= ENVIRONMENTAL ================= */
function detectEnvironmental(env) {
  const flags = [];
  let score = 0;

  const hour = env.transactionHourIST;

  if (hour >= 23 || hour < 6) {
    flags.push('NIGHT_OWL');
    score += 25;
  }

  if (env.ipRegion !== env.lastLoginRegion && env.timeSinceLastLoginMs < 10800000) {
    flags.push('IMPOSSIBLE_TRAVEL');
    score += 60;
  }

  const networkMap = {
    HOME_WIFI: 0,
    MOBILE_DATA: 5,
    PUBLIC_WIFI: 15,
    VPN: 20
  };

  score += networkMap[env.networkType] || 0;

  return { score, flags };
}

/* ================= BEHAVIORAL ================= */
function detectBehavioral(behavioral) {
  const flags = [];
  let score = 0;

  if (behavioral.otpEntryMs < 2500) {
    flags.push('OTP_DISTRESS');
    score += 30;
  }

  if (behavioral.otpEntryMs > 60000) {
    flags.push('OTP_RELAY');
    score += 20;
  }

  if (behavioral.isPasteDetected) {
    flags.push('PASTE_DETECTED');
    score += 10;
  }

  return { score, flags };
}

/* ================= POSSESSION ================= */
function detectPossession(possession) {
  const flags = [];
  let score = 0;

  if (!possession.isRegisteredDevice) {
    flags.push('UNREGISTERED_DEVICE');
    score += 50;
  }

  if (possession.isSIMChanged) {
    flags.push('SIM_SWAP');
    score += 25;
  }

  if (possession.isRooted) {
    flags.push('ROOTED_DEVICE');
    score += 30;
  }

  return { score, flags };
}

/* ================= VELOCITY ================= */
function detectVelocity(velocity) {
  const flags = [];
  let score = 0;

  const now = Date.now();
  const window = velocity.burstWindowMs || 300000;

  const recent = velocity.recentTransactionTimestamps.filter(
    t => now - t < window
  );

  if (recent.length >= 3) {
    flags.push('VELOCITY_BURST');
    score += 25;
  }

  return { score, flags };
}

/* ================= MAIN ENGINE ================= */

function evaluateIntent(signals) {
  const structural = detectStructural(signals.structural);
  const environmental = detectEnvironmental(signals.environmental);
  const behavioral = detectBehavioral(signals.behavioral);
  const possession = detectPossession(signals.possession);
  const velocity = detectVelocity(signals.velocity);

  const totalScore =
    structural.score +
    environmental.score +
    behavioral.score +
    possession.score +
    velocity.score;

  const flags = [
    ...structural.flags,
    ...environmental.flags,
    ...behavioral.flags,
    ...possession.flags,
    ...velocity.flags
  ];

  return {
    totalScore,
    flags,
    breakdown: {
      structural,
      environmental,
      behavioral,
      possession,
      velocity
    }
  };
}

module.exports = {
  evaluateIntent
};