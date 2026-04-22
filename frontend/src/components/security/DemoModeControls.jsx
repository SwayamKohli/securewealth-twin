import React, { useState, useEffect } from 'react';
import { Cog6ToothIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const DemoModeControls = ({ 
  onActivateDemo, 
  onSimulateScenario,
  currentRiskScore = 0,
  isActive = false 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState('');

  // Listen for secret key combo: Ctrl + Shift + S
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setIsVisible(true);
        if (onActivateDemo) onActivateDemo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onActivateDemo]);

  const handleSimulate = () => {
    if (selectedScenario && onSimulateScenario) {
      onSimulateScenario(selectedScenario);
    }
  };

  const scenarioOptions = [
    { value: 'round_number_night_owl', label: 'Round Number Fraud (Night)' },
    { value: 'otp_distress', label: 'OTP Coercion' },
    { value: 'new_beneficiary_high_amount', label: 'New Beneficiary + High Amount' },
    { value: 'legitimate_urgent_withdrawal', label: 'Legitimate Urgent Withdrawal' }
  ];

  if (!isVisible || !isActive) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-white rounded-lg shadow-lg border border-gray-200 p-4 w-80">
      <div className="flex items-center gap-x-2 mb-3">
        <Cog6ToothIcon className="h-5 w-5 text-blue-600" aria-hidden="true" />
        <h3 className="text-sm font-semibold text-gray-900">Demo Mode – PSB Suraksha</h3>
      </div>

      <div className="mb-3">
        <label htmlFor="scenario-select" className="block text-xs font-medium text-gray-700 mb-1">
          Simulate Fraud Scenario:
        </label>
        <select
          id="scenario-select"
          value={selectedScenario}
          onChange={(e) => setSelectedScenario(e.target.value)}
          className="w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-sm text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600"
        >
          <option value="">Select a scenario</option>
          {scenarioOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-600">Real-time Risk Score:</span>
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
          currentRiskScore >= 71 
            ? 'bg-red-100 text-red-800' 
            : currentRiskScore >= 31 
              ? 'bg-amber-100 text-amber-800' 
              : 'bg-green-100 text-green-800'
        }`}>
          {currentRiskScore}
        </span>
      </div>

      <button
        type="button"
        onClick={handleSimulate}
        disabled={!selectedScenario}
        className="w-full inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
      >
        <ArrowPathIcon className="-ml-0.5 mr-1.5 h-4 w-4" aria-hidden="true" />
        Simulate Scenario
      </button>

      <p className="mt-2 text-xs text-gray-500">
        Secret key: <kbd className="px-1 bg-gray-100 rounded">Ctrl</kbd> + <kbd className="px-1 bg-gray-100 rounded">Shift</kbd> + <kbd className="px-1 bg-gray-100 rounded">S</kbd>
      </p>
    </div>
  );
};

export default DemoModeControls;