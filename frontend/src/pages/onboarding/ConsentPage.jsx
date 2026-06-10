import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Info,
  ArrowRight,
  MousePointerClick,
  Clock,
  KeyRound,
  BarChart3,
  Lock,
} from 'lucide-react';

// ─── Info section ─────────────────────────────────────────────────────────────
const InfoSection = ({ icon: Icon, iconBg, iconColor, title, children }) => (
  <div className="flex items-start gap-3">
    <div
      className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
      style={{ backgroundColor: iconBg }}
    >
      <Icon size={15} strokeWidth={2} style={{ color: iconColor }} />
    </div>
    <div className="min-w-0">
      <p className="text-sm font-semibold" style={{ color: '#1c1917' }}>{title}</p>
      {children}
    </div>
  </div>
);

// ─── ConsentPage ──────────────────────────────────────────────────────────────
const ConsentPage = () => {
  const [consentGiven, setConsentGiven] = useState(false);
  const navigate = useNavigate();

  // ── Logic (unchanged) ───────────────────────────────────────────────────
  const handleConsent = () => {
    if (consentGiven) {
      console.log('Behavioral consent granted');
      navigate('/dashboard');
    }
  };

  const SIGNALS = [
    { icon: MousePointerClick, label: 'Click speed and navigation patterns'   },
    { icon: Clock,             label: 'Session duration and active hours'      },
    { icon: KeyRound,          label: 'OTP entry timing'                       },
    { icon: BarChart3,         label: 'Transaction amount patterns'            },
  ];

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row"
      style={{ backgroundColor: '#f7f5f2' }}
    >
      {/* ── Left brand panel ── */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="hidden lg:flex flex-col justify-between w-[380px] flex-shrink-0 px-12 py-16"
        style={{ backgroundColor: '#9b1c1c' }}
      >
        <div>
          <div className="flex items-center gap-3 mb-14">
            <div
              className="h-10 w-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
            >
              <ShieldCheck size={20} color="#fef9c3" strokeWidth={2} />
            </div>
            <div>
              <p className="text-base font-semibold text-white leading-none">SecureWealth Twin</p>
              <p className="text-[11px] font-medium tracking-widest uppercase mt-0.5" style={{ color: 'rgba(255,220,120,0.75)' }}>
                PSB Suraksha Manthan
              </p>
            </div>
          </div>

          <h2 className="text-2xl font-semibold text-white leading-snug">
            Security that understands<br />your intent.
          </h2>
          <p className="mt-4 text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>
            Before we protect your wealth, we need your consent to learn your behaviour — quietly, privately, and only for your protection.
          </p>
        </div>

        <p className="text-[11px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Simulation only. No data shared. RBI-aligned consent flow.
        </p>
      </motion.div>

      {/* ── Right content panel ── */}
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut', delay: 0.08 }}
          className="w-full max-w-sm space-y-6"
        >
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center gap-2.5 mb-2">
            <div
              className="h-8 w-8 rounded flex items-center justify-center"
              style={{ backgroundColor: '#9b1c1c' }}
            >
              <ShieldCheck size={15} color="#fef9c3" strokeWidth={2} />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: '#1c1917' }}>SecureWealth Twin</p>
              <p className="text-[10px] uppercase tracking-widest" style={{ color: '#a8977a' }}>PSB Suraksha</p>
            </div>
          </div>

          {/* Heading */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#c4b89a' }}>
              One-time setup
            </p>
            <h1
              className="text-xl font-semibold"
              style={{ color: '#1c1917', letterSpacing: '-0.02em' }}
            >
              Behavioural Security Consent
            </h1>
            <p className="mt-1 text-sm" style={{ color: '#a8977a' }}>
              We need your consent before monitoring begins.
            </p>
          </div>

          {/* Why we need this */}
          <div
            className="rounded-xl border px-5 py-4 space-y-4"
            style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
          >
            <InfoSection
              icon={Info}
              iconBg="#fef9ec"
              iconColor="#b45309"
              title="Why We Need This"
            >
              <p className="mt-1 text-xs leading-snug" style={{ color: '#6b7280' }}>
                To protect you from fraud, we silently analyse behavioural signals:
              </p>
              <ul className="mt-3 space-y-2">
                {SIGNALS.map(({ icon: SIcon, label }) => (
                  <li key={label} className="flex items-center gap-2">
                    <SIcon size={13} strokeWidth={2} style={{ color: '#c4b89a', flexShrink: 0 }} />
                    <span className="text-xs" style={{ color: '#4b5563' }}>{label}</span>
                  </li>
                ))}
              </ul>
            </InfoSection>

            <div className="border-t" style={{ borderColor: '#f0ede8' }} />

            <InfoSection
              icon={ShieldCheck}
              iconBg="#f0fdf4"
              iconColor="#15803d"
              title="Your Data Is Safe"
            >
              <ul className="mt-2 space-y-1.5">
                {[
                  'All data is anonymised — never raw',
                  'Never shared with third parties',
                  'Withdraw consent anytime in Settings',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 h-1 w-1 rounded-full flex-shrink-0"
                      style={{ backgroundColor: '#15803d' }}
                    />
                    <span className="text-xs" style={{ color: '#4b5563' }}>{point}</span>
                  </li>
                ))}
              </ul>
            </InfoSection>
          </div>

          {/* Consent checkbox */}
          <div
            className="flex items-start gap-3 rounded-xl border px-4 py-3.5 cursor-pointer"
            style={{
              borderColor:     consentGiven ? '#bbf7d0' : '#e2ddd8',
              backgroundColor: consentGiven ? '#f0fdf4' : '#fdfcfb',
            }}
            onClick={() => setConsentGiven((v) => !v)}
          >
            <div
              className="mt-0.5 h-4 w-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors"
              style={{
                borderColor:     consentGiven ? '#15803d' : '#c4b89a',
                backgroundColor: consentGiven ? '#15803d' : '#ffffff',
              }}
            >
              {consentGiven && (
                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                  <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <label
              htmlFor="consent"
              className="text-xs leading-snug cursor-pointer select-none"
              style={{ color: consentGiven ? '#14532d' : '#4b5563' }}
            >
              I understand and consent to behavioural metadata collection for fraud prevention, as described above.
            </label>
          </div>

          {/* Submit */}
          <motion.button
            whileTap={{ scale: 0.985 }}
            onClick={handleConsent}
            disabled={!consentGiven}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-40"
            style={{ backgroundColor: '#9b1c1c' }}
          >
            Continue to Dashboard
            <ArrowRight size={15} strokeWidth={2.2} />
          </motion.button>

          {/* Compliance */}
          <div className="flex items-start gap-2 pt-1">
            <Lock size={11} strokeWidth={2} style={{ color: '#c4b89a', flexShrink: 0, marginTop: '2px' }} />
            <p className="text-[11px] leading-snug" style={{ color: '#c4b89a' }}>
              Simulation only — Not financial advice. Consent is stored locally for this session.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ConsentPage;