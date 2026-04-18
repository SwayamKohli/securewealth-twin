// Risk Score Thresholds (aligned with Vishwas's research)
export const RISK_LEVELS = {
  LOW: { min: 0, max: 35, label: 'Protected', color: 'security.low' },
  MEDIUM: { min: 36, max: 75, label: 'Caution Advised', color: 'security.medium' },
  HIGH: { min: 76, max: 100, label: 'Review Needed', color: 'security.high' }
};

// Anomaly Types (aligned with unified signal schema)
export const ANOMALY_TYPES = {
  ROUND_NUMBER_NIGHT_OWL: 'round_number_night_owl',
  OTP_DISTRESS: 'otp_distress',
  NEW_BENEFICIARY_HIGH_AMOUNT: 'new_beneficiary_high_amount',
  LEGITIMATE_URGENT_WITHDRAWAL: 'legitimate_urgent_withdrawal'
};

// Demo Scenarios (for Judge Mode)
export const DEMO_SCENARIOS = [
  { id: 'round_number_fraud', label: 'Round Number Fraud' },
  { id: 'night_owl_attack', label: 'Night Owl Attack' },
  { id: 'otp_coercion', label: 'OTP Coercion' },
  { id: 'legitimate_urgent', label: 'Legitimate Urgent Withdrawal' }
];

// JWT Expiry (15 minutes as per Zero Trust principle)
export const JWT_EXPIRY_MINUTES = 15;

// Language Codes
export const LANGUAGES = {
  EN: 'en',
  HI: 'hi'
};