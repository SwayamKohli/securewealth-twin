import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Target, AlertTriangle, ShieldAlert } from 'lucide-react';
import GoalCard from '../../components/wealth/GoalCard';
import { wealthService } from '../../services/api';

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const SkeletonGoal = () => (
  <div
    className="rounded-xl border px-5 py-4 space-y-4 animate-pulse"
    style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
  >
    <div className="space-y-1.5">
      <div className="h-3.5 w-1/2 rounded" style={{ backgroundColor: '#f0ede8' }} />
      <div className="h-3 w-1/3 rounded" style={{ backgroundColor: '#f7f5f2' }} />
    </div>
    <div className="space-y-1.5">
      <div className="flex justify-between">
        <div className="h-3 w-12 rounded" style={{ backgroundColor: '#f7f5f2' }} />
        <div className="h-3 w-8 rounded" style={{ backgroundColor: '#f7f5f2' }} />
      </div>
      <div className="h-1.5 w-full rounded-full" style={{ backgroundColor: '#f0ede8' }} />
    </div>
    <div className="h-3 w-2/5 rounded" style={{ backgroundColor: '#f7f5f2' }} />
    <div className="h-10 w-full rounded-lg" style={{ backgroundColor: '#fef9ec' }} />
  </div>
);

// ─── WealthGoals ──────────────────────────────────────────────────────────────
const WealthGoals = () => {
  const [goals, setGoals]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [suppressed, setSuppressed] = useState(false);

  // ── Fetch (unchanged logic) ─────────────────────────────────────────────
  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const response = await wealthService.getRecommendations('U0041', 0, 'education');

        if (response.data?.suppressed) {
          setSuppressed(true);
          return;
        }

        const mappedGoals = (response.data?.recommendations || []).map((rec, idx) => ({
          id:            `rec-${idx}`,
          name:          rec.product,
          targetAmount:  rec.amount * 12,
          currentAmount: 0,
          deadline:      rec.tenure,
          status:        'active',
          reason:        rec.reason,
          disclaimer:    rec.disclaimer,
        }));

        setGoals(mappedGoals);
      } catch (err) {
        console.error('Failed to fetch wealth goals:', err);
        setError('Unable to load recommendations. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchGoals();
  }, []);

  // ── Loading state ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#c4b89a' }}>
            Wealth
          </p>
          <h1 className="text-xl font-semibold" style={{ color: '#1c1917', letterSpacing: '-0.02em' }}>
            Your Financial Goals
          </h1>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => <SkeletonGoal key={i} />)}
        </div>
      </div>
    );
  }

  // ── Security-suppressed state ────────────────────────────────────────────
  if (suppressed) {
    return (
      <div className="space-y-6">
        <PageHeader />
        <div
          className="flex items-start gap-3 rounded-xl border px-5 py-4"
          style={{ backgroundColor: '#fff5f5', borderColor: '#fecaca' }}
        >
          <ShieldAlert size={18} strokeWidth={2} style={{ color: '#9b1c1c', flexShrink: 0, marginTop: '1px' }} />
          <div>
            <p className="text-sm font-semibold" style={{ color: '#7f1d1d' }}>
              Recommendations paused
            </p>
            <p className="mt-0.5 text-xs" style={{ color: '#b91c1c' }}>
              Investment advice is temporarily paused due to a security review on your account.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Fetch error state ────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader />
        <div
          className="flex items-start gap-3 rounded-xl border px-5 py-4"
          style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a' }}
        >
          <AlertTriangle size={18} strokeWidth={2} style={{ color: '#b45309', flexShrink: 0, marginTop: '1px' }} />
          <p className="text-sm" style={{ color: '#78350f' }}>{error}</p>
        </div>
      </div>
    );
  }

  // ── Main render ──────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <PageHeader count={goals.length} />

      {goals.length === 0 ? (
        <div
          className="rounded-xl border px-5 py-12 text-center"
          style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
        >
          <Target size={28} strokeWidth={1.5} style={{ color: '#c4b89a', margin: '0 auto 8px' }} />
          <p className="text-sm font-medium" style={{ color: '#78716c' }}>
            No personalised recommendations yet.
          </p>
          <p className="mt-1 text-xs" style={{ color: '#a8977a' }}>
            Continue using the platform to build your behavioural profile.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {goals.map((goal, i) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: i * 0.06, ease: 'easeOut' }}
              >
                <GoalCard goal={goal} />
              </motion.div>
            ))}
          </div>

          <p className="text-[11px] text-center" style={{ color: '#c4b89a' }}>
            Suggestions based on your savings pattern and recent deposits. No guaranteed returns. Simulation only.
          </p>
        </>
      )}
    </div>
  );
};

// ─── Page header (shared across states) ──────────────────────────────────────
const PageHeader = ({ count }) => (
  <div className="flex items-end justify-between">
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#c4b89a' }}>
        Wealth
      </p>
      <h1 className="text-xl font-semibold" style={{ color: '#1c1917', letterSpacing: '-0.02em' }}>
        Your Financial Goals
      </h1>
      <p className="mt-0.5 text-sm" style={{ color: '#a8977a' }}>
        Track progress toward your wealth objectives.
      </p>
    </div>
    {count > 0 && (
      <span className="text-xs tabular-nums mb-1" style={{ color: '#a8977a' }}>
        {count} {count === 1 ? 'goal' : 'goals'}
      </span>
    )}
  </div>
);

export default WealthGoals;