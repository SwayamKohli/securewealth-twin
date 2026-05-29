import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ListFilter,
  Download,
  ShieldCheck,
  Clock,
  Lock,
  AlertTriangle,
  CheckCircle2,
  MinusCircle,
  ChevronDown,
} from 'lucide-react';
import { fetchAuditLogs } from '../../services/api';

// ─── Helpers (logic unchanged) ────────────────────────────────────────────────
const formatTime = (ts) =>
  new Date(ts).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });

const getAnomalyText = (log) => {
  if (!log.detected_anomalies?.length) return 'None detected';
  return log.detected_anomalies[0];
};

// ─── Risk config ──────────────────────────────────────────────────────────────
const riskConfig = (score) => {
  if (score >= 71) return { bg: '#fff5f5', border: '#fecaca', text: '#7f1d1d', label: `${score} · High`   };
  if (score >= 31) return { bg: '#fffbeb', border: '#fde68a', text: '#78350f', label: `${score} · Medium` };
  return               { bg: '#f0fdf4', border: '#bbf7d0', text: '#14532d', label: `${score} · Low`    };
};

const decisionConfig = (decision) => {
  if (decision.includes('BLOCK'))     return { icon: AlertTriangle, text: '#7f1d1d', bg: '#fff5f5', border: '#fecaca' };
  if (decision.includes('CHALLENGE')) return { icon: AlertTriangle, text: '#78350f', bg: '#fffbeb', border: '#fde68a' };
  if (decision === 'ALLOW' || decision === 'APPROVE')
                                      return { icon: CheckCircle2,  text: '#14532d', bg: '#f0fdf4', border: '#bbf7d0' };
  return                              { icon: MinusCircle,   text: '#6b7280', bg: '#f7f5f2', border: '#ede9e3' };
};

// ─── Pill ─────────────────────────────────────────────────────────────────────
const Pill = ({ label, bg, border, text, icon: Icon }) => (
  <span
    className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap"
    style={{ backgroundColor: bg, borderColor: border, color: text }}
  >
    {Icon && <Icon size={10} strokeWidth={2.5} />}
    {label}
  </span>
);

// ─── Skeleton row ─────────────────────────────────────────────────────────────
const SkeletonRow = () => (
  <tr className="animate-pulse border-t" style={{ borderColor: '#f0ede8' }}>
    {[140, 120, 160, 60, 80].map((w, i) => (
      <td key={i} className="px-4 py-3">
        <div className="h-3 rounded" style={{ width: w, backgroundColor: '#f0ede8' }} />
      </td>
    ))}
  </tr>
);

// ─── Filter options ───────────────────────────────────────────────────────────
const FILTERS = [
  { value: 'all',    label: 'All Events' },
  { value: 'otp',    label: 'OTP'        },
  { value: 'device', label: 'Device'     },
  { value: 'round',  label: 'Round Amt'  },
];

// ─── JudgeAuditDashboard ──────────────────────────────────────────────────────
const JudgeAuditDashboard = () => {
  const [auditLogs,    setAuditLogs]    = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [filter,       setFilter]       = useState('all');
  const [loading,      setLoading]      = useState(true);

  // ── Fetch (unchanged) ───────────────────────────────────────────────────
  useEffect(() => {
    const loadLogs = async () => {
      try {
        const response = await fetchAuditLogs();
        setAuditLogs(response.data.logs || []);
      } catch (error) {
        console.error('Failed to fetch audit logs:', error);
        setAuditLogs([]);
      } finally {
        setLoading(false);
      }
    };
    loadLogs();
  }, []);

  // ── Filter (unchanged) ──────────────────────────────────────────────────
  useEffect(() => {
    if (filter === 'all') {
      setFilteredLogs(auditLogs);
    } else {
      setFilteredLogs(
        auditLogs.filter((log) =>
          (log.detected_anomalies || []).join(' ').toLowerCase().includes(filter)
        )
      );
    }
  }, [filter, auditLogs]);

  // ── Export (unchanged trigger, no logic added) ──────────────────────────
  const handleExport = () => {
    const csv = [
      ['Timestamp', 'Action', 'Anomaly', 'Risk Score', 'Decision'],
      ...filteredLogs.map((log) => [
        formatTime(log.timestamp),
        log.user_action,
        getAnomalyText(log),
        log.risk_score,
        log.decision,
      ]),
    ]
      .map((r) => r.join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `psb-audit-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#c4b89a' }}>
            Compliance
          </p>
          <h1
            className="text-xl font-semibold"
            style={{ color: '#1c1917', letterSpacing: '-0.02em' }}
          >
            Immutable Audit Trail
          </h1>
          <p className="mt-0.5 text-sm" style={{ color: '#a8977a' }}>
            PSB Suraksha Manthan — tamper-evident security log.
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={handleExport}
          className="flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold flex-shrink-0 transition-colors"
          style={{
            backgroundColor: '#ffffff',
            borderColor:     '#ede9e3',
            color:           '#1c1917',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f7f5f2')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ffffff')}
        >
          <Download size={13} strokeWidth={2} />
          Export CSV
        </motion.button>
      </div>

      {/* ── Summary strip ── */}
      {!loading && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-3 gap-3"
        >
          {[
            { label: 'Total Events',  value: auditLogs.length,                                                   icon: Clock       },
            { label: 'High Risk',     value: auditLogs.filter((l) => l.risk_score >= 71).length,                 icon: AlertTriangle },
            { label: 'Blocked',       value: auditLogs.filter((l) => l.decision?.includes('BLOCK')).length,      icon: ShieldCheck  },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-xl border px-4 py-3 flex items-center gap-3"
              style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
            >
              <Icon size={15} strokeWidth={1.8} style={{ color: '#c4b89a', flexShrink: 0 }} />
              <div>
                <p className="text-xs" style={{ color: '#a8977a' }}>{label}</p>
                <p className="text-lg font-semibold tabular-nums" style={{ color: '#1c1917' }}>{value}</p>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* ── Main table card ── */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
      >
        {/* Filter bar */}
        <div
          className="flex items-center gap-3 px-4 py-3 border-b"
          style={{ borderColor: '#f0ede8', backgroundColor: '#faf9f7' }}
        >
          <ListFilter size={14} strokeWidth={2} style={{ color: '#a8977a' }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#78716c' }}>
            Filter
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className="rounded-full border px-3 py-0.5 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: filter === value ? '#1c1917' : 'transparent',
                  borderColor:     filter === value ? '#1c1917' : '#e2ddd8',
                  color:           filter === value ? '#ffffff'  : '#78716c',
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {!loading && (
            <span className="ml-auto text-xs tabular-nums" style={{ color: '#a8977a' }}>
              {filteredLogs.length} {filteredLogs.length === 1 ? 'record' : 'records'}
            </span>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: '#faf9f7', borderBottom: '1px solid #f0ede8' }}>
                {['Timestamp', 'Action', 'Anomaly Detected', 'Risk Score', 'Decision'].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: '#a8977a' }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center">
                    <ShieldCheck size={24} strokeWidth={1.5} style={{ color: '#c4b89a', margin: '0 auto 6px' }} />
                    <p className="text-sm" style={{ color: '#a8977a' }}>No records match this filter.</p>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, i) => {
                  const risk     = riskConfig(log.risk_score);
                  const decision = decisionConfig(log.decision);
                  return (
                    <motion.tr
                      key={log.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15, delay: i * 0.02 }}
                      className="border-t"
                      style={{ borderColor: '#f7f5f2' }}
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock size={12} strokeWidth={2} style={{ color: '#c4b89a', flexShrink: 0 }} />
                          <span className="text-xs tabular-nums" style={{ color: '#78716c' }}>
                            {formatTime(log.timestamp)}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <span className="text-xs font-medium" style={{ color: '#1c1917' }}>
                          {log.user_action.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td className="px-4 py-3 max-w-[200px]">
                        <span className="text-xs" style={{ color: '#78716c' }}>
                          {getAnomalyText(log)}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <Pill
                          label={risk.label}
                          bg={risk.bg}
                          border={risk.border}
                          text={risk.text}
                        />
                      </td>

                      <td className="px-4 py-3">
                        <Pill
                          label={log.decision}
                          bg={decision.bg}
                          border={decision.border}
                          text={decision.text}
                          icon={decision.icon}
                        />
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Compliance footer */}
        <div
          className="flex items-center gap-2.5 px-4 py-3 border-t"
          style={{ borderColor: '#f0ede8', backgroundColor: '#faf9f7' }}
        >
          <Lock size={12} strokeWidth={2} style={{ color: '#c4b89a' }} />
          <p className="text-xs" style={{ color: '#a8977a' }}>
            Immutable audit trail — tamper-evident, RBI-aligned. Simulation only. Not financial advice.
          </p>
        </div>
      </div>

    </div>
  );
};

export default JudgeAuditDashboard;