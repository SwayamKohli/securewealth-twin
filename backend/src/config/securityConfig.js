module.exports = {
  // From Vishwas's docs
  RBI_RISK_BANDS: { LOW: [0, 35], MEDIUM: [36, 75], HIGH: [76, 100] },
  RATE_LIMITS: {
    ACCOUNT_PER_MIN: 10,
    IP_PER_HOUR: 200,
    LOCKOUT_MS: 15 * 60 * 1000
  },
  AI_ML_GATEWAY_URL: 'http://localhost:8000', // Points to Ayush's FastAPI
  SECURITY_API_KEYS: {
    UPI_SWITCH: process.env.UPI_API_KEY,
    BRANCH_TELLER: process.env.BRANCH_API_KEY
  }
};
