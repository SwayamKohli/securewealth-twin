import React, { useState } from 'react';
import { ShieldCheckIcon, ArrowRightIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

const ConsentPage = () => {
  const [consentGiven, setConsentGiven] = useState(false);
  const navigate = useNavigate();

  const handleConsent = () => {
    if (consentGiven) {
      // In real app, this would call /api/user/consent
      console.log('Behavioral consent granted');
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="h-12 w-12 bg-blue-600 rounded-md flex items-center justify-center mx-auto">
          <ShieldCheckIcon className="h-6 w-6 text-white" aria-hidden="true" />
        </div>
        <h2 className="mt-6 text-center text-2xl font-bold leading-9 tracking-tight text-gray-900">
          Behavioral Security Consent
        </h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-[480px]">
        <div className="bg-white px-6 py-12 shadow sm:rounded-lg sm:px-12">
          <div className="space-y-6">
            <div className="flex items-start">
              <InformationCircleIcon className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Why We Need This</h3>
                <p className="mt-1 text-sm text-gray-700">
                  To protect you from fraud, we analyze behavioral signals like:
                </p>
                <ul className="mt-2 list-disc list-inside text-sm text-gray-600 space-y-1">
                  <li>Click speed and navigation patterns</li>
                  <li>Session duration and active hours</li>
                  <li>OTP entry timing</li>
                  <li>Transaction amount patterns</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start">
              <ShieldCheckIcon className="h-5 w-5 text-green-600 mt-0.5 mr-3 flex-shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Your Data Is Safe</h3>
                <p className="mt-1 text-sm text-gray-700">
                  • All data is anonymized for AI training<br />
                  • Never shared with third parties<br />
                  • You can withdraw consent anytime in Settings
                </p>
              </div>
            </div>

            <div className="flex items-center">
              <input
                id="consent"
                name="consent"
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
              />
              <label htmlFor="consent" className="ml-3 block text-sm text-gray-700">
                I understand and consent to behavioral metadata collection for fraud prevention.
              </label>
            </div>

            <div>
              <button
                type="button"
                onClick={handleConsent}
                disabled={!consentGiven}
                className="flex w-full justify-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
              >
                Continue to Dashboard
                <ArrowRightIcon className="ml-2 h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsentPage;