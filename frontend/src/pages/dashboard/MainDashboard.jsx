// frontend/src/pages/dashboard/MainDashboard.jsx
import React, { useState, useEffect } from 'react';
import { ShieldCheckIcon, ArrowTrendingUpIcon, ClockIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';
import RiskBadge from '../../components/security/RiskBadge';
import AdaptiveInterventionModal from '../../components/security/AdaptiveInterventionModal';

const MainDashboard = () => {
  const { t } = useTranslation();

  // Mock user data
  const [userProfile, setUserProfile] = useState({
    name: 'Rajesh Kumar',
    netWorth: 1250000,
    savings: 450000,
    investments: 800000,
    securityStatus: {
      riskScore: 85,
      context: {
        anomalyType: 'round_number_night_owl',
        amount: '₹50,000',
        time: '2:15 AM',
        historicalBaseline: 'non_round_7am_10pm'
      }
    }
  });

  const [showInterventionModal, setShowInterventionModal] = useState(false);

  useEffect(() => {
    if (userProfile.securityStatus.riskScore >= 71) {
      const timer = setTimeout(() => {
        setShowInterventionModal(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [userProfile.securityStatus.riskScore]);

  const handleCallSupport = () => {
    alert(t('alerts.callSupport'));
    setShowInterventionModal(false);
  };

  const handlePauseTransaction = () => {
    alert(t('alerts.pauseTransaction'));
    setShowInterventionModal(false);
  };

  const handleProceedAnyway = () => {
    alert(t('alerts.proceedAnyway'));
    setShowInterventionModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {t('common.welcome', { name: userProfile.name })}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {t('dashboard.netWorth', { amount: userProfile.netWorth.toLocaleString() })}
        </p>
      </div>

      {/* Security Status Banner */}
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ShieldCheckIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">
                {t('dashboard.securityStatus')}
              </h3>
              <RiskBadge 
                riskScore={userProfile.securityStatus.riskScore}
                context={userProfile.securityStatus.context}
              />
            </div>
          </div>
          <button
            onClick={() => setShowInterventionModal(true)}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            {t('dashboard.viewDetails')}
          </button>
        </div>
      </div>

      {/* Net Worth Overview */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        
        {/* Savings Card */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                <ArrowTrendingUpIcon className="h-6 w-6 text-green-600" aria-hidden="true" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {t('dashboard.savings')}
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-lg font-semibold text-gray-900">
                      ₹{userProfile.savings.toLocaleString()}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Investments Card */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                <UserCircleIcon className="h-6 w-6 text-purple-600" aria-hidden="true" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {t('dashboard.investments')}
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-lg font-semibold text-gray-900">
                      ₹{userProfile.investments.toLocaleString()}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity Card */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-amber-100 rounded-md p-3">
                <ClockIcon className="h-6 w-6 text-amber-600" aria-hidden="true" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    {t('dashboard.recentActivity')}
                  </dt>
                  <dd className="flex items-baseline">
                    <div className="text-lg font-semibold text-gray-900">
                      {t('dashboard.transferAttempt')}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Message */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <p className="text-sm text-gray-700">
          <strong>{t('dashboard.trustTitle')}</strong> {t('dashboard.trustMessage')}
        </p>
      </div>

      {/* Adaptive Intervention Modal */}
      <AdaptiveInterventionModal
        isOpen={showInterventionModal}
        onClose={() => setShowInterventionModal(false)}
        onCallSupport={handleCallSupport}
        onPauseTransaction={handlePauseTransaction}
        onProceedAnyway={handleProceedAnyway}
        riskContext={userProfile.securityStatus.context}
      />
    </div>
  );
};

export default MainDashboard;