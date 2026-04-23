import React from 'react';
import {
  ChartBarIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const GoalCard = ({ goal }) => {
  const {
    name,
    targetAmount,
    currentAmount,
    deadline,
    status,
    reason,
    disclaimer
  } = goal;

  const progress =
    targetAmount > 0
      ? Math.min(100, (currentAmount / targetAmount) * 100)
      : 0;

  const remaining = Math.max(targetAmount - currentAmount, 0);

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-sm font-medium text-gray-900">
              {name}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Target: ₹{targetAmount.toLocaleString()} by {deadline}
            </p>
          </div>

          {status === 'completed' && (
            <CheckCircleIcon
              className="h-5 w-5 text-green-500"
              aria-hidden="true"
            />
          )}
        </div>

        {/* Progress */}
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-500 mb-1">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Remaining */}
        <div className="mt-4 flex items-center text-sm text-gray-500">
          <ChartBarIcon className="h-4 w-4 mr-1" />
          <span>
            Remaining: ₹{remaining.toLocaleString()}
          </span>
        </div>

        {/* Reason (AI Explanation) */}
        {reason && (
          <div className="mt-3 text-xs text-gray-600">
            {reason}
          </div>
        )}

        {/* Disclaimer */}
        {disclaimer && (
          <div className="mt-2 text-[11px] text-gray-400 italic">
            {disclaimer}
          </div>
        )}
      </div>
    </div>
  );
};

export default GoalCard;