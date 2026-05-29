import React from 'react';

// ─── Risk config by level ─────────────────────────────────────────────────────
const RISK_CONFIG = {
  low: {
    label: 'Protected',
    bg: '#f0fdf4',
    border: '#bbf7d0',
    text: '#14532d',
    dot: '#15803d',
  },
  medium: {
    label: 'Caution Advised',
    bg: '#fffbeb',
    border: '#fde68a',
    text: '#78350f',
    dot: '#b45309',
  },
  high: {
    label: 'Review Needed',
    bg: '#fff5f5',
    border: '#fecaca',
    text: '#7f1d1d',
    dot: '#9b1c1c',
  },
};

// ─── Tooltip text (unchanged logic) ──────────────────────────────────────────
const getTooltipText = (context) => {
  if (context?.explanation) return context.explanation;
  if (!context) return 'Normal activity detected';
  const { anomalyType, amount, time } = context;
  switch (anomalyType) {
    case 'round_number_night_owl':
      return `Unusual round amount (${amount}) at ${time}. You usually send non-round amounts during daytime hours.`;
    case 'otp_distress':
      return 'OTP entered unusually fast. May indicate a rushed or coerced action.';
    case 'new_beneficiary_high_amount':
      return 'First-time transfer to this recipient with a high amount. Verify recipient details.';
    case 'legitimate_urgent_withdrawal':
      return 'Urgent withdrawal detected. Fast-track verification is available.';
    default:
      return 'Activity aligns with your typical behaviour.';
  }
};

// ─── RiskBadge ────────────────────────────────────────────────────────────────
const RiskBadge = ({ riskScore, context }) => {
  const level =
    riskScore >= 71 ? 'high' :
    riskScore >= 31 ? 'medium' :
    'low';

  const config = RISK_CONFIG[level];
  const tooltip = getTooltipText(context);

  return (
    <span
      title={tooltip}
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
      style={{
        backgroundColor: config.bg,
        borderColor: config.border,
        color: config.text,
      }}
    >
      {/* Animated pulse dot for high risk, static for others */}
      <span className="relative flex h-2 w-2 flex-shrink-0">
        {level === 'high' && (
          <span
            className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping"
            style={{ backgroundColor: config.dot }}
          />
        )}
        <span
          className="relative inline-flex h-2 w-2 rounded-full"
          style={{ backgroundColor: config.dot }}
        />
      </span>
      {config.label}
    </span>
  );
};

export default RiskBadge;