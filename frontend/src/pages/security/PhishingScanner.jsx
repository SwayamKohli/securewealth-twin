import React, { useState } from 'react';
import {
  ExclamationTriangleIcon,
  DocumentTextIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { aiService } from '../../services/api';

const PhishingScanner = () => {
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState(null);

  const handleScan = async () => {
    if (!message.trim()) return;

    setIsScanning(true);
    setResult(null);
    setScanError(null);

    try {
      const response = await aiService.scanPhishingMessage(message);

      const {
        phishing_score,
        risk_level,
        explanation
      } = response.data;

      setResult({
        isPhishing: risk_level === 'HIGH' || risk_level === 'MEDIUM',
        riskLevel: risk_level,
        riskScore: phishing_score,
        explanation
      });
    } catch (error) {
      console.error('Phishing scan failed:', error);
      setScanError(
        error.response?.data?.error || 'Scan failed. Please try again.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const getRiskStyle = (level) => {
    switch (level) {
      case 'HIGH':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'MEDIUM':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      case 'LOW':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      default:
        return 'bg-green-50 border-green-200 text-green-800';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Phishing Scanner
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Paste a message to analyze potential phishing risks.
        </p>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <DocumentTextIcon className="h-6 w-6 text-blue-600 mt-1" />
          <div className="w-full">
            <textarea
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Paste suspicious message here..."
              className="w-full border rounded-md p-3 text-sm"
              disabled={isScanning}
            />

            <button
              onClick={handleScan}
              disabled={!message.trim() || isScanning}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md disabled:opacity-50"
            >
              {isScanning ? 'Scanning...' : 'Scan Message'}
            </button>
          </div>
        </div>
      </div>

      {scanError && (
        <div className="bg-red-50 border border-red-200 p-4 rounded">
          <p className="text-sm text-red-700">{scanError}</p>
        </div>
      )}

      {result && (
        <div className={`border p-4 rounded-lg ${getRiskStyle(result.riskLevel)}`}>
          <div className="flex items-start space-x-2">
            {result.isPhishing ? (
              <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mt-1" />
            ) : (
              <ShieldCheckIcon className="h-5 w-5 text-green-500 mt-1" />
            )}

            <div className="flex-1">
              <h3 className="font-semibold text-sm">
                {result.riskLevel} Risk ({Math.round(result.riskScore * 100)}%)
              </h3>

              <p className="text-sm mt-1">{result.explanation}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhishingScanner;