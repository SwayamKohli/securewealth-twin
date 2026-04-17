import React, { useState, useEffect } from 'react';
import { ShieldCheckIcon, ArrowTrendingUpIcon, ClockIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Components
import RiskBadge from '../../components/security/RiskBadge';
import NetWorthCard from '../../components/wealth/NetWorthCard';
import GoalCard from '../../components/wealth/GoalCard';
import PortfolioChart from '../../components/wealth/PortfolioChart';

const MainDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // State for user profile and security context
  const [userProfile, setUserProfile] = useState({
    name: 'Rajesh Kumar',
    netWorth: 1250000,
    savings: 450000,
    investments: 800000,
    goals: [
      { 
        id: 'goal-1', 
        name: t('wealth.goals.education'), 
        targetAmount: 2000000, 
        currentAmount: 750000, 
        deadline: 'Dec 2028', 
        status: 'active' 
      },
      { 
        id: 'goal-2', 
        name: t('wealth.goals.home'), 
        targetAmount: 5000000, 
        currentAmount: 1200000, 
        deadline: 'Jun 2030', 
        status: 'active' 
      }
    ],
    portfolio: [
      { name: t('wealth.assets.equity'), value: 500000, total: 1250000 },
      { name: t('wealth.assets.fd'), value: 400000, total: 1250000 },
      { name: t('wealth.assets.gold'), value: 250000, total: 1250000 },
      { name: t('wealth.assets.cash'), value: 100000, total: 1250000 }
    ]
  });

  const [securityContext, setSecurityContext] = useState({
    riskScore: 25, // Default: Low risk
    context: {
      anomalyType: 'legitimate_urgent_withdrawal',
      amount: '₹2,00,000',
      time: '11:00 AM',
      historicalBaseline: 'high_liquidity_user'
    }
  });

  // Listen for demo scenario changes from DemoModeToggle
  useEffect(() => {
    const handleDemoScenario = (event) => {
      setSecurityContext({
        riskScore: event.detail.riskContext.anomalyType === 'legitimate_urgent_withdrawal' ? 25 : 85,
        context: event.detail.riskContext
      });
    };

    window.addEventListener('demoScenarioChanged', handleDemoScenario);
    return () => window.removeEventListener('demoScenarioChanged', handleDemoScenario);
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {t('common.welcome', { name: userProfile.name })}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {t('common.netWorth', { amount: userProfile.netWorth.toLocaleString() })}
        </p>
      </div>

      {/* Security Status Banner */}
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ShieldCheckIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">{t('common.securityStatus')}</h3>
              <RiskBadge 
                riskScore={securityContext.riskScore}
                context={securityContext.context}
              />
            </div>
          </div>
          <Link
            to="/security"
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            {t('common.viewDetails')}
          </Link>
        </div>
      </div>

      {/* Net Worth Overview */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <NetWorthCard 
          title={t('wealth.cards.savings')} 
          amount={userProfile.savings} 
        />
        <NetWorthCard 
          title={t('wealth.cards.investments')} 
          amount={userProfile.investments} 
        />
        <NetWorthCard 
          title={t('wealth.cards.netWorth')} 
          amount={userProfile.netWorth} 
          change={2.5} 
          changeType="positive" 
        />
      </div>

      {/* Goals Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">{t('wealth.goals.title')}</h2>
          <Link to="/wealth/goals" className="text-sm text-blue-600 hover:text-blue-800">
            {t('common.viewAll')}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {userProfile.goals.map(goal => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      </div>

      {/* Portfolio Chart */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('wealth.portfolio.title')}</h2>
        <PortfolioChart data={userProfile.portfolio} />
      </div>

      {/* Trust Message */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <p className="text-sm text-gray-700">
          <strong>{t('common.trustMessage')}</strong>
        </p>
      </div>
    </div>
  );
};

export default MainDashboard;