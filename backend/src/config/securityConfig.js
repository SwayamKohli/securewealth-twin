module.exports = {

  // From Vishwas's docs
  RBI_RISK_BANDS: {
    LOW: [0, 35],
    MEDIUM: [36, 75],
    HIGH: [76, 100]
  },

  RATE_LIMITS: {
    ACCOUNT_PER_MIN: 10,
    IP_PER_HOUR: 200,
    LOCKOUT_MS: 15 * 60 * 1000
  },

  AI_ML_GATEWAY_URL: 'http://localhost:8000',

  SECURITY_API_KEYS: {
    UPI_SWITCH: process.env.UPI_API_KEY,
    BRANCH_TELLER: process.env.BRANCH_API_KEY
  },


  // ─────────────────────────────────────────────
  // Fast-Track Override Configuration (RBI 2026)
  // ─────────────────────────────────────────────
  FAST_TRACK: {

    // Maximum risk score each reason can override
    MAX_SCORE_OVERRIDE: {
      MEDICAL_EMERGENCY: 70,
      RECURRING_PAYEE_VERIFIED: 60,
      GOVERNMENT_UTILITY: 65,
      BRANCH_OFFICER_ASSISTED: 75,
      SENIOR_CITIZEN_DAYTIME: 55
    },

    // Reasons requiring proof
    REQUIRES_PROOF: [
      'RECURRING_PAYEE_VERIFIED',
      'GOVERNMENT_UTILITY',
      'BRANCH_OFFICER_ASSISTED',
      'SENIOR_CITIZEN_DAYTIME'
    ],

    // Reasons requiring branch officer
    REQUIRES_OFFICER: [
      'BRANCH_OFFICER_ASSISTED'
    ],

    // BLOCK band cannot be overridden
    BLOCK_IS_SACRED: true
  }

};