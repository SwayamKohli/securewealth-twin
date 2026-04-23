import React, { useState, useEffect } from 'react';
import { LightBulbIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { safetyNudgeService } from '../../services/api';

const SafetyNudgeBanner = ({ transactionContext, isVisible = true }) => {
  const [nudge, setNudge] = useState('');
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!isVisible || dismissed || !transactionContext) return;

    const fetchNudge = async () => {
      try {
        const response = await safetyNudgeService.getSafetyNudge(transactionContext);

        if (response.data?.nudge) {
          setNudge(response.data.nudge);
        }
      } catch (error) {
        console.warn('Safety nudge failed', error);
      }
    };

    fetchNudge();
  }, [transactionContext, isVisible, dismissed]);

  if (!isVisible || dismissed || !nudge) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3">
      <LightBulbIcon className="h-5 w-5 text-amber-600 mt-0.5" />
      <p className="text-sm text-amber-800 flex-1">{nudge}</p>
      <button onClick={() => setDismissed(true)}>
        <XMarkIcon className="h-4 w-4 text-amber-500" />
      </button>
    </div>
  );
};

export default SafetyNudgeBanner;