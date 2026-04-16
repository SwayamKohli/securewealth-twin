import React from 'react';
import { XMarkIcon, PhoneIcon, PauseIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

const AdaptiveInterventionModal = ({ 
  isOpen, 
  onClose, 
  onCallSupport, 
  onPauseTransaction, 
  onProceedAnyway,
  riskContext 
}) => {
  // Destructure risk context with safe defaults
  const {
    amount = '₹0',
    time = '--:--',
    anomalyType = 'unusual_activity',
    historicalBaseline = 'typical_behavior'
  } = riskContext || {};

  // Map anomaly types to user-friendly messages
  const getAnomalyMessage = () => {
    switch(anomalyType) {
      case 'round_number_night_owl':
        return `• Amount: ${amount} (you usually send non-round amounts)\n• Time: ${time} (outside your active hours)`;
      case 'otp_distress':
        return `• OTP entered unusually fast\n• May indicate rushed/coerced action`;
      case 'new_beneficiary_high_amount':
        return `• First-time transfer to this recipient\n• Amount higher than your usual pattern`;
      default:
        return `• Unusual activity detected for your profile`;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Modal Panel */}
      <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div 
          className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-headline"
        >
          {/* Close Button */}
          <div className="absolute right-4 top-4">
            <button
              type="button"
              className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none"
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="bg-white px-6 pb-6 pt-10 sm:px-8 sm:pb-8">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                <h3 
                  className="text-lg font-semibold leading-6 text-gray-900"
                  id="modal-headline"
                >
                  We Noticed Something Unusual
                </h3>
                
                <div className="mt-4">
                  <p className="text-sm text-gray-700 mb-3">
                    This transfer seems out of pattern:
                  </p>
                  
                  <pre className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md whitespace-pre-wrap font-sans">
                    {getAnomalyMessage()}
                  </pre>
                  
                  <p className="text-sm text-gray-700 mt-4">
                    Want to verify it's really you?
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {/* Primary: One-Tap Call */}
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                onClick={onCallSupport}
              >
                <PhoneIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
                Call Support
              </button>

              {/* Secondary: Pause Transaction */}
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md bg-amber-500 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                onClick={onPauseTransaction}
              >
                <PauseIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
                Pause Transaction
              </button>

              {/* Tertiary: Proceed Anyway */}
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm hover:bg-gray-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-200"
                onClick={onProceedAnyway}
              >
                Proceed Anyway
                <ArrowRightIcon className="ml-1.5 -mr-0.5 h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdaptiveInterventionModal;