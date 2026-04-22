import React from 'react';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';

const SecurityCenter = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Security Center</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage your security settings and view protection status.
        </p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center space-x-3">
          <ShieldCheckIcon className="h-8 w-8 text-blue-600" />
          <div>
            <h2 className="text-lg font-medium text-gray-900">Intent-Aware Protection Active</h2>
            <p className="text-sm text-gray-600">
              Your transactions are monitored for behavioral anomalies like round numbers, night activity, and OTP distress.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityCenter;