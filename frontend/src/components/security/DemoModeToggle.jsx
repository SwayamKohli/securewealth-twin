import React, { useState, useEffect } from 'react';
import { Cog6ToothIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const DemoModeToggle = ({ onEnableDemoMode }) => {
  const [isActive, setIsActive] = useState(false);
  const [showControls, setShowControls] = useState(false);

  // Listen for secret key combo: Ctrl + Shift + S
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey && event.shiftKey && event.key === 'S') {
        event.preventDefault();
        setShowControls(true);
        onEnableDemoMode(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onEnableDemoMode]);

  const handleScenarioChange = (scenario) => {
    // In real app, this would call /api/demo/trigger-scenario
    console.log('Triggering demo scenario:', scenario);
    
    // Mock response based on scenario
    let mockRiskContext = {};
    switch(scenario) {
      case 'round_number_fraud':
        mockRiskContext = {
          anomalyType: 'round_number_night_owl',
          amount: '₹50,000',
          time: '2:15 AM',
          historicalBaseline: 'non_round_7am_10pm'
        };
        break;
      case 'night_owl_attack':
        mockRiskContext = {
          anomalyType: 'new_beneficiary_high_amount',
          amount: '₹1,00,000',
          time: '3:30 AM',
          historicalBaseline: 'trusted_beneficiaries_only'
        };
        break;
      case 'otp_coercion':
        mockRiskContext = {
          anomalyType: 'otp_distress',
          amount: '₹75,000',
          time: '14:45',
          historicalBaseline: 'normal_otp_speed'
        };
        break;
      default:
        mockRiskContext = {
          anomalyType: 'legitimate_urgent_withdrawal',
          amount: '₹2,00,000',
          time: '11:00 AM',
          historicalBaseline: 'high_liquidity_user'
        };
    }
    
    // Emit event for parent to update risk context
    const customEvent = new CustomEvent('demoScenarioChanged', { 
      detail: { scenario, riskContext: mockRiskContext } 
    });
    window.dispatchEvent(customEvent);
  };

  if (!showControls) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {/* Toggle Button */}
      <button
        onClick={() => setIsActive(!isActive)}
        className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg"
        aria-label="Toggle demo controls"
      >
        <Cog6ToothIcon className="h-6 w-6" aria-hidden="true" />
      </button>

      {/* Demo Controls Panel */}
      {isActive && (
        <div className="absolute bottom-16 right-0 bg-white border border-gray-200 rounded-lg shadow-xl p-4 w-64">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-gray-900">PSB Suraksha Demo Mode</h3>
            <button
              onClick={() => setIsActive(false)}
              className="text-gray-400 hover:text-gray-500"
              aria-label="Close demo controls"
            >
              <ArrowPathIcon className="h-4 w-4 rotate-180" aria-hidden="true" />
            </button>
          </div>
          
          <p className="text-xs text-gray-600 mb-3">
            Simulate fraud scenarios to test intent-aware security.
          </p>
          
          <div className="space-y-2">
            <button
              onClick={() => handleScenarioChange('round_number_fraud')}
              className="w-full text-left text-xs bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-md"
            >
              Round Number Fraud
            </button>
            <button
              onClick={() => handleScenarioChange('night_owl_attack')}
              className="w-full text-left text-xs bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-md"
            >
              Night Owl Attack
            </button>
            <button
              onClick={() => handleScenarioChange('otp_coercion')}
              className="w-full text-left text-xs bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-md"
            >
              OTP Coercion
            </button>
            <button
              onClick={() => handleScenarioChange('legitimate_urgent')}
              className="w-full text-left text-xs bg-green-50 hover:bg-green-100 px-3 py-2 rounded-md text-green-800"
            >
              Legitimate Urgent Withdrawal
            </button>
          </div>
          
          <div className="mt-3 pt-3 border-t border-gray-200">
            <a 
              href="/judge-audit" 
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:text-blue-800 font-medium block"
            >
              → View Immutable Audit Dashboard
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default DemoModeToggle;