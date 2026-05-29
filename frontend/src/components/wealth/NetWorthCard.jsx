import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

// ─── NetWorthCard ─────────────────────────────────────────────────────────────
const NetWorthCard = ({ title, amount, change, changeType }) => {
  const isPositive = changeType === 'positive';
  const hasChange  = change !== undefined && change !== null;

  return (
    <div
      className="rounded-xl border px-5 py-4"
      style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
    >
      <p
        className="text-xs font-semibold uppercase tracking-wider truncate"
        style={{ color: '#a8977a' }}
      >
        {title}
      </p>

      <p
        className="mt-2 text-xl font-semibold tabular-nums"
        style={{ color: '#1c1917', letterSpacing: '-0.02em' }}
      >
        ₹{Number(amount).toLocaleString('en-IN')}
      </p>

      {hasChange && (
        <div className="mt-1.5 flex items-center gap-1">
          {isPositive
            ? <TrendingUp  size={13} strokeWidth={2} style={{ color: '#15803d' }} />
            : <TrendingDown size={13} strokeWidth={2} style={{ color: '#9b1c1c' }} />
          }
          <span
            className="text-xs font-medium"
            style={{ color: isPositive ? '#15803d' : '#9b1c1c' }}
          >
            {isPositive ? '+' : ''}{change}%
          </span>
        </div>
      )}
    </div>
  );
};

export default NetWorthCard;