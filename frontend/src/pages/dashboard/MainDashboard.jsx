import React, { useState, useEffect } from 'react';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import RiskBadge from '../../components/security/RiskBadge';
import NetWorthCard from '../../components/wealth/NetWorthCard';
import GoalCard from '../../components/wealth/GoalCard';
import PortfolioChart from '../../components/wealth/PortfolioChart';
import SafetyNudgeBanner from '../../components/security/SafetyNudgeBanner';

import { wealthService } from '../../services/api';

const MainDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [userProfile, setUserProfile] = useState({
    name: 'TEAM AMAVAS',
    netWorth: 1250000,
    savings: 450000,
    investments: 800000,
    portfolio: [
      { name: t('wealth.assets.equity'), value: 500000, total: 1250000 },
      { name: t('wealth.assets.fd'), value: 400000, total: 1250000 },
      { name: t('wealth.assets.gold'), value: 250000, total: 1250000 },
      { name: t('wealth.assets.cash'), value: 100000, total: 1250000 }
    ]
  });

  const [goals, setGoals] = useState([]);
  const [goalsError, setGoalsError] = useState(null);

  const [securityContext, setSecurityContext] = useState({
    riskScore: 25,
    context: {
      anomalyType: 'legitimate_urgent_withdrawal',
      amount: '₹2,00,000',
      time: '11:00 AM',
      historicalBaseline: 'high_liquidity_user'
    }
  });

  const buildNudgeContext = (amount, payeeId) => ({
    amount: amount || 0,
    payeeId: payeeId || 'test@upi'
  });

  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const userId = 'U0041';
        const riskScore = 0;

        const response = await wealthService.getRecommendations(
          userId,
          riskScore,
          'education'
        );

        if (response.data.suppressed) {
          setGoalsError('Recommendations temporarily unavailable');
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
          disclaimer: rec.disclaimer
        }));

        setGoals(mapped);

      } catch (err) {
        console.error('Failed to fetch dashboard goals:', err);
        setGoalsError('Unable to load recommendations');
      }
    };

    fetchGoals();
  }, []);

  useEffect(() => {
    const handleDemoScenario = (event) => {
      const riskContext = event.detail.riskContext;

      const explanation =
        event.detail?.securityDecision?.explainSecurityDecision?.customerFacing ||
        event.detail?.explanation ||
        'No explanation available';

      const updatedContext = {
        ...riskContext,
        explanation
      };

      setSecurityContext({
        riskScore: riskContext.anomalyType === 'legitimate_urgent_withdrawal' ? 25 : 85,
        context: updatedContext
      });
    };

    window.addEventListener('demoScenarioChanged', handleDemoScenario);
    return () => window.removeEventListener('demoScenarioChanged', handleDemoScenario);
  }, []);

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {t('common.welcome', { name: userProfile.name })}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {t('dashboard.netWorth', { amount: userProfile.netWorth.toLocaleString() })}
        </p>
      </div>

      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ShieldCheckIcon className="h-6 w-6 text-blue-600" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">
                {t('dashboard.securityStatus')}
              </h3>

              <RiskBadge
                riskScore={securityContext.riskScore}
                context={securityContext.context}
              />
            </div>
          </div>

          <Link to="/security" className="text-sm text-blue-600">
            {t('dashboard.viewDetails')}
          </Link>
        </div>
      </div>

      {/* Safety Nudge */}
      <SafetyNudgeBanner
        transactionContext={buildNudgeContext(50000, 'test@upi')}
        isVisible={true}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <NetWorthCard title={t('wealth.cards.savings')} amount={userProfile.savings} />
        <NetWorthCard title={t('wealth.cards.investments')} amount={userProfile.investments} />
        <NetWorthCard title={t('wealth.cards.netWorth')} amount={userProfile.netWorth} />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {t('wealth.goals.title')}
        </h2>

        {goalsError ? (
          <div className="text-red-600 text-sm">{goalsError}</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {goals.slice(0, 2).map(goal => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        )}
      </div>

      <PortfolioChart data={userProfile.portfolio} />

    </div>
  );
};

export default MainDashboard;