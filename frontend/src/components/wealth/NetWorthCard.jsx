import React from 'react';
import { ArrowTrendingUpIcon } from '@heroicons/react/24/outline';

const NetWorthCard = ({ title, amount, change, changeType }) => {
  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
            <ArrowTrendingUpIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="flex items-baseline mt-1">
                <div className="text-lg font-semibold text-gray-900">
                  ₹{amount.toLocaleString()}
                </div>
                {change && (
                  <div className={`ml-2 flex items-baseline text-sm font-medium ${
                    changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {changeType === 'positive' ? '+' : ''}{change}%
                  </div>
                )}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetWorthCard;