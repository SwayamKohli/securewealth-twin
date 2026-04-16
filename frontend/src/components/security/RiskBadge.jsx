import React from 'react';

const RiskBadge = ({ riskScore = 0, anomalyContext = null }) => {
  // Determine risk level and label
  let level = 'low';
  let label = 'Protected';
  let description = 'Normal activity detected';

  if (riskScore >= 71) {
    level = 'high';
    label = 'Review Needed';
    description = anomalyContext 
      ? `Unusual: ${anomalyContext}`
      : 'High-risk activity detected';
  } else if (riskScore >= 31) {
    level = 'medium';
    label = 'Attention';
    description = anomalyContext 
      ? `Caution: ${anomalyContext}`
      : 'Moderate-risk activity detected';
  }

  // Get color classes based on risk level
  const getBadgeClasses = () => {
    switch (level) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  return (
    <div className="inline-flex flex-col items-start">
      <span 
        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${getBadgeClasses()}`}
        title={description}
      >
        {label}
      </span>
      {level !== 'low' && (
        <span className="mt-1 text-xs text-gray-500 max-w-xs break-words">
          {description}
        </span>
      )}
    </div>
  );
};

export default RiskBadge;