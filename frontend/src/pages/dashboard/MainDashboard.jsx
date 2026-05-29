import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  TrendingUp,
  PiggyBank,
  Landmark,
  ArrowRight,
  AlertTriangle,
  ChevronRight,
  CircleDot,
} from 'lucide-react';

import RiskBadge from '../../components/security/RiskBadge';
import NetWorthCard from '../../components/wealth/NetWorthCard';
import GoalCard from '../../components/wealth/GoalCard';
import PortfolioChart from '../../components/wealth/PortfolioChart';
import SafetyNudgeBanner from '../../components/security/SafetyNudgeBanner';

import { wealthService } from '../../services/api';

// ─── Animation variants ───────────────────────────────────────────────────────
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.26, ease: 'easeOut', delay },
});

// ─── Section heading ──────────────────────────────────────────────────────────
const SectionHeading = ({ title, action, actionHref }) => (
  <div className="flex items-center justify-between mb-3">
    <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#78716c' }}>
      {title}
    </h2>
    {action && (
      <Link
        to={actionHref}
        className="flex items-center gap-1 text-xs font-medium transition-colors"
        style={{ color: '#9b1c1c' }}
      >
        {action}
        <ChevronRight size={12} strokeWidth={2.5} />
      </Link>
    )}
  </div>
);

// ─── Skeleton loader ──────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div
    className="rounded-xl border p-5 space-y-3 animate-pulse"
    style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
  >
    <div className="h-3 w-1/3 rounded" style={{ backgroundColor: '#f0ede8' }} />
    <div className="h-6 w-1/2 rounded" style={{ backgroundColor: '#f0ede8' }} />
    <div className="h-2 w-full rounded" style={{ backgroundColor: '#f7f5f2' }} />
  </div>
);

// ─── Security status card ─────────────────────────────────────────────────────
const SecurityStatusCard = ({ riskScore, context }) => {
  const isLow  = riskScore < 40;
  const isMid  = riskScore >= 40 && riskScore < 70;
  const isHigh = riskScore >= 70;

  const config = isHigh
    ? { bg: '#fff5f5', border: '#fecaca', icon: AlertTriangle, iconColor: '#9b1c1c', label: 'Elevated Risk Detected', labelColor: '#7f1d1d' }
    : isMid
    ? { bg: '#fffbeb', border: '#fde68a', icon: AlertTriangle, iconColor: '#b45309', label: 'Unusual Activity Noticed', labelColor: '#78350f' }
    : { bg: '#f0fdf4', border: '#bbf7d0', icon: ShieldCheck,   iconColor: '#15803d', label: 'Session Secure',          labelColor: '#14532d' };

  const Icon = config.icon;

  return (
    <motion.div
      {...fadeUp(0.1)}
      className="rounded-xl border px-5 py-4"
      style={{ backgroundColor: config.bg, borderColor: config.border }}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'rgba(255,255,255,0.7)' }}
          >
            <Icon size={18} strokeWidth={2} style={{ color: config.iconColor }} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: config.labelColor }}>
              {config.label}
            </p>
            <div className="mt-0.5">
              <RiskBadge riskScore={riskScore} context={context} />
            </div>
          </div>
        </div>
        <Link
          to="/security"
          className="flex-shrink-0 flex items-center gap-1 text-xs font-semibold transition-colors"
          style={{ color: config.iconColor }}
        >
          Details
          <ArrowRight size={12} strokeWidth={2.5} />
        </Link>
      </div>
    </motion.div>
  );
};

// ─── Summary stat card ────────────────────────────────────────────────────────
const StatCard = ({ title, amount, icon: Icon, iconBg, iconColor, delay }) => (
  <motion.div
    {...fadeUp(delay)}
    className="rounded-xl border px-5 py-4 flex items-center gap-4"
    style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
  >
    <div
      className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0"
      style={{ backgroundColor: iconBg }}
    >
      <Icon size={18} strokeWidth={1.8} style={{ color: iconColor }} />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wider truncate" style={{ color: '#a8977a' }}>
        {title}
      </p>
      <p className="mt-0.5 text-lg font-semibold tabular-nums" style={{ color: '#1c1917', letterSpacing: '-0.02em' }}>
        ₹{Number(amount).toLocaleString('en-IN')}
      </p>
    </div>
  </motion.div>
);

// ─── MainDashboard ────────────────────────────────────────────────────────────
const MainDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [userProfile] = useState({
    name: 'TEAM AMAVAS',
    netWorth: 1250000,
    savings: 450000,
    investments: 800000,
    portfolio: [
      { name: t('wealth.assets.equity'), value: 500000, total: 1250000 },
      { name: t('wealth.assets.fd'),     value: 400000, total: 1250000 },
      { name: t('wealth.assets.gold'),   value: 250000, total: 1250000 },
      { name: t('wealth.assets.cash'),   value: 100000, total: 1250000 },
    ],
  });

  const [goals, setGoals]         = useState([]);
  const [goalsLoading, setGoalsLoading] = useState(true);
  const [goalsError, setGoalsError]     = useState(null);

  const [securityContext, setSecurityContext] = useState({
    riskScore: 25,
    context: {
      anomalyType: 'legitimate_urgent_withdrawal',
      amount: '₹2,00,000',
      time: '11:00 AM',
      historicalBaseline: 'high_liquidity_user',
    },
  });

  const buildNudgeContext = (amount, payeeId) => ({ amount: amount || 0, payeeId: payeeId || 'test@upi' });

  // ── Fetch goals (unchanged logic) ───────────────────────────────────────
  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const response = await wealthService.getRecommendations('U0041', 0, 'education');
        if (response.data.suppressed) {
          setGoalsError('Recommendations temporarily unavailable.');
          return;
        }
        const mapped = (response.data.recommendations || []).map((rec, idx) => ({
          id: `rec-${idx}`,
          name: rec.product,
          targetAmount: rec.amount,
          currentAmount: 0,
          deadline: rec.tenure,
          status: 'active',
          reason: rec.reason,
          disclaimer: rec.disclaimer,
        }));
        setGoals(mapped);
      } catch (err) {
        console.error('Failed to fetch dashboard goals:', err);
        setGoalsError('Unable to load recommendations.');
      } finally {
        setGoalsLoading(false);
      }
    };
    fetchGoals();
  }, []);

  // ── Demo scenario listener (unchanged logic) ─────────────────────────────
  useEffect(() => {
    const handleDemoScenario = (event) => {
      const riskContext = event.detail.riskContext;
      const explanation =
        event.detail?.securityDecision?.explainSecurityDecision?.customerFacing ||
        event.detail?.explanation ||
        'No explanation available';
      setSecurityContext({
        riskScore: riskContext.anomalyType === 'legitimate_urgent_withdrawal' ? 25 : 85,
        context: { ...riskContext, explanation },
      });
    };
    window.addEventListener('demoScenarioChanged', handleDemoScenario);
    return () => window.removeEventListener('demoScenarioChanged', handleDemoScenario);
  }, []);

  return (
    <div className="space-y-7">

      {/* ── Page header ── */}
      <motion.div {...fadeUp(0)}>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#c4b89a' }}>
              Welcome back
            </p>
            <h1
              className="text-2xl font-semibold"
              style={{ color: '#1c1917', letterSpacing: '-0.02em' }}
            >
              {userProfile.name}
            </h1>
            <p className="mt-0.5 text-sm" style={{ color: '#a8977a' }}>
              Net worth &nbsp;
              <span className="font-semibold tabular-nums" style={{ color: '#1c1917' }}>
                ₹{Number(userProfile.netWorth).toLocaleString('en-IN')}
              </span>
            </p>
          </div>

          {/* Live session dot */}
          <div className="flex items-center gap-1.5 mb-1">
            <CircleDot size={12} strokeWidth={2} style={{ color: '#15803d' }} />
            <span className="text-xs font-medium" style={{ color: '#15803d' }}>
              Live session
            </span>
          </div>
        </div>
      </motion.div>

      {/* ── Safety nudge ── */}
      <SafetyNudgeBanner
        transactionContext={buildNudgeContext(50000, 'test@upi')}
        isVisible={true}
      />

      {/* ── Security status ── */}
      <div>
        <SectionHeading title="Security Status" action="Security Center" actionHref="/security" />
        <SecurityStatusCard
          riskScore={securityContext.riskScore}
          context={securityContext.context}
        />
      </div>

      {/* ── Wealth summary ── */}
      <div>
        <SectionHeading title="Wealth Summary" action="All Goals" actionHref="/wealth/goals" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard
            title={t('wealth.cards.savings') || 'Savings'}
            amount={userProfile.savings}
            icon={PiggyBank}
            iconBg="#fef9ec"
            iconColor="#c8a21a"
            delay={0.08}
          />
          <StatCard
            title={t('wealth.cards.investments') || 'Investments'}
            amount={userProfile.investments}
            icon={TrendingUp}
            iconBg="#f0fdf4"
            iconColor="#15803d"
            delay={0.12}
          />
          <StatCard
            title={t('wealth.cards.netWorth') || 'Net Worth'}
            amount={userProfile.netWorth}
            icon={Landmark}
            iconBg="#fff5f5"
            iconColor="#9b1c1c"
            delay={0.16}
          />
        </div>
      </div>

      {/* ── Portfolio chart ── */}
      <motion.div {...fadeUp(0.18)}>
        <SectionHeading title="Portfolio Allocation" />
        <div
          className="rounded-xl border overflow-hidden"
          style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
        >
          <PortfolioChart data={userProfile.portfolio} />
        </div>
      </motion.div>

      {/* ── AI Recommendations / Goals ── */}
      <div>
        <SectionHeading title="AI Recommendations" action="View All" actionHref="/wealth/goals" />

        {goalsLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : goalsError ? (
          <div
            className="rounded-xl border px-5 py-4 flex items-center gap-2.5"
            style={{ borderColor: '#fde68a', backgroundColor: '#fffbeb' }}
          >
            <AlertTriangle size={15} strokeWidth={2} style={{ color: '#b45309', flexShrink: 0 }} />
            <p className="text-sm" style={{ color: '#78350f' }}>{goalsError}</p>
          </div>
        ) : goals.length === 0 ? (
          <div
            className="rounded-xl border px-5 py-8 text-center"
            style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
          >
            <p className="text-sm" style={{ color: '#a8977a' }}>
              No recommendations available at this time.
            </p>
          </div>
        ) : (
          <motion.div
            {...fadeUp(0.2)}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {goals.slice(0, 2).map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </motion.div>
        )}

        {/* Explainability disclaimer */}
        <p className="mt-3 text-[11px] text-center" style={{ color: '#c4b89a' }}>
          Suggestions are based on your savings pattern and recent activity. No guaranteed returns. Simulation only.
        </p>
      </div>

    </div>
  );
};

export default MainDashboard;