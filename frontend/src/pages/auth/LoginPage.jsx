import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Smartphone,
  ArrowRight,
  AlertCircle,
  Lock,
  CheckCircle2,
} from 'lucide-react';

// ─── Shared input style ───────────────────────────────────────────────────────
const inputClass =
  'block w-full rounded-lg border px-3.5 py-2.5 text-sm text-stone-800 ' +
  'placeholder:text-stone-300 outline-none transition-all duration-150 ' +
  'focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 ' +
  'disabled:opacity-50';

const inputStyle = { borderColor: '#e2ddd8', backgroundColor: '#fdfcfb' };

// ─── Field wrapper ────────────────────────────────────────────────────────────
const Field = ({ label, hint, children }) => (
  <div className="space-y-1.5">
    <label className="block text-xs font-semibold uppercase tracking-wider" style={{ color: '#78716c' }}>
      {label}
    </label>
    {children}
    {hint && <p className="text-xs" style={{ color: '#a8977a' }}>{hint}</p>}
  </div>
);

// ─── Feedback banner ──────────────────────────────────────────────────────────
const FeedbackBanner = ({ type, message }) => {
  const config = {
    error: { bg: '#fff5f5', border: '#fecaca', icon: AlertCircle, iconColor: '#9b1c1c', textColor: '#7f1d1d' },
    success: { bg: '#f0fdf4', border: '#bbf7d0', icon: CheckCircle2, iconColor: '#15803d', textColor: '#14532d' },
  }[type];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
      className="flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm"
      style={{ backgroundColor: config.bg, borderColor: config.border, color: config.textColor }}
    >
      <Icon size={15} strokeWidth={2} style={{ color: config.iconColor, marginTop: '1px', flexShrink: 0 }} />
      <span>{message}</span>
    </motion.div>
  );
};

// ─── LoginPage ────────────────────────────────────────────────────────────────
const LoginPage = () => {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [deviceTrusted, setDeviceTrusted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // ── Device fingerprint (unchanged logic) ────────────────────────────────
  useEffect(() => {
    const generateDeviceId = () => {
      const ua = navigator.userAgent;
      const screenSize = `${window.screen.width}x${window.screen.height}`;
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const language = navigator.language;
      const platform = navigator.platform;
      const payload = `${ua}|${screenSize}|${timezone}|${language}|${platform}`;
      return crypto.subtle
        .digest('SHA-256', new TextEncoder().encode(payload))
        .then(buffer =>
          Array.from(new Uint8Array(buffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('')
        );
    };
    generateDeviceId().then(deviceId => {
      localStorage.setItem('device_id', deviceId);
      const trustedDevices = JSON.parse(localStorage.getItem('trusted_devices') || '{}');
      setDeviceTrusted(!!trustedDevices[phone]);
    });
  }, [phone]);

  // ── Submit (unchanged logic) ─────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      setLoading(false);
      return;
    }
    try {
      const deviceId = localStorage.getItem('device_id');
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-device-id': deviceId,
          'x-sim-id': localStorage.getItem('sim_id') || 'unknown',
        },
        body: JSON.stringify({
          phone,
          password,
          deviceMeta: {
            screen: `${window.screen.width}x${window.screen.height}`,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            language: navigator.language,
            platform: navigator.platform,
            colorDepth: window.screen.colorDepth,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      if (deviceTrusted) {
        const trusted = JSON.parse(localStorage.getItem('trusted_devices') || '{}');
        trusted[phone] = deviceId;
        localStorage.setItem('trusted_devices', JSON.stringify(trusted));
      }
      const hasSeenConsent = localStorage.getItem('has_seen_consent');
      navigate(hasSeenConsent ? '/dashboard' : '/onboarding/consent');
    } catch (err) {
      setError(err.message || 'An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = phone.length > 0 && password.length > 0 && !loading;

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row"
      style={{ backgroundColor: '#f7f5f2' }}
    >
      {/* ── Left panel — brand ── */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="hidden lg:flex flex-col justify-between w-[420px] flex-shrink-0 px-12 py-16"
        style={{ backgroundColor: '#9b1c1c' }}
      >
        {/* Brand mark */}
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
            Your wealth, protected<br />by intelligent design.
          </h2>
          <p className="mt-4 text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>
            Intent-aware fraud detection that understands your behaviour — not just your transactions.
          </p>

          {/* Feature pills */}
          <div className="mt-10 space-y-3">
            {[
              'Behavioural fraud protection',
              'Explainable AI recommendations',
              'Device & SIM binding',
              'RBI-aligned compliance',
            ].map((f) => (
              <div key={f} className="flex items-center gap-2.5">
                <CheckCircle2 size={14} strokeWidth={2} style={{ color: '#fbbf24', flexShrink: 0 }} />
                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.8)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom disclaimer */}
        <p className="text-[11px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Simulation only. Not financial advice. No guaranteed returns. For hackathon demonstration purposes.
        </p>
      </motion.div>

      {/* ── Right panel — form ── */}
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut', delay: 0.08 }}
          className="w-full max-w-sm"
        >
          {/* Mobile brand (shown only on small screens) */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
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
          <div className="mb-8">
            <h1 className="text-xl font-semibold" style={{ color: '#1c1917', letterSpacing: '-0.02em' }}>
              {t('auth.login.title') || 'Sign in to your account'}
            </h1>
            <p className="mt-1 text-sm" style={{ color: '#a8977a' }}>
              Enter your registered mobile number to continue.
            </p>
          </div>

          {/* Feedback */}
          <AnimatePresence mode="wait">
            {error && (
              <div className="mb-5">
                <FeedbackBanner type="error" message={error} />
              </div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5" noValidate>
            <Field label={t('auth.login.phone') || 'Mobile Number'}>
              <div className="relative">
                <span
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium select-none"
                  style={{ color: '#a8977a' }}
                >
                  +91
                </span>
                <input
                  type="tel"
                  required
                  pattern="[6-9]\d{9}"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                  style={{ ...inputStyle, paddingLeft: '2.75rem' }}
                  maxLength={10}
                  inputMode="numeric"
                />
              </div>
            </Field>

            <Field label={t('auth.login.password') || 'Password'}>
              <div className="relative">
                <Lock
                  size={14}
                  strokeWidth={2}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: '#c4b89a' }}
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  style={{ ...inputStyle, paddingLeft: '2.5rem' }}
                />
              </div>
            </Field>

            {/* Device trust row */}
            <div
              className="flex items-center justify-between rounded-lg px-3.5 py-2.5 border"
              style={{
                backgroundColor: deviceTrusted ? '#f0fdf4' : '#faf9f7',
                borderColor: deviceTrusted ? '#bbf7d0' : '#e9e5df',
              }}
            >
              <div className="flex items-center gap-2">
                <Smartphone
                  size={14}
                  strokeWidth={2}
                  style={{ color: deviceTrusted ? '#15803d' : '#a8977a' }}
                />
                <span className="text-xs" style={{ color: deviceTrusted ? '#166534' : '#78716c' }}>
                  {deviceTrusted
                    ? (t('auth.login.deviceTrusted') || 'Trusted device')
                    : (t('auth.login.deviceNew') || 'New device detected')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDeviceTrusted(!deviceTrusted)}
                className="text-xs font-semibold transition-colors"
                style={{ color: deviceTrusted ? '#15803d' : '#9b1c1c' }}
              >
                {deviceTrusted
                  ? (t('auth.login.untrustDevice') || 'Remove trust')
                  : (t('auth.login.trustDevice') || 'Trust this device')}
              </button>
            </div>

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={!canSubmit}
              whileTap={{ scale: 0.985 }}
              className="relative flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-40"
              style={{ backgroundColor: '#9b1c1c' }}
            >
              {loading ? (
                <>
                  <svg
                    className="h-4 w-4 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in…
                </>
              ) : (
                <>
                  {t('auth.login.signIn') || 'Sign in'}
                  <ArrowRight size={15} strokeWidth={2.2} />
                </>
              )}
            </motion.button>
          </form>

          {/* Footer links */}
          <div className="mt-7 space-y-3 text-center">
            <p className="text-xs" style={{ color: '#a8977a' }}>
              {t('auth.login.noAccount') || "Don't have an account?"}{' '}
              <Link
                to="/register"
                className="font-semibold transition-colors"
                style={{ color: '#9b1c1c' }}
              >
                {t('auth.login.createAccount') || 'Create one'}
              </Link>
            </p>
            <p className="text-[11px]" style={{ color: '#c4b89a' }}>
              Simulation only — Not financial advice
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;