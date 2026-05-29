import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, RefreshCw } from 'lucide-react';

// ─── Scenario options (unchanged) ─────────────────────────────────────────────
const SCENARIO_OPTIONS = [
  { value: 'round_number_night_owl',      label: 'Round Number Fraud (Night)'    },
  { value: 'otp_distress',               label: 'OTP Coercion'                  },
  { value: 'new_beneficiary_high_amount', label: 'New Beneficiary + High Amount' },
  { value: 'legitimate_urgent_withdrawal',label: 'Legitimate Urgent Withdrawal'  },
];

const SCORE_COLOR = (score) =>
  score >= 71 ? '#9b1c1c' :
  score >= 31 ? '#b45309' :
  '#15803d';

// ─── DemoModeControls ─────────────────────────────────────────────────────────
const DemoModeControls = ({
  onActivateDemo,
  onSimulateScenario,
  currentRiskScore = 0,
  isActive = false,
}) => {
  const [isVisible,        setIsVisible]        = useState(false);
  const [selectedScenario, setSelectedScenario] = useState('');

  // ── Secret key combo (unchanged) ────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setIsVisible(true);
        onActivateDemo?.();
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

  if (!isVisible || !isActive) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0,  scale: 1    }}
        exit={{ opacity: 0,    y: 12,  scale: 0.97 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="fixed bottom-5 right-5 z-50 w-80 rounded-2xl border shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#ffffff', borderColor: '#ede9e3' }}
      >
        {/* Header */}
        <div
          className="flex items-center gap-2 px-4 py-3 border-b"
          style={{ borderColor: '#f0ede8', backgroundColor: '#faf9f7' }}
        >
          <FlaskConical size={13} strokeWidth={2} style={{ color: '#a8977a' }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#78716c' }}>
            Demo Mode — PSB Suraksha
          </span>
        </div>

        <div className="px-4 py-3 space-y-3">

          {/* Scenario select */}
          <div className="space-y-1.5">
            <label
              htmlFor="scenario-select"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: '#78716c' }}
            >
              Simulate Fraud Scenario
            </label>
            <select
              id="scenario-select"
              value={selectedScenario}
              onChange={(e) => setSelectedScenario(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none transition-all"
              style={{
                borderColor:     '#e2ddd8',
                backgroundColor: '#fdfcfb',
                color:           '#1c1917',
              }}
            >
              <option value="">Select a scenario</option>
              {SCENARIO_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Risk score pill */}
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: '#78716c' }}>
              Real-time risk score
            </span>
            <span
              className="rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums"
              style={{
                color:           SCORE_COLOR(currentRiskScore),
                borderColor:     SCORE_COLOR(currentRiskScore) + '33',
                backgroundColor: SCORE_COLOR(currentRiskScore) + '11',
              }}
            >
              {currentRiskScore}
            </span>
          </div>

          {/* Simulate button */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleSimulate}
            disabled={!selectedScenario}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-40"
            style={{ backgroundColor: '#9b1c1c' }}
          >
            <RefreshCw size={14} strokeWidth={2} />
            Simulate Scenario
          </motion.button>

          {/* Shortcut hint */}
          <p className="text-[11px] pb-1" style={{ color: '#c4b89a' }}>
            Shortcut:
            {' '}
            <kbd className="rounded px-1 py-0.5 text-[10px] border" style={{ borderColor: '#e2ddd8', backgroundColor: '#f7f5f2', color: '#78716c' }}>Ctrl</kbd>
            {' + '}
            <kbd className="rounded px-1 py-0.5 text-[10px] border" style={{ borderColor: '#e2ddd8', backgroundColor: '#f7f5f2', color: '#78716c' }}>Shift</kbd>
            {' + '}
            <kbd className="rounded px-1 py-0.5 text-[10px] border" style={{ borderColor: '#e2ddd8', backgroundColor: '#f7f5f2', color: '#78716c' }}>S</kbd>
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default DemoModeControls;