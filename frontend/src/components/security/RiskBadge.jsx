import React from 'react';

const RiskBadge = ({ riskScore, context }) => {
  // Determine risk level and styling
  let riskLevel = 'low';
  let bgColor = 'bg-green-100';
  let textColor = 'text-green-800';
  let borderColor = 'border-green-200';
  let label = 'Protected';

  if (riskScore >= 71) {
    riskLevel = 'high';
    bgColor = 'bg-red-100';
    textColor = 'text-red-800';
    borderColor = 'border-red-200';
    label = 'Review Needed';
  } else if (riskScore >= 31) {
    riskLevel = 'medium';
    bgColor = 'bg-amber-100';
    textColor = 'text-amber-800';
    borderColor = 'border-amber-200';
    label = 'Caution Advised';
  }

  // Generate intent-based tooltip text
  const getTooltipText = () => {
    if (!context) return 'Normal activity detected';
    
    const { anomalyType, amount, time, historicalBaseline } = context;
    
    switch(anomalyType) {
      case 'round_number_night_owl':
        return `Unusual round amount (${amount}) at ${time}. You usually send non-round amounts during daytime hours.`;
      case 'otp_distress':
        return `OTP entered unusually fast. May indicate rushed/coerced action.`;
      case 'new_beneficiary_high_amount':
        return `First-time transfer to this recipient with high amount. Verify recipient details.`;
      case 'legitimate_urgent_withdrawal':
        return `Urgent withdrawal detected. Fast-track verification available.`;
      default:
        return 'Activity aligns with your typical behavior';
    }
  };

  return (
    <div 
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${bgColor} ${textColor} ${borderColor}`}
      title={getTooltipText()}
    >
      <span className="h-2 w-2 rounded-full bg-current mr-2"></span>
      {label}
    </div>
  );
};

export default RiskBadge;