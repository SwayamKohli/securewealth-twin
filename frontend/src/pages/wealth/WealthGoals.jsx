import React from 'react';
import { ChartBarIcon } from '@heroicons/react/24/outline';
import GoalCard from '../../components/wealth/GoalCard';

const WealthGoals = () => {
  const goals = [
    { id: '1', name: 'Child Education', targetAmount: 2000000, currentAmount: 750000, deadline: 'Dec 2028', status: 'active' },
    { id: '2', name: 'Home Purchase', targetAmount: 5000000, currentAmount: 1200000, deadline: 'Jun 2030', status: 'active' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Your Financial Goals</h1>
        <p className="mt-1 text-sm text-gray-600">
          Track progress toward your wealth objectives.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6">
        {goals.map(goal => (
          <GoalCard key={goal.id} goal={goal} />
        ))}
      </div>
    </div>
  );
};

export default WealthGoals;