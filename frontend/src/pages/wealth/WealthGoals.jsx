import React, { useEffect, useState } from 'react';
import GoalCard from '../../components/wealth/GoalCard';
import { wealthService } from '../../services/api';

const WealthGoals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

        if (response.data?.suppressed) {
          setError('Investment advice paused due to security review');
          return;
        }

        const mappedGoals = (response.data?.recommendations || []).map((rec, idx) => ({
          id: `rec-${idx}`,
          name: rec.product,
          targetAmount: rec.amount * 12,
          currentAmount: 0,
          deadline: rec.tenure,
          status: 'active',
          reason: rec.reason,
          disclaimer: rec.disclaimer
        }));

        setGoals(mappedGoals);
      } catch (err) {
        console.error('Failed to fetch wealth goals:', err);
        setError('Unable to load recommendations. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchGoals();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-sm text-red-800">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Your Financial Goals</h1>
        <p className="mt-1 text-sm text-gray-600">
          Track progress toward your wealth objectives.
        </p>
      </div>

      {goals.length === 0 ? (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            No personalized recommendations available.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {goals.map(goal => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </div>
  );
};

export default WealthGoals;