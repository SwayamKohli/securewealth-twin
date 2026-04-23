// frontend/src/components/security/DemoModeToggle.jsx
import React, { useState, useEffect } from 'react';
import { Cog6ToothIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import api from '../../services/api'; // Your axios instance

const DemoModeToggle = ({ onRiskUpdate }) => {
  const [isActive, setIsActive] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  // Listen for secret key combo: Ctrl + Shift + S
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey && event.shiftKey && event.key === 'S') {
        event.preventDefault();
        setShowControls(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleScenarioChange = async (scenario) => {
    setLoading(true);
    try {
      // Call REAL backend endpoint
      const response = await api.post('/security/demo/trigger-scenario', { scenario });
      
      const result = response.data;
      setLastResult(result);
      
      // Emit event for parent components to update UI
      const customEvent = new CustomEvent('demoScenarioChanged', {
        detail: {
          scenario,
          riskContext: {
            anomalyType: result.triggeredFlags[0]?.split(':')[0]?.toLowerCase().replace(/\s+/g, '_') || 'demo_test',
            amount: `₹${result.riskScore >= 70 ? '50,000' : '1,250'}`,
            time: result.triggeredFlags.some(f => f.includes('NIGHT_OWL')) ? '2:15 AM' : '2:15 PM',
            historicalBaseline: result.decision === 'ALLOW' ? 'high_liquidity_user' : 'non_round_7am_10pm'
          },
          riskScore: result.riskScore,
          decision: result.decision,
          explanation: result.explanation
        }
      });
      window.dispatchEvent(customEvent);
      
      // Notify parent via callback if provided
      if (onRiskUpdate) {
        onRiskUpdate({
          riskScore: result.riskScore,
          classification: result.riskClassification,
          decision: result.decision,
          flags: result.triggeredFlags
        });
      }
      
    } catch (error) {
      console.error('Failed to trigger demo scenario:', error);
      // Fallback to mock data only if backend is down
      const fallbackData = {
        round_number_fraud: { riskScore: 85, classification: 'HIGH', decision: 'BLOCK' },
        night_owl_attack: { riskScore: 65, classification: 'MEDIUM', decision: 'CHALLENGE' },
        otp_coercion: { riskScore: 78, classification: 'HIGH', decision: 'BLOCK' },
        legitimate_urgent: { riskScore: 25, classification: 'LOW', decision: 'ALLOW' }
      };
      const fallback = fallbackData[scenario] || { riskScore: 50, classification: 'MEDIUM', decision: 'CHALLENGE' };
      
      if (onRiskUpdate) {
        onRiskUpdate(fallback);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!showControls) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {/* Toggle Button */}
      <button
        onClick={() => setIsActive(!isActive)}
        className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg transition-colors"
        aria-label="Toggle demo controls"
      >
        <Cog6ToothIcon className="h-6 w-6" aria-hidden="true" />
      </button>

      {/* Demo Controls Panel */}
      {isActive && (
        <div className="absolute bottom-16 right-0 bg-white border border-gray-200 rounded-lg shadow-xl p-4 w-72">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-gray-900">PSB Suraksha Demo Mode</h3>
            <button
              onClick={() => setIsActive(false)}
              className="text-gray-400 hover:text-gray-500 transition-colors"
              aria-label="Close demo controls"
            >
              <ArrowPathIcon className="h-4 w-4 rotate-180" aria-hidden="true" />
            </button>
          </div>
          
          <p className="text-xs text-gray-600 mb-3">
            Simulate fraud scenarios to test intent-aware security.
          </p>
          
          <div className="space-y-2">
            {[
              { key: 'round_number_fraud', label: 'Round Number Fraud', desc: '₹50k at 2 AM, new device' },
              { key: 'night_owl_attack', label: 'Night Owl Attack', desc: 'Late-night transfer to new recipient' },
              { key: 'otp_coercion', label: 'OTP Coercion', desc: 'OTP entered in <2.5s' },
              { key: 'legitimate_urgent', label: 'Legitimate Urgent', desc: 'High liquidity withdrawal' }
            ].map(({ key, label, desc }) => (
              <button
                key={key}
                onClick={() => handleScenarioChange(key)}
                disabled={loading}
                className={`w-full text-left text-xs px-3 py-2 rounded-md transition-colors ${
                  loading 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-800'
                }`}
              >
                <div className="font-medium">{label}</div>
                <div className="text-gray-500">{desc}</div>
              </button>
            ))}
          </div>
          
          {/* Real-time Result Display */}
          {lastResult && (
            <div className="mt-4 pt-3 border-t border-gray-200">
              <div className="text-xs font-medium text-gray-700 mb-1">Last Result:</div>
              <div className="text-xs text-gray-600 space-y-1">
                <div>Score: <span className={`font-semibold ${
                  lastResult.riskScore >= 76 ? 'text-red-600' :
                  lastResult.riskScore >= 36 ? 'text-amber-600' : 'text-green-600'
                }`}>{lastResult.riskScore}/100</span></div>
                <div>Decision: <span className="font-semibold">{lastResult.decision}</span></div>
                <div>Flags: {lastResult.triggeredFlags.length}</div>
              </div>
            </div>
          )}
          
          {loading && (
            <div className="mt-3 text-xs text-blue-600 flex items-center">
              <ArrowPathIcon className="h-3 w-3 mr-1 animate-spin" />
              Processing...
            </div>
          )}
          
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