import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  ShieldAlert,
  Clock,
  AlertTriangle,
  CheckCircle2,
  MinusCircle,
  Activity,
} from 'lucide-react';
import { fetchAuditLogs } from '../../services/api';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getRiskConfig = (classification) => {
  switch (classification) {
    case 'HIGH':
      return { bg: '#fff5f5', border: '#fecaca', text: '#7f1d1d', label: 'High Risk' };
    case 'MEDIUM':
      return { bg: '#fffbeb', border: '#fde68a', text: '#78350f', label: 'Medium Risk' };
    case 'LOW':
      return { bg: '#f0fdf4', border: '#bbf7d0', text: '#14532d', label: 'Low Risk' };
    default:
      return { bg: '#f7f5f2', border: '#ede9e3', text: '#6b7280', label: classification };
  }
};

const getDecisionConfig = (decision) => {
  switch (decision) {
    case 'BLOCK':
    case 'BLOCK_REVIEW':
      return { bg: '#fff5f5', border: '#fecaca', text: '#7f1d1d', icon: ShieldAlert,   label: decision.replace('_', ' ') };
    case 'CHALLENGE':
    case 'WARN':
      return { bg: '#fffbeb', border: '#fde68a', text: '#78350f', icon: AlertTriangle, label: decision };
    case 'APPROVE':
    case 'ALLOW':
      return { bg: '#f0fdf4', border: '#bbf7d0', text: '#14532d', icon: CheckCircle2,  label: decision };
    default:
      return { bg: '#f7f5f2', border: '#ede9e3', text: '#6b7280', icon: MinusCircle,   label: decision };
  }
};

const formatTime = (ts) =>
  new Date(ts).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true,
  });

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const SkeletonRow = () => (
  <div
    className="rounded-xl border p-4 space-y-2.5 animate-pulse"
    style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
  >
    <div className="flex gap-2">
      <div className="h-5 w-16 rounded-full" style={{ backgroundColor: '#f0ede8' }} />
      <div className="h-5 w-20 rounded-full" style={{ backgroundColor: '#f0ede8' }} />
    </div>
    <div className="h-3.5 w-2/3 rounded" style={{ backgroundColor: '#f7f5f2' }} />
    <div className="h-3 w-1/3 rounded" style={{ backgroundColor: '#f7f5f2' }} />
  </div>
);

// ─── Status banner ────────────────────────────────────────────────────────────
const StatusBanner = ({ latest }) => {
  if (!latest) return null;
  const isHigh = latest.classification === 'HIGH';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="rounded-xl border px-5 py-4 flex items-center gap-4"
      style={{
        backgroundColor: isHigh ? '#fff5f5' : '#f0fdf4',
        borderColor:     isHigh ? '#fecaca' : '#bbf7d0',
      }}
    >
      <div
        className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: isHigh ? '#fee2e2' : '#dcfce7' }}
      >
        {isHigh
          ? <ShieldAlert size={20} strokeWidth={2} style={{ color: '#9b1c1c' }} />
          : <ShieldCheck size={20} strokeWidth={2} style={{ color: '#15803d' }} />
        }
      </div>
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-semibold"
          style={{ color: isHigh ? '#7f1d1d' : '#14532d' }}
        >
          {isHigh ? 'Review Required' : 'Protection Active'}
        </p>
        <p className="text-xs mt-0.5" style={{ color: isHigh ? '#b91c1c' : '#15803d' }}>
          Last event at {new Date(latest.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
        </p>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <Activity size={13} strokeWidth={2} style={{ color: isHigh ? '#9b1c1c' : '#15803d' }} />
        <span className="text-xs font-medium tabular-nums" style={{ color: isHigh ? '#9b1c1c' : '#15803d' }}>
          Score {latest.risk_score}/100
        </span>
      </div>
    </motion.div>
  );
};

// ─── Log row ──────────────────────────────────────────────────────────────────
const LogRow = ({ log, index }) => {
  const risk     = getRiskConfig(log.classification);
  const decision = getDecisionConfig(log.decision);
  const DecisionIcon = decision.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.04, ease: 'easeOut' }}
      className="rounded-xl border px-4 py-3.5 space-y-2"
      style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
    >
      {/* Tags row */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Risk pill */}
        <span
          className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
          style={{ backgroundColor: risk.bg, borderColor: risk.border, color: risk.text }}
        >
          {risk.label}
        </span>

        {/* Decision pill */}
        <span
          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
          style={{ backgroundColor: decision.bg, borderColor: decision.border, color: decision.text }}
        >
          <DecisionIcon size={10} strokeWidth={2.5} />
          {decision.label}
        </span>
      </div>

      {/* Action */}
      <p className="text-sm font-medium" style={{ color: '#1c1917' }}>
        {log.user_action.replace(/_/g, ' ')}
      </p>

      {/* Anomalies — human-readable, no raw technical strings */}
      {log.detected_anomalies?.length > 0 && (
        <ul className="space-y-0.5">
          {log.detected_anomalies.map((a, i) => (
            <li key={i} className="flex items-start gap-1.5 text-xs" style={{ color: '#78716c' }}>
              <span className="mt-1 h-1 w-1 rounded-full flex-shrink-0" style={{ backgroundColor: '#c4b89a' }} />
              {a}
            </li>
          ))}
        </ul>
      )}

      {/* Timestamp */}
      <div className="flex items-center gap-1.5 pt-0.5">
        <Clock size={11} strokeWidth={2} style={{ color: '#c4b89a' }} />
        <span className="text-[11px]" style={{ color: '#a8977a' }}>
          {formatTime(log.timestamp)}
        </span>
      </div>
    </motion.div>
  );
};

// ─── SecurityCenter ───────────────────────────────────────────────────────────
const SecurityCenter = () => {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Fetch (unchanged logic) ─────────────────────────────────────────────
  useEffect(() => {
    const loadLogs = async () => {
      try {
        const res = await fetchAuditLogs();
        setLogs(res.data.logs || []);
      } catch (err) {
        console.error('Failed to load security logs:', err);
      } finally {
        setLoading(false);
      }
    };
    loadLogs();
  }, []);

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#c4b89a' }}>
          Protection
        </p>
        <h1
          className="text-xl font-semibold"
          style={{ color: '#1c1917', letterSpacing: '-0.02em' }}
        >
          Security Center
        </h1>
        <p className="mt-0.5 text-sm" style={{ color: '#a8977a' }}>
          Real-time transaction protection and audit visibility.
        </p>
      </div>

      {/* ── Status banner ── */}
      {loading ? (
        <div
          className="rounded-xl border px-5 py-4 flex items-center gap-3 animate-pulse"
          style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
        >
          <div className="h-10 w-10 rounded-xl flex-shrink-0" style={{ backgroundColor: '#f0ede8' }} />
          <div className="space-y-2 flex-1">
            <div className="h-3.5 w-32 rounded" style={{ backgroundColor: '#f0ede8' }} />
            <div className="h-3 w-24 rounded" style={{ backgroundColor: '#f7f5f2' }} />
          </div>
        </div>
      ) : (
        <StatusBanner latest={logs[0]} />
      )}

      {/* ── Log list ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#78716c' }}>
            Recent Security Decisions
          </h2>
          {!loading && logs.length > 0 && (
            <span className="text-xs tabular-nums" style={{ color: '#a8977a' }}>
              {logs.length} {logs.length === 1 ? 'event' : 'events'}
            </span>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => <SkeletonRow key={i} />)}
          </div>
        ) : logs.length === 0 ? (
          <div
            className="rounded-xl border px-5 py-10 text-center"
            style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
          >
            <ShieldCheck size={28} strokeWidth={1.5} style={{ color: '#c4b89a', margin: '0 auto 8px' }} />
            <p className="text-sm font-medium" style={{ color: '#78716c' }}>No recent security activity</p>
            <p className="text-xs mt-1" style={{ color: '#a8977a' }}>All clear — your session is protected.</p>
          </div>
        ) : (
          <div className="max-h-[520px] overflow-y-auto space-y-2.5 pr-0.5">
            {logs.map((log, i) => (
              <LogRow key={log.id} log={log} index={i} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default SecurityCenter;