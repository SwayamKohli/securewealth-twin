// frontend/src/pages/security/PhishingScanner.jsx
import React, { useState } from 'react';
import { ExclamationTriangleIcon, DocumentTextIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';

const PhishingScanner = () => {
  const { t } = useTranslation();
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = async () => {
    if (!message.trim()) return;
    
    setIsScanning(true);
    setResult(null);
    
    try {
      // In real app, this would call Archit's AI service:
      // const response = await aiService.scanPhishingMessage(message);
      // const { isPhishing, confidence, detectedKeywords } = response.data;
      
      // Mock response for hackathon demo
      const mockResponse = simulatePhishingDetection(message);
      setResult(mockResponse);
    } catch (error) {
      console.error('Phishing scan failed:', error);
      setResult({
        isPhishing: false,
        error: 'Scan failed. Please try again.'
      });
    } finally {
      setIsScanning(false);
    }
  };

  const simulatePhishingDetection = (text) => {
    const lowerText = text.toLowerCase();
    const urgencyWords = ['urgent', 'immediate', 'act now', 'within 24 hours', 'limited time'];
    const amountPatterns = /₹\d{4,}|\d{4,}\s*rs/i;
    const fakeAuthorities = ['psb helpline', 'e-challan', 'income tax', 'cyber cell', 'police'];
    
    const detected = [];
    let riskScore = 0;

    if (urgencyWords.some(word => lowerText.includes(word))) {
      detected.push('Urgency language');
      riskScore += 30;
    }
    if (amountPatterns.test(text)) {
      detected.push('Amount mentioned');
      riskScore += 25;
    }
    if (fakeAuthorities.some(org => lowerText.includes(org))) {
      detected.push('Fake authority');
      riskScore += 45;
    }

    const isPhishing = riskScore >= 50;
    return {
      isPhishing,
      riskScore,
      detectedKeywords: detected,
      explanation: isPhishing
        ? t('security.phishingScanner.warning')
        : t('security.phishingScanner.safe')
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {t('security.phishingScanner.title')}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {t('security.phishingScanner.description')}
        </p>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <DocumentTextIcon className="h-6 w-6 text-blue-600 mt-0.5" aria-hidden="true" />
          <div className="w-full">
            <label htmlFor="phishing-message" className="block text-sm font-medium text-gray-700">
              {t('security.phishingScanner.pasteLabel')}
            </label>
            <textarea
              id="phishing-message"
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t('security.phishingScanner.placeholder')}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
            
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleScan}
                disabled={!message.trim() || isScanning}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isScanning ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Scanning...
                  </>
                ) : (
                  'Scan Message'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {result && (
        <div className={`rounded-lg p-4 ${
          result.isPhishing 
            ? 'bg-red-50 border border-red-200' 
            : 'bg-green-50 border border-green-200'
        }`}>
          <div className="flex items-start">
            {result.isPhishing ? (
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mt-0.5 mr-2" aria-hidden="true" />
            ) : (
              <ShieldCheckIcon className="h-5 w-5 text-green-400 mt-0.5 mr-2" aria-hidden="true" />
            )}
            <div>
              <h3 className="text-sm font-medium">
                {result.isPhishing 
                  ? t('security.phishingScanner.phishingDetected') 
                  : t('security.phishingScanner.noThreat')}
              </h3>
              <p className="mt-1 text-sm">
                {result.explanation}
              </p>
              
              {result.detectedKeywords && result.detectedKeywords.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs font-medium text-gray-700">
                    {t('security.phishingScanner.detectedFlags')}:
                  </p>
                  <ul className="mt-1 list-disc list-inside text-xs text-gray-600">
                    {result.detectedKeywords.map((flag, idx) => (
                      <li key={idx}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>{t('security.phishingScanner.tipTitle')}:</strong> {t('security.phishingScanner.tipText')}
        </p>
      </div>
    </div>
  );
};

export default PhishingScanner;