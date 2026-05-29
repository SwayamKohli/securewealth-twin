import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Info,
  Eye,
  EyeOff,
  Lock,
  User,
  Phone,
  Mail,
} from 'lucide-react';

// ─── Shared input style ───────────────────────────────────────────────────────
const inputBase =
  'block w-full rounded-lg border px-3.5 py-2.5 text-sm text-stone-800 ' +
  'placeholder:text-stone-300 outline-none transition-all duration-150 ' +
  'focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 ' +
  'disabled:opacity-50';

const inputStyle = { borderColor: '#e2ddd8', backgroundColor: '#fdfcfb' };

// ─── Field wrapper ────────────────────────────────────────────────────────────
const Field = ({ label, optional, hint, children }) => (
  <div className="space-y-1.5">
    <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: '#78716c' }}>
      {label}
      {optional && (
        <span className="normal-case tracking-normal font-normal" style={{ color: '#c4b89a' }}>
          — optional
        </span>
      )}
    </label>
    {children}
    {hint && <p className="text-xs" style={{ color: '#a8977a' }}>{hint}</p>}
  </div>
);

// ─── Icon-prefixed input ──────────────────────────────────────────────────────
const IconInput = ({ icon: Icon, rightSlot, ...props }) => (
  <div className="relative">
    <Icon
      size={14}
      strokeWidth={2}
      className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
      style={{ color: '#c4b89a' }}
    />
    <input
      {...props}
      className={inputBase}
      style={{ ...inputStyle, paddingLeft: '2.5rem', paddingRight: rightSlot ? '2.5rem' : undefined }}
    />
    {rightSlot && (
      <div className="absolute right-3.5 top-1/2 -translate-y-1/2">{rightSlot}</div>
    )}
  </div>
);

// ─── Feedback banner ──────────────────────────────────────────────────────────
const FeedbackBanner = ({ type, message }) => {
  const config = {
    error:   { bg: '#fff5f5', border: '#fecaca', icon: AlertCircle,  iconColor: '#9b1c1c', textColor: '#7f1d1d' },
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

// ─── Password strength indicator ──────────────────────────────────────────────
const passwordStrength = (pw) => {
  if (!pw) return { level: 0, label: '' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', '#9b1c1c', '#b45309', '#c8a21a', '#15803d'];
  return { level: score, label: labels[score], color: colors[score] };
};

const PasswordStrengthBar = ({ password }) => {
  const { level, label, color } = passwordStrength(password);
  if (!password) return null;
  return (
    <div className="mt-1.5 space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{ backgroundColor: i <= level ? color : '#e7e4df' }}
          />
        ))}
      </div>
      {label && (
        <p className="text-[11px] font-medium" style={{ color }}>
          {label} password
        </p>
      )}
    </div>
  );
};

// ─── RegisterPage ─────────────────────────────────────────────────────────────
const RegisterPage = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setError('');
  };

  // ── Device fingerprint (unchanged logic) ────────────────────────────────
  const generateDeviceId = async () => {
    const ua = navigator.userAgent;
    const screenStr = `${window.screen.width}x${window.screen.height}`;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const language = navigator.language;
    const platform = navigator.platform;
    const payload = `${ua}|${screenStr}|${timezone}|${language}|${platform}`;
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
    return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  };

  // ── Submit (unchanged logic) ─────────────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters.');
      setLoading(false);
      return;
    }
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(formData.phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      setLoading(false);
      return;
    }
    if (!formData.acceptTerms) {
      setError('You must accept the Terms of Service to continue.');
      setLoading(false);
      return;
    }

    try {
      const deviceId = await generateDeviceId();
      localStorage.setItem('device_id', deviceId);

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-device-id': deviceId },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          password: formData.password,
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
      if (!response.ok) throw new Error(data.error || 'Registration failed');

      setSuccess('Account created. Redirecting to sign in…');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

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
            Join a banking system<br />that protects by design.
          </h2>
          <p className="mt-4 text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>
            Your behavioural profile is built from your first session — silently protecting your wealth without friction.
          </p>

          <div className="mt-10 space-y-3">
            {[
              'No guaranteed returns',
              'Consent-first data usage',
              'Behavioural baseline from day one',
              'RBI-aligned simulation',
            ].map((f) => (
              <div key={f} className="flex items-center gap-2.5">
                <CheckCircle2 size={14} strokeWidth={2} style={{ color: '#fbbf24', flexShrink: 0 }} />
                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.8)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[11px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Simulation only. Not financial advice. For hackathon demonstration purposes.
        </p>
      </motion.div>

      {/* ── Right form panel ── */}
      <div className="flex flex-1 items-start justify-center px-4 py-10 sm:px-8 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut', delay: 0.08 }}
          className="w-full max-w-sm"
        >
          {/* Mobile brand */}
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
          <div className="mb-7">
            <h1 className="text-xl font-semibold" style={{ color: '#1c1917', letterSpacing: '-0.02em' }}>
              {t('auth.register.title') || 'Create your account'}
            </h1>
            <p className="mt-1 text-sm" style={{ color: '#a8977a' }}>
              {t('auth.register.subtitle') || 'Your secure banking journey starts here.'}
            </p>
          </div>

          {/* Feedback */}
          <AnimatePresence mode="wait">
            {error && (
              <div className="mb-5" key="error">
                <FeedbackBanner type="error" message={error} />
              </div>
            )}
            {success && (
              <div className="mb-5" key="success">
                <FeedbackBanner type="success" message={success} />
              </div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleRegister} className="space-y-4" noValidate>
            <Field label={t('auth.register.name') || 'Full Name'}>
              <IconInput
                icon={User}
                id="name"
                name="name"
                type="text"
                required
                placeholder="Team AMAVAS"
                value={formData.name}
                onChange={handleChange}
              />
            </Field>

            <Field label={t('auth.register.phone') || 'Mobile Number'}>
              <div className="relative">
                <span
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium select-none z-10"
                  style={{ color: '#a8977a' }}
                >
                  +91
                </span>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  pattern="[6-9]\d{9}"
                  placeholder="9876543210"
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength={10}
                  inputMode="numeric"
                  className={inputBase}
                  style={{ ...inputStyle, paddingLeft: '2.75rem' }}
                />
              </div>
            </Field>

            <Field label={t('auth.register.email') || 'Email'} optional>
              <IconInput
                icon={Mail}
                id="email"
                name="email"
                type="email"
                placeholder="rajesh@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </Field>

            <Field
              label={t('auth.register.password') || 'Password'}
              hint={t('auth.register.passwordHint') || 'Minimum 8 characters'}
            >
              <IconInput
                icon={Lock}
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={formData.password}
                onChange={handleChange}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    style={{ color: '#a8977a' }}
                  >
                    {showPassword ? <EyeOff size={14} strokeWidth={2} /> : <Eye size={14} strokeWidth={2} />}
                  </button>
                }
              />
              <PasswordStrengthBar password={formData.password} />
            </Field>

            <Field label={t('auth.register.confirmPassword') || 'Confirm Password'}>
              <div className="relative">
                <Lock
                  size={14}
                  strokeWidth={2}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: '#c4b89a' }}
                />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={inputBase}
                  style={{
                    ...inputStyle,
                    paddingLeft: '2.5rem',
                    paddingRight: '2.5rem',
                    borderColor: formData.confirmPassword
                      ? passwordsMatch ? '#bbf7d0' : '#fecaca'
                      : '#e2ddd8',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  tabIndex={-1}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: '#a8977a' }}
                >
                  {showConfirm ? <EyeOff size={14} strokeWidth={2} /> : <Eye size={14} strokeWidth={2} />}
                </button>
              </div>
              {formData.confirmPassword.length > 0 && (
                <p className="text-[11px] font-medium" style={{ color: passwordsMatch ? '#15803d' : '#9b1c1c' }}>
                  {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                </p>
              )}
            </Field>

            {/* Terms */}
            <div className="flex items-start gap-3 pt-1">
              <input
                id="acceptTerms"
                name="acceptTerms"
                type="checkbox"
                checked={formData.acceptTerms}
                onChange={handleChange}
                className="mt-0.5 h-4 w-4 rounded border flex-shrink-0 cursor-pointer"
                style={{ borderColor: '#c4b89a', accentColor: '#9b1c1c' }}
              />
              <label htmlFor="acceptTerms" className="text-xs leading-snug cursor-pointer" style={{ color: '#78716c' }}>
                {t('auth.register.acceptTerms') || 'I accept the'}{' '}
                <Link
                  to="/terms"
                  className="font-semibold underline underline-offset-2"
                  style={{ color: '#9b1c1c' }}
                >
                  {t('auth.register.termsLink') || 'Terms of Service'}
                </Link>
                {' '}and consent to behavioural data collection for fraud protection.
              </label>
            </div>

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.985 }}
              className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity disabled:opacity-40 mt-2"
              style={{ backgroundColor: '#9b1c1c' }}
            >
              {loading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating account…
                </>
              ) : (
                <>
                  {t('auth.register.createAccount') || 'Create account'}
                  <ArrowRight size={15} strokeWidth={2.2} />
                </>
              )}
            </motion.button>
          </form>

          {/* Sign in link */}
          <p className="mt-6 text-center text-xs" style={{ color: '#a8977a' }}>
            {t('auth.register.haveAccount') || 'Already have an account?'}{' '}
            <Link
              to="/login"
              className="font-semibold"
              style={{ color: '#9b1c1c' }}
            >
              {t('auth.register.signInHere') || 'Sign in'}
            </Link>
          </p>

          {/* Security note */}
          <div
            className="mt-6 flex items-start gap-2.5 rounded-lg border px-4 py-3"
            style={{ backgroundColor: '#fef9ec', borderColor: '#fde68a' }}
          >
            <Info size={14} strokeWidth={2} style={{ color: '#92400e', flexShrink: 0, marginTop: '1px' }} />
            <div>
              <p className="text-xs font-semibold" style={{ color: '#78350f' }}>
                {t('auth.register.securityTitle') || 'Behavioural protection enabled'}
              </p>
              <p className="mt-0.5 text-xs leading-snug" style={{ color: '#92400e' }}>
                {t('auth.register.securityText') ||
                  'Your session patterns are used solely to detect fraud. No data is sold or shared. Simulation only.'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;