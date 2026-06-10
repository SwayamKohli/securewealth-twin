import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FlaskConical,
  X,
  RefreshCw,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import api from '../../services/api';

// ─── Scenario definitions ─────────────────────────────────────────────────────
const SCENARIOS = [
  {
    key:    'round_number_fraud',
    label:  'Round Number Fraud',
    detail: '₹50,000 at 2 AM from new device',
    risk:   'high',
  },
  {
    key:    'night_owl_attack',
    label:  'Night Owl Attack',
    detail: 'Late-night transfer to unknown recipient',
    risk:   'medium',
  },
  {
    key:    'otp_coercion',
    label:  'OTP Coercion',
    detail: 'OTP entered in under 2.5 seconds',
    risk:   'high',
  },
  {
    key:    'legitimate_urgent',
    label:  'Legitimate Urgent',
    detail: 'High-liquidity withdrawal, known pattern',
    risk:   'low',
  },
];

const RISK_DOT = {
  high:   '#9b1c1c',
  medium: '#b45309',
  low:    '#15803d',
};

const RISK_SCORE_COLOR = (score) =>
  score >= 71 ? '#9b1c1c' :
  score >= 36 ? '#b45309' :
  '#15803d';

// ─── Fallback data (unchanged) ────────────────────────────────────────────────
const FALLBACK = {
  round_number_fraud: { riskScore: 85, classification: 'HIGH',   decision: 'BLOCK'     },
  night_owl_attack:   { riskScore: 65, classification: 'MEDIUM', decision: 'CHALLENGE' },
  otp_coercion:       { riskScore: 78, classification: 'HIGH',   decision: 'BLOCK'     },
  legitimate_urgent:  { riskScore: 25, classification: 'LOW',    decision: 'ALLOW'     },
};

// ─── DemoModeToggle ───────────────────────────────────────────────────────────
const DemoModeToggle = ({ onRiskUpdate }) => {
  const [showControls, setShowControls] = useState(false);
  const [panelOpen,    setPanelOpen]    = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [lastResult,   setLastResult]   = useState(null);
  const [activeKey,    setActiveKey]    = useState(null);

  // ── Secret key combo: Ctrl+Shift+S (unchanged) ──────────────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'S') {
        e.preventDefault();
        setShowControls(true);
        setPanelOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ── Scenario trigger (unchanged logic) ──────────────────────────────────
  const handleScenarioChange = async (scenario) => {
    setLoading(true);
    setActiveKey(scenario);
    try {
      const response = await api.post('/security/demo/trigger-scenario', { scenario });
      const result = response.data;
      setLastResult(result);

      const customEvent = new CustomEvent('demoScenarioChanged', {
        detail: {
          scenario,
          riskContext: {
            anomalyType: result.triggeredFlags[0]?.split(':')[0]?.toLowerCase().replace(/\s+/g, '_') || 'demo_test',
            amount:      `₹${result.riskScore >= 70 ? '50,000' : '1,250'}`,
            time:        result.triggeredFlags.some((f) => f.includes('NIGHT_OWL')) ? '2:15 AM' : '2:15 PM',
            historicalBaseline: result.decision === 'ALLOW' ? 'high_liquidity_user' : 'non_round_7am_10pm',
          },
          riskScore:   result.riskScore,
          decision:    result.decision,
          explanation: result.explanation,
        },
      });
      window.dispatchEvent(customEvent);

      onRiskUpdate?.({
        riskScore:      result.riskScore,
        classification: result.riskClassification,
        decision:       result.decision,
        flags:          result.triggeredFlags,
      });
    } catch (error) {
      console.error('Failed to trigger demo scenario:', error);
      const fallback = FALLBACK[scenario] || { riskScore: 50, classification: 'MEDIUM', decision: 'CHALLENGE' };
      onRiskUpdate?.(fallback);
    } finally {
      setLoading(false);
    }
  };

  if (!showControls) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">

      {/* ── Floating trigger button ── */}
      <motion.button
        whileTap={{ scale: 0.94 }}
        onClick={() => setPanelOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold shadow-lg transition-colors"
        style={{
          backgroundColor: panelOpen ? '#1c1917' : '#ffffff',
          borderColor:     panelOpen ? '#1c1917' : '#ede9e3',
          color:           panelOpen ? '#fef9ec' : '#1c1917',
        }}
        aria-label="Toggle demo controls"
      >
        <FlaskConical size={14} strokeWidth={2} />
        Demo Mode
      </motion.button>

      {/* ── Controls panel ── */}
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{ opacity: 0,    y: 10,  scale: 0.97 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="w-72 rounded-2xl border shadow-2xl overflow-hidden"
            style={{ backgroundColor: '#ffffff', borderColor: '#ede9e3' }}
          >
            {/* Panel header */}
            <div
              className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: '#f0ede8', backgroundColor: '#faf9f7' }}
            >
              <div className="flex items-center gap-2">
                <FlaskConical size={13} strokeWidth={2} style={{ color: '#a8977a' }} />
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#78716c' }}>
                  PSB Suraksha — Demo
                </span>
              </div>
              <button
                onClick={() => setPanelOpen(false)}
                className="flex items-center justify-center h-6 w-6 rounded-md transition-colors"
                style={{ color: '#a8977a' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f0ede8')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                aria-label="Close panel"
              >
                <X size={13} strokeWidth={2.5} />
              </button>
            </div>

            <div className="px-4 py-3 space-y-3">
              <p className="text-xs" style={{ color: '#a8977a' }}>
                Simulate fraud scenarios to test intent-aware security responses.
              </p>

              {/* Scenario buttons */}
              <div className="space-y-1.5">
                {SCENARIOS.map(({ key, label, detail, risk }) => (
                  <button
                    key={key}
                    onClick={() => handleScenarioChange(key)}
                    disabled={loading}
                    className="w-full text-left rounded-lg border px-3 py-2.5 transition-colors disabled:opacity-40"
                    style={{
                      borderColor:     activeKey === key ? '#c8a21a' : '#ede9e3',
                      backgroundColor: activeKey === key ? '#fef9ec' : '#faf9f7',
                    }}
                    onMouseEnter={(e) => {
                      if (activeKey !== key) e.currentTarget.style.backgroundColor = '#f7f5f2';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = activeKey === key ? '#fef9ec' : '#faf9f7';
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2 w-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: RISK_DOT[risk] }}
                        />
                        <span className="text-xs font-semibold truncate" style={{ color: '#1c1917' }}>
                          {label}
                        </span>
                      </div>
                      {loading && activeKey === key
                        ? <RefreshCw size={12} strokeWidth={2} style={{ color: '#a8977a', flexShrink: 0 }} className="animate-spin" />
                        : <ChevronRight size={12} strokeWidth={2} style={{ color: '#c4b89a', flexShrink: 0 }} />
                      }
                    </div>
                    <p className="mt-0.5 text-[11px] pl-4" style={{ color: '#a8977a' }}>
                      {detail}
                    </p>
                  </button>
                ))}
              </div>

              {/* Last result */}
              <AnimatePresence>
                {lastResult && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18 }}
                    className="rounded-lg border px-3 py-2.5 space-y-1.5"
                    style={{ borderColor: '#ede9e3', backgroundColor: '#faf9f7' }}
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: '#a8977a' }}>
                      Last Result
                    </p>
                    <div className="flex items-center justify-between text-xs">
                      <span style={{ color: '#78716c' }}>Risk Score</span>
                      <span
                        className="font-semibold tabular-nums"
                        style={{ color: RISK_SCORE_COLOR(lastResult.riskScore) }}
                      >
                        {lastResult.riskScore}/100
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span style={{ color: '#78716c' }}>Decision</span>
                      <span className="font-semibold" style={{ color: '#1c1917' }}>
                        {lastResult.decision}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span style={{ color: '#78716c' }}>Flags</span>
                      <span className="font-semibold tabular-nums" style={{ color: '#1c1917' }}>
                        {lastResult.triggeredFlags?.length ?? 0}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Audit link */}
              <a
                href="/judge-audit"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs font-medium pt-1 transition-colors"
                style={{ color: '#9b1c1c' }}
              >
                <ExternalLink size={12} strokeWidth={2} />
                View Immutable Audit Dashboard
              </a>

              {/* Keyboard shortcut note */}
              <p className="text-[10px] pb-1" style={{ color: '#c4b89a' }}>
                Shortcut: Ctrl + Shift + S
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DemoModeToggle;