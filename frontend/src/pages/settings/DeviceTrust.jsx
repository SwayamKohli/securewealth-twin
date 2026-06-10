import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Smartphone,
  ShieldCheck,
  ShieldOff,
  XCircle,
  Info,
  CheckCircle2,
  Monitor,
} from 'lucide-react';

// ─── Device icon by name ──────────────────────────────────────────────────────
const DeviceIcon = ({ name, trusted }) => {
  const isDesktop = /laptop|desktop|windows|mac/i.test(name);
  const Icon      = isDesktop ? Monitor : Smartphone;
  return (
    <div
      className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0"
      style={{
        backgroundColor: trusted ? '#f0fdf4' : '#fff5f5',
        border:          `1px solid ${trusted ? '#bbf7d0' : '#fecaca'}`,
      }}
    >
      <Icon size={17} strokeWidth={1.8} style={{ color: trusted ? '#15803d' : '#9b1c1c' }} />
    </div>
  );
};

// ─── Confirm dialog (replaces window.confirm) ─────────────────────────────────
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
          className="rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
          style={{ borderColor: '#e2ddd8', color: '#6b7280', backgroundColor: '#ffffff' }}
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="rounded-md px-2.5 py-1 text-xs font-semibold text-white"
          style={{ backgroundColor: '#9b1c1c' }}
        >
          Confirm
        </button>
      </div>
    </div>
  </motion.div>
);

// ─── Device row ───────────────────────────────────────────────────────────────
const DeviceRow = ({ device, onToggleTrust, onRevoke }) => {
  const { t }                             = useTranslation();
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  return (
    <li className="px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Left — icon + info */}
        <div className="flex items-center gap-3 min-w-0">
          <DeviceIcon name={device.name} trusted={device.trusted} />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-medium truncate" style={{ color: '#1c1917' }}>
                {device.name}
              </p>
              {device.current && (
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold flex-shrink-0"
                  style={{ backgroundColor: '#fef9ec', borderColor: '#fde68a', color: '#78350f' }}
                >
                  <CheckCircle2 size={10} strokeWidth={2.5} />
                  {t('settings.deviceTrust.current') || 'This device'}
                </span>
              )}
            </div>
            <p className="text-xs mt-0.5" style={{ color: '#a8977a' }}>
              Last active {device.lastActive}
              {!device.current && (
                <span style={{ color: '#c4b89a' }}> · Inactive</span>
              )}
            </p>
          </div>
        </div>

        {/* Right — actions */}
        {!device.current && (
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => onToggleTrust(device.id)}
              className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: device.trusted ? '#f0fdf4' : '#fff5f5',
                borderColor:     device.trusted ? '#bbf7d0' : '#fecaca',
                color:           device.trusted ? '#14532d' : '#7f1d1d',
              }}
            >
              {device.trusted
                ? <><ShieldCheck size={12} strokeWidth={2} />{t('common.protected') || 'Trusted'}</>
                : <><ShieldOff   size={12} strokeWidth={2} />{t('settings.deviceTrust.untrusted') || 'Untrusted'}</>
              }
            </button>
            <button
              onClick={() => setConfirmRevoke(true)}
              className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{ borderColor: '#e2ddd8', color: '#6b7280', backgroundColor: '#ffffff' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f7f5f2')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ffffff')}
            >
              <XCircle size={12} strokeWidth={2} />
              {t('settings.deviceTrust.revoke') || 'Revoke'}
            </button>
          </div>
        )}
      </div>

      {/* Inline confirm */}
      <AnimatePresence>
        {confirmRevoke && (
          <ConfirmBanner
            message="Remove this device from your trusted list? It will need to be re-verified on next login."
            onConfirm={() => { setConfirmRevoke(false); onRevoke(device.id); }}
            onCancel={() => setConfirmRevoke(false)}
          />
        )}
      </AnimatePresence>
    </li>
  );
};

// ─── DeviceTrust ──────────────────────────────────────────────────────────────
const DeviceTrust = () => {
  const { t } = useTranslation();

  const [devices, setDevices] = useState([
    { id: 'device-001', name: 'iPhone 14 Pro',    lastActive: '2026-04-18 14:30', trusted: true,  current: true  },
    { id: 'device-002', name: 'Windows Laptop',   lastActive: '2026-04-15 09:15', trusted: true,  current: false },
    { id: 'device-003', name: 'Unknown Android',  lastActive: '2026-04-10 22:45', trusted: false, current: false },
  ]);

  // ── Logic (unchanged) ───────────────────────────────────────────────────
  const toggleTrust = (deviceId) =>
    setDevices(devices.map((d) => d.id === deviceId ? { ...d, trusted: !d.trusted } : d));

  const revokeAccess = (deviceId) =>
    setDevices(devices.filter((d) => d.id !== deviceId));

  const trustedCount   = devices.filter((d) => d.trusted).length;
  const untrustedCount = devices.filter((d) => !d.trusted).length;

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#c4b89a' }}>
          Settings
        </p>
        <h1 className="text-xl font-semibold" style={{ color: '#1c1917', letterSpacing: '-0.02em' }}>
          {t('settings.deviceTrust.title') || 'Device Trust'}
        </h1>
        <p className="mt-0.5 text-sm" style={{ color: '#a8977a' }}>
          {t('settings.deviceTrust.description') || 'Manage which devices are authorised to access your account.'}
        </p>
      </div>

      {/* ── Summary strip ── */}
      <div className="grid grid-cols-2 gap-3">
        <div
          className="rounded-xl border px-4 py-3 flex items-center gap-3"
          style={{ borderColor: '#bbf7d0', backgroundColor: '#f0fdf4' }}
        >
          <ShieldCheck size={16} strokeWidth={2} style={{ color: '#15803d' }} />
          <div>
            <p className="text-xs" style={{ color: '#166534' }}>Trusted Devices</p>
            <p className="text-lg font-semibold tabular-nums" style={{ color: '#14532d' }}>{trustedCount}</p>
          </div>
        </div>
        <div
          className="rounded-xl border px-4 py-3 flex items-center gap-3"
          style={{ borderColor: '#fecaca', backgroundColor: '#fff5f5' }}
        >
          <ShieldOff size={16} strokeWidth={2} style={{ color: '#9b1c1c' }} />
          <div>
            <p className="text-xs" style={{ color: '#991b1b' }}>Untrusted</p>
            <p className="text-lg font-semibold tabular-nums" style={{ color: '#7f1d1d' }}>{untrustedCount}</p>
          </div>
        </div>
      </div>

      {/* ── Device list ── */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
      >
        <div
          className="px-5 py-3 border-b"
          style={{ borderColor: '#f0ede8', backgroundColor: '#faf9f7' }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#78716c' }}>
            Recognised Devices
          </p>
        </div>
        <ul className="divide-y" style={{ borderColor: '#f7f5f2' }}>
          <AnimatePresence>
            {devices.map((device) => (
              <motion.div
                key={device.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <DeviceRow
                  device={device}
                  onToggleTrust={toggleTrust}
                  onRevoke={revokeAccess}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      {/* ── Info note ── */}
      <div
        className="flex items-start gap-2.5 rounded-xl border px-4 py-3"
        style={{ backgroundColor: '#fef9ec', borderColor: '#fde68a' }}
      >
        <Info size={14} strokeWidth={2} style={{ color: '#b45309', flexShrink: 0, marginTop: '1px' }} />
        <p className="text-xs leading-snug" style={{ color: '#78350f' }}>
          <span className="font-semibold">{t('settings.deviceTrust.infoTitle') || 'Device binding'}:</span>
          {' '}
          {t('settings.deviceTrust.infoText') || 'Trusted devices skip re-verification on login. Revoke access immediately if you lose a device or notice unfamiliar activity.'}
        </p>
      </div>

    </div>
  );
};

export default DeviceTrust;