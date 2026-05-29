import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ScanLine,
  FileText,
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { aiService } from '../../services/api';

// ─── Result config ────────────────────────────────────────────────────────────
const resultConfig = (level) => {
  switch (level) {
    case 'HIGH':   return { bg: '#fff5f5', border: '#fecaca', text: '#7f1d1d', icon: AlertTriangle, iconColor: '#9b1c1c', label: 'High Risk'   };
    case 'MEDIUM': return { bg: '#fffbeb', border: '#fde68a', text: '#78350f', icon: AlertCircle,   iconColor: '#b45309', label: 'Medium Risk' };
    case 'LOW':    return { bg: '#f0fdf4', border: '#bbf7d0', text: '#14532d', icon: ShieldCheck,   iconColor: '#15803d', label: 'Low Risk'    };
    default:       return { bg: '#f0fdf4', border: '#bbf7d0', text: '#14532d', icon: ShieldCheck,   iconColor: '#15803d', label: 'Safe'        };
  }
};

// ─── PhishingScanner ──────────────────────────────────────────────────────────
const PhishingScanner = () => {
  const [message,   setMessage]   = useState('');
  const [result,    setResult]    = useState(null);
  const [isScanning,setIsScanning]= useState(false);
  const [scanError, setScanError] = useState(null);

  // ── Scan logic (unchanged) ──────────────────────────────────────────────
  const handleScan = async () => {
    if (!message.trim()) return;
    setIsScanning(true);
    setResult(null);
    setScanError(null);
    try {
      const response = await aiService.scanPhishingMessage(message);
      const { phishing_score, risk_level, explanation } = response.data;
      setResult({
        isPhishing: risk_level === 'HIGH' || risk_level === 'MEDIUM',
        riskLevel:  risk_level,
        riskScore:  phishing_score,
        explanation,
      });
    } catch (error) {
      console.error('Phishing scan failed:', error);
      setScanError(error.response?.data?.error || 'Scan failed. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  const canScan = message.trim().length > 0 && !isScanning;

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#c4b89a' }}>
          Security
        </p>
        <h1 className="text-xl font-semibold" style={{ color: '#1c1917', letterSpacing: '-0.02em' }}>
          Phishing Scanner
        </h1>
        <p className="mt-0.5 text-sm" style={{ color: '#a8977a' }}>
          Paste a suspicious message to analyse potential phishing risks.
        </p>
      </div>

      {/* ── Input card ── */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
      >
        <div
          className="flex items-center gap-2 px-4 py-3 border-b"
          style={{ borderColor: '#f0ede8', backgroundColor: '#faf9f7' }}
        >
          <FileText size={14} strokeWidth={2} style={{ color: '#a8977a' }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#78716c' }}>
            Message Input
          </span>
        </div>

        <div className="px-4 py-4 space-y-3">
          <textarea
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={isScanning}
            placeholder="Paste a suspicious SMS, email, or UPI message here..."
            className="w-full rounded-lg border px-3.5 py-3 text-sm outline-none transition-all resize-none disabled:opacity-50"
            style={{
              borderColor:     '#e2ddd8',
              backgroundColor: '#fdfcfb',
              color:           '#1c1917',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#f59e0b';
              e.currentTarget.style.boxShadow   = '0 0 0 3px rgba(245,158,11,0.12)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#e2ddd8';
              e.currentTarget.style.boxShadow   = 'none';
            }}
          />

          <div className="flex items-center justify-between">
            <p className="text-xs" style={{ color: '#c4b89a' }}>
              {message.length > 0 ? `${message.length} characters` : 'No message entered'}
            </p>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleScan}
              disabled={!canScan}
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-40"
              style={{ backgroundColor: '#9b1c1c' }}
            >
              {isScanning
                ? <><Loader2 size={14} strokeWidth={2} className="animate-spin" /> Scanning…</>
                : <><ScanLine size={14} strokeWidth={2} /> Scan Message</>
              }
            </motion.button>
          </div>
        </div>
      </div>

      {/* ── Error ── */}
      <AnimatePresence>
        {scanError && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="flex items-start gap-2.5 rounded-xl border px-4 py-3"
            style={{ backgroundColor: '#fff5f5', borderColor: '#fecaca' }}
          >
            <AlertCircle size={15} strokeWidth={2} style={{ color: '#9b1c1c', flexShrink: 0, marginTop: '1px' }} />
            <p className="text-sm" style={{ color: '#7f1d1d' }}>{scanError}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Result ── */}
      <AnimatePresence>
        {result && (() => {
          const config = resultConfig(result.riskLevel);
          const Icon   = config.icon;
          const pct    = Math.round(result.riskScore * 100);

          return (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="rounded-xl border overflow-hidden"
              style={{ borderColor: config.border, backgroundColor: '#ffffff' }}
            >
              {/* Result header */}
              <div
                className="flex items-center gap-3 px-5 py-4 border-b"
                style={{ backgroundColor: config.bg, borderColor: config.border }}
              >
                <div
                  className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'rgba(255,255,255,0.7)' }}
                >
                  <Icon size={18} strokeWidth={2} style={{ color: config.iconColor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold" style={{ color: config.text }}>
                    {config.label}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: config.text, opacity: 0.75 }}>
                    Phishing confidence: {pct}%
                  </p>
                </div>

                {/* Score bar */}
                <div className="flex-shrink-0 w-24 space-y-1 hidden sm:block">
                  <div
                    className="w-full rounded-full overflow-hidden"
                    style={{ height: '5px', backgroundColor: 'rgba(0,0,0,0.08)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: config.iconColor }}
                    />
                  </div>
                  <p className="text-[10px] text-right tabular-nums" style={{ color: config.text, opacity: 0.7 }}>
                    {pct}%
                  </p>
                </div>
              </div>

              {/* Explanation */}
              <div className="px-5 py-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#a8977a' }}>
                  Analysis
                </p>
                <p className="text-sm leading-relaxed" style={{ color: '#374151' }}>
                  {result.explanation}
                </p>

                {/* Compliance note */}
                <p className="text-[11px] pt-1" style={{ color: '#c4b89a' }}>
                  This analysis is for guidance only. Simulation environment — not a definitive fraud verdict.
                </p>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

    </div>
  );
};

export default PhishingScanner;