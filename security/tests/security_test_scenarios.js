'use strict';

/**
 * security_test_scenarios.js
 * Defines realistic fraud & normal scenarios
 */

function getHighRiskScenario() {
  const now = Date.now();

  return {
    description: "HIGH RISK - Social Engineering + Device Compromise",

    signals: {
      structural: {
        last20Amounts: [1000, 2000, 5000, 10000, 20000, 30000, 50000, 1000, 2000, 5000, 10000, 20000, 30000, 50000, 1000, 2000, 5000, 10000, 20000, 50000],
        currentAmount: 50000,
        ninetyDayMedian: 10000
      },

      environmental: {
        transactionHourIST: 2,
        ipRegion: "Dubai",
        lastLoginRegion: "Delhi",
        timeSinceLastLoginMs: 300000,
        networkType: "VPN"
      },

      behavioral: {
        otpEntryMs: 1200,
        isPasteDetected: true
      },

      possession: {
        isRegisteredDevice: false,
        isSIMChanged: true,
        isRooted: false
      },

      velocity: {
        recentTransactionTimestamps: [
          now - 60000,
          now - 120000,
          now - 180000
        ],
        burstWindowMs: 300000
      }
    }
  };
}

function getMediumRiskScenario() {
  return {
    description: "MEDIUM RISK - Night + Round Amount",

    signals: {
      structural: {
        last20Amounts: [1000, 2000, 1500, 1700, 1200, 1100, 1300, 1250, 1400, 1350, 1000, 2000, 1500, 1700, 1200, 1100, 1300, 1250, 1400, 1350],
        currentAmount: 20000,
        ninetyDayMedian: 8000
      },

      environmental: {
        transactionHourIST: 1,
        ipRegion: "Delhi",
        lastLoginRegion: "Delhi",
        timeSinceLastLoginMs: 86400000,
        networkType: "HOME_WIFI"
      },

      behavioral: {
        otpEntryMs: 4000,
        isPasteDetected: false
      },

      possession: {
        isRegisteredDevice: true,
        isSIMChanged: false,
        isRooted: false
      },

      velocity: {
        recentTransactionTimestamps: [],
        burstWindowMs: 300000
      }
    }
  };
}

function getLowRiskScenario() {
  return {
    description: "LOW RISK - Normal User Behavior",

    signals: {
      structural: {
        last20Amounts: [1200, 1350, 1420, 1600, 1750, 1890, 2100, 2300, 1450, 1670, 1230, 1320, 1580, 1720, 1810, 1990, 2100, 2200, 2300, 2400],
        currentAmount: 1800,
        ninetyDayMedian: 1500
      },

      environmental: {
        transactionHourIST: 14,
        ipRegion: "Delhi",
        lastLoginRegion: "Delhi",
        timeSinceLastLoginMs: 3600000,
        networkType: "HOME_WIFI"
      },

      behavioral: {
        otpEntryMs: 5000,
        isPasteDetected: false
      },

      possession: {
        isRegisteredDevice: true,
        isSIMChanged: false,
        isRooted: false
      },

      velocity: {
        recentTransactionTimestamps: [],
        burstWindowMs: 300000
      }
    }
  };
}

module.exports = {
  getHighRiskScenario,
  getMediumRiskScenario,
  getLowRiskScenario
};