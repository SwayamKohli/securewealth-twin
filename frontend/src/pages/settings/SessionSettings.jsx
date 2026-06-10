import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  LogOut,
  MapPin,
  Clock,
  Wifi,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';

// ─── Confirm banner (inline, replaces window.confirm) ─────────────────────────
const ConfirmBanner = ({ message, onConfirm, onCancel }) => (
  <motion.div
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: 'auto' }}
    exit={{ opacity: 0, height: 0 }}
    transition={{ duration: 0.18 }}
    className="overflow-hidden"
  >
    <div
      className="flex items-center justify-between gap-3 rounded-lg border px-4 py-3 mt-2"
      style={{ backgroundColor: '#fff5f5', borderColor: '#fecaca' }}
    >
      <p className="text-xs" style={{ color: '#7f1d1d' }}>{message}</p>
      <div className="flex gap-2 flex-shrink-0">
        <button
          onClick={onCancel}
          className="rounded-md border px-2.5 py-1 text-xs font-medium"
          style={{ borderColor: '#e2ddd8', color: '#6b7280', backgroundColor: '#ffffff' }}
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="rounded-md px-2.5 py-1 text-xs font-semibold text-white"
          style={{ backgroundColor: '#9b1c1c' }}
        >
          End Session
        </button>
      </div>
    </div>
  </motion.div>
);

// ─── Session row ──────────────────────────────────────────────────────────────
const SessionRow = ({ session, onEnd }) => {
  const { t }                             = useTranslation();
  const [confirmEnd, setConfirmEnd]       = useState(false);
  const [showIp, setShowIp]               = useState(false);

  return (
    <li className="px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        {/* Left */}
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
            style={{
              backgroundColor: session.current ? '#f0fdf4' : '#faf9f7',
              border:          `1px solid ${session.current ? '#bbf7d0' : '#ede9e3'}`,
            }}
          >
            <Activity size={16} strokeWidth={1.8} style={{ color: session.current ? '#15803d' : '#a8977a' }} />
          </div>

          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-medium" style={{ color: '#1c1917' }}>
                {session.device}
              </p>
              {session.current && (
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold flex-shrink-0"
                  style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', color: '#14532d' }}
                >
                  <CheckCircle2 size={10} strokeWidth={2.5} />
                  {t('settings.session.currentSession') || 'Current'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <MapPin size={11} strokeWidth={2} style={{ color: '#c4b89a' }} />
              <span className="text-xs" style={{ color: '#78716c' }}>{session.location}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Wifi size={11} strokeWidth={2} style={{ color: '#c4b89a' }} />
              <button
                onClick={() => setShowIp((v) => !v)}
                className="text-xs flex items-center gap-1 transition-colors"
                style={{ color: '#a8977a' }}
              >
                {showIp ? session.ip : '••••••••••'}
                {showIp
                  ? <EyeOff size={10} strokeWidth={2} />
                  : <Eye    size={10} strokeWidth={2} />
                }
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <Clock size={11} strokeWidth={2} style={{ color: '#c4b89a' }} />
              <span className="text-xs" style={{ color: '#a8977a' }}>
                {t('settings.session.activeSince') || 'Active since'} {session.activeSince}
              </span>
            </div>
          </div>
        </div>

        {/* Right */}
        {!session.current && (
          <button
            onClick={() => setConfirmEnd(true)}
            className="flex-shrink-0 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors mt-0.5"
            style={{ borderColor: '#fecaca', color: '#9b1c1c', backgroundColor: '#fff5f5' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fee2e2')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#fff5f5')}
          >
            <LogOut size={12} strokeWidth={2} />
            {t('settings.session.endSession') || 'End'}
          </button>
        )}
      </div>

      {/* Inline confirm */}
      <AnimatePresence>
        {confirmEnd && (
          <ConfirmBanner
            message="End this session? The device will be signed out immediately."
            onConfirm={() => { setConfirmEnd(false); onEnd(session.id); }}
            onCancel={() => setConfirmEnd(false)}
          />
        )}
      </AnimatePresence>
    </li>
  );
};

// ─── Toggle switch ────────────────────────────────────────────────────────────
const Toggle = ({ value, onChange }) => (
  <button
    onClick={() => onChange(!value)}
    aria-label="Toggle"
    className="relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors duration-200"
    style={{ backgroundColor: value ? '#15803d' : '#e2ddd8' }}
  >
    <motion.span
      layout
      transition={{ type: 'spring', stiffness: 500, damping: 36 }}
      className="inline-block h-4 w-4 rounded-full bg-white shadow"
      style={{ marginLeft: value ? '22px' : '2px' }}
    />
  </button>
);

// ─── SessionSettings ──────────────────────────────────────────────────────────
const SessionSettings = () => {
  const { t } = useTranslation();

  const [behavioralTracking, setBehavioralTracking] = useState(true);
  const [activeSessions, setActiveSessions] = useState([
    { id: 'session-001', device: 'iPhone 14 Pro',  location: 'New Delhi, India', ip: '192.168.1.100', activeSince: '2026-04-18 14:30', current: true  },
    { id: 'session-002', device: 'Windows Laptop', location: 'Mumbai, India',    ip: '203.0.113.42',  activeSince: '2026-04-15 09:15', current: false },
  ]);

  // ── Logic (unchanged) ───────────────────────────────────────────────────
  const endSession = (sessionId) =>
    setActiveSessions(activeSessions.filter((s) => s.id !== sessionId));

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#c4b89a' }}>
          Settings
        </p>
        <h1 className="text-xl font-semibold" style={{ color: '#1c1917', letterSpacing: '-0.02em' }}>
          {t('settings.session.title') || 'Session Settings'}
        </h1>
        <p className="mt-0.5 text-sm" style={{ color: '#a8977a' }}>
          {t('settings.session.description') || 'Review active sessions and manage behavioural tracking.'}
        </p>
      </div>

      {/* ── Behavioural tracking toggle ── */}
      <div
        className="rounded-xl border px-5 py-4"
        style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                backgroundColor: behavioralTracking ? '#f0fdf4' : '#faf9f7',
                border:          `1px solid ${behavioralTracking ? '#bbf7d0' : '#ede9e3'}`,
              }}
            >
              {behavioralTracking
                ? <Eye  size={16} strokeWidth={1.8} style={{ color: '#15803d' }} />
                : <EyeOff size={16} strokeWidth={1.8} style={{ color: '#a8977a' }} />
              }
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: '#1c1917' }}>
                {t('settings.session.behavioralTracking') || 'Behavioural Tracking'}
              </p>
              <p className="text-xs mt-0.5 leading-snug" style={{ color: '#a8977a' }}>
                {t('settings.session.behavioralDescription') ||
                  'Monitors typing rhythm, navigation speed, and session patterns to detect fraud. No data is shared externally.'}
              </p>
              {!behavioralTracking && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs mt-1.5 font-medium"
                  style={{ color: '#b45309' }}
                >
                  Disabling reduces fraud detection accuracy.
                </motion.p>
              )}
            </div>
          </div>
          <Toggle value={behavioralTracking} onChange={setBehavioralTracking} />
        </div>
      </div>

      {/* ── Active sessions ── */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
      >
        <div
          className="flex items-center justify-between px-5 py-3 border-b"
          style={{ borderColor: '#f0ede8', backgroundColor: '#faf9f7' }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#78716c' }}>
            {t('settings.session.activeSessions') || 'Active Sessions'}
          </p>
          <span className="text-xs tabular-nums" style={{ color: '#a8977a' }}>
            {activeSessions.length} {activeSessions.length === 1 ? 'session' : 'sessions'}
          </span>
        </div>

        <ul className="divide-y" style={{ borderColor: '#f7f5f2' }}>
          <AnimatePresence>
            {activeSessions.map((session) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <SessionRow session={session} onEnd={endSession} />
              </motion.div>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      {/* ── Warning note ── */}
      <div
        className="flex items-start gap-2.5 rounded-xl border px-4 py-3"
        style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a' }}
      >
        <AlertTriangle size={14} strokeWidth={2} style={{ color: '#b45309', flexShrink: 0, marginTop: '1px' }} />
        <p className="text-xs leading-snug" style={{ color: '#78350f' }}>
          <span className="font-semibold">{t('settings.session.warningTitle') || 'Session security'}:</span>
          {' '}
          {t('settings.session.warningText') ||
            'Ending a session signs that device out immediately. If you do not recognise a session, end it and change your password.'}
        </p>
      </div>

    </div>
  );
};

export default SessionSettings;