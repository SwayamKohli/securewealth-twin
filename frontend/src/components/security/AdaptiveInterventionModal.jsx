import React, { useState } from 'react';
import {
  XMarkIcon,
  PhoneIcon,
  PauseIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

import { securityService } from '../../services/api';
import SafetyNudgeBanner from './SafetyNudgeBanner';

const AdaptiveInterventionModal = ({
  isOpen,
  onClose,
  onCallSupport,
  onPauseTransaction,
  onProceedAnyway,
  riskContext,
  transactionData,
  deviceContext,
  behavioralData,
  onDecisionUpdate,
  explanationText = ""
}) => {

  const {
    amount = '₹0',
    time = '--:--',
    anomalyType = 'unusual_activity'
  } = riskContext || {};

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleProceedAnyway = async () => {
    setIsSubmitting(true);
    try {
      const response = await securityService.assessTransaction({
        ...transactionData,
        fastTrackOverride: {
          reasonCode: 'LEGITIMATE_URGENT_WITHDRAWAL'
        }
      });

      onDecisionUpdate?.(response.data);
      onProceedAnyway?.(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg">

        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            Unusual Activity Detected
          </h3>
          <button onClick={onClose}>
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-gray-600 mb-3">
          This transaction seems unusual:
        </p>

        <div className="bg-gray-50 p-3 rounded text-sm">
          Amount: {amount} <br />
          Time: {time}
        </div>

        {explanationText && (
          <div className="mt-3 text-xs text-gray-600">
            {explanationText}
          </div>
        )}

        {/* Safety Nudge */}
        {transactionData?.amount && (
          <div className="mt-4">
            <SafetyNudgeBanner
              transactionContext={{
                amount: transactionData.amount,
                payeeId: transactionData.payeeId
              }}
              isVisible={true}
            />
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            onClick={onCallSupport}
            className="bg-blue-600 text-white px-3 py-2 rounded"
          >
            <PhoneIcon className="h-4 w-4 inline mr-1" />
            Call Support
          </button>

          <button
            onClick={onPauseTransaction}
            className="bg-amber-500 text-white px-3 py-2 rounded"
          >
            <PauseIcon className="h-4 w-4 inline mr-1" />
            Pause
          </button>

          <button
            onClick={handleProceedAnyway}
            className="bg-gray-200 px-3 py-2 rounded"
          >
            Proceed
            <ArrowRightIcon className="h-4 w-4 inline ml-1" />
          </button>
        </div>

      </div>
    </div>
  );
};

export default AdaptiveInterventionModal;