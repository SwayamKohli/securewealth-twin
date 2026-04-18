import React, { useState } from 'react';
import { ClockIcon, EyeIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';

const SessionSettings = () => {
  const { t } = useTranslation();
  const [behavioralTracking, setBehavioralTracking] = useState(true);
  const [activeSessions, setActiveSessions] = useState([
    {
      id: 'session-001',
      device: 'iPhone 14 Pro',
      location: 'New Delhi, India',
      ip: '192.168.1.100',
      activeSince: '2026-04-18 14:30',
      current: true
    },
    {
      id: 'session-002',
      device: 'Windows Laptop',
      location: 'Mumbai, India',
      ip: '203.0.113.42',
      activeSince: '2026-04-15 09:15',
      current: false
    }
  ]);

  const endSession = (sessionId) => {
    if (window.confirm('End this session?')) {
      setActiveSessions(activeSessions.filter(session => session.id !== sessionId));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('settings.session.title')}</h1>
        <p className="mt-1 text-sm text-gray-600">
          {t('settings.session.description')}
        </p>
      </div>

      {/* Behavioral Tracking Toggle */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-md">
              <EyeIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-900">
                {t('settings.session.behavioralTracking')}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {t('settings.session.behavioralDescription')}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setBehavioralTracking(!behavioralTracking)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full ${
              behavioralTracking ? 'bg-blue-600' : 'bg-gray-200'
            }`}
            aria-label="Toggle behavioral tracking"
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                behavioralTracking ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Active Sessions */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-sm font-medium text-gray-900">
            {t('settings.session.activeSessions')}
          </h3>
        </div>
        <ul className="divide-y divide-gray-200">
          {activeSessions.map((session) => (
            <li key={session.id} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-gray-100 rounded-md">
                    <ClockIcon className="h-6 w-6 text-gray-600" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{session.device}</p>
                    <p className="text-xs text-gray-500">
                      {session.location} • IP: {session.ip}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {t('settings.session.activeSince')}: {session.activeSince}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {session.current ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {t('settings.session.currentSession')}
                    </span>
                  ) : (
                    <button
                      onClick={() => endSession(session.id)}
                      className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 hover:bg-gray-50"
                    >
                      <ArrowRightOnRectangleIcon className="-ml-0.5 mr-1 h-4 w-4" aria-hidden="true" />
                      {t('settings.session.endSession')}
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <p className="text-sm text-amber-800">
          <strong>{t('settings.session.warningTitle')}:</strong> {t('settings.session.warningText')}
        </p>
      </div>
    </div>
  );
};

export default SessionSettings;