import React from 'react';
import { ChartBarIcon, ClockIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

const GoalCard = ({ goal }) => {
  const { name, targetAmount, currentAmount, deadline, status } = goal;
  const progress = Math.min(100, (currentAmount / targetAmount) * 100);

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-sm font-medium text-gray-900">{name}</h3>
            <p className="mt-1 text-sm text-gray-500">
              Target: ₹{targetAmount.toLocaleString()} by {deadline}
            </p>
          </div>
          {status === 'completed' && (
            <CheckCircleIcon className="h-5 w-5 text-green-500" aria-hidden="true" />
          )}
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-500 mb-1">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="mt-4 flex items-center text-sm text-gray-500">
          <ChartBarIcon className="h-4 w-4 mr-1" aria-hidden="true" />
          <span>Saving ₹{(targetAmount - currentAmount) / 12 | 0}/month to meet goal</span>
        </div>
      </div>
    </div>
  );
};

export default GoalCard;