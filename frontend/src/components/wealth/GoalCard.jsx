import React from 'react';
import { CheckCircle2, BarChart3, Info } from 'lucide-react';

// ─── GoalCard ─────────────────────────────────────────────────────────────────
const GoalCard = ({ goal }) => {
  const {
    name,
    targetAmount,
    currentAmount,
    deadline,
    status,
    reason,
    disclaimer,
  } = goal;

  const progress  = targetAmount > 0
    ? Math.min(100, (currentAmount / targetAmount) * 100)
    : 0;
  const remaining = Math.max(targetAmount - currentAmount, 0);
  const isComplete = status === 'completed';

  // Progress bar color based on progress level
  const barColor =
    progress >= 75 ? '#15803d' :
    progress >= 40 ? '#c8a21a' :
    '#9b1c1c';

  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
    >
      <div className="px-5 py-4 space-y-4">

        {/* ── Header ── */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3
              className="text-sm font-semibold leading-snug"
              style={{ color: '#1c1917' }}
            >
              {name}
            </h3>
            <p className="mt-0.5 text-xs" style={{ color: '#a8977a' }}>
              Target ₹{Number(targetAmount).toLocaleString('en-IN')}
              {deadline ? ` · ${deadline}` : ''}
            </p>
          </div>

          {isComplete && (
            <CheckCircle2
              size={18}
              strokeWidth={2}
              style={{ color: '#15803d', flexShrink: 0, marginTop: '1px' }}
            />
          )}
        </div>

        {/* ── Progress bar ── */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: '#78716c' }}>
              Progress
            </span>
            <span className="text-xs font-semibold tabular-nums" style={{ color: '#1c1917' }}>
              {Math.round(progress)}%
            </span>
          </div>

          <div
            className="w-full rounded-full overflow-hidden"
            style={{ height: '6px', backgroundColor: '#f0ede8' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, backgroundColor: barColor }}
            />
          </div>
        </div>

        {/* ── Remaining ── */}
        <div className="flex items-center gap-1.5">
          <BarChart3 size={13} strokeWidth={2} style={{ color: '#c4b89a' }} />
          <span className="text-xs" style={{ color: '#78716c' }}>
            Remaining &nbsp;
            <span className="font-semibold tabular-nums" style={{ color: '#1c1917' }}>
              ₹{Number(remaining).toLocaleString('en-IN')}
            </span>
          </span>
        </div>

        {/* ── AI Reason (explainability) ── */}
        {reason && (
          <div
            className="flex items-start gap-2 rounded-lg border px-3 py-2.5"
            style={{ backgroundColor: '#fef9ec', borderColor: '#fde68a' }}
          >
            <Info size={13} strokeWidth={2} style={{ color: '#b45309', marginTop: '1px', flexShrink: 0 }} />
            <p className="text-xs leading-snug" style={{ color: '#78350f' }}>
              {reason}
            </p>
          </div>
        )}

        {/* ── Disclaimer ── */}
        {disclaimer && (
          <p className="text-[11px] italic" style={{ color: '#c4b89a' }}>
            {disclaimer}
          </p>
        )}
      </div>
    </div>
  );
};

export default GoalCard;