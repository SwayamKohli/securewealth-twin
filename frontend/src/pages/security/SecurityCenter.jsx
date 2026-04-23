import React, { useEffect, useState } from 'react';
import {
  ShieldCheckIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { fetchAuditLogs } from '../../services/api';

const SecurityCenter = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const res = await fetchAuditLogs();
        setLogs(res.data.logs || []);
      } catch (err) {
        console.error('Failed to load security logs:', err);
      } finally {
        setLoading(false);
      }
    };

    loadLogs();
  }, []);

  const getRiskColor = (classification) => {
    switch (classification) {
      case 'HIGH':
        return 'text-red-700 bg-red-100';
      case 'MEDIUM':
        return 'text-amber-700 bg-amber-100';
      case 'LOW':
        return 'text-green-700 bg-green-100';
      default:
        return 'text-gray-700 bg-gray-100';
    }
  };

  const getDecisionColor = (decision) => {
    switch (decision) {
      case 'BLOCK':
      case 'BLOCK_REVIEW':
        return 'text-red-700 bg-red-100';
      case 'CHALLENGE':
      case 'WARN':
        return 'text-amber-700 bg-amber-100';
      case 'APPROVE':
      case 'ALLOW':
        return 'text-green-700 bg-green-100';
      default:
        return 'text-gray-700 bg-gray-100';
    }
  };

  if (loading) {
    return <div className="p-6">Loading security data...</div>;
  }

  const latest = logs[0];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Security Center
        </h1>
        <p className="text-sm text-gray-600">
          Real-time transaction protection and audit visibility
        </p>
      </div>

      {/* Status Card */}
      {latest && (
        <div className="bg-white shadow rounded-lg p-6 flex items-center space-x-4">
          <ShieldCheckIcon className="h-8 w-8 text-blue-600" />

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {latest.classification === 'HIGH'
                ? 'Review Required'
                : 'Protection Active'}
            </h2>

            <p className="text-sm text-gray-600">
              Risk Score: {latest.risk_score}/100 ·{' '}
              {new Date(latest.timestamp).toLocaleTimeString()}
            </p>
          </div>
        </div>
      )}

      {/* Scrollable Logs */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Recent Security Decisions
        </h3>

        <div className="max-h-[500px] overflow-y-auto pr-2 space-y-3">

          {logs.map((log) => (
            <div
              key={log.id}
              className="border rounded-md p-4 flex items-start space-x-3"
            >
              <ClockIcon className="h-5 w-5 text-gray-400 mt-1" />

              <div className="flex-1">

                {/* Tags */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full ${getRiskColor(
                      log.classification
                    )}`}
                  >
                    {log.classification}
                  </span>

                  <span
                    className={`px-2 py-0.5 text-xs rounded-full ${getDecisionColor(
                      log.decision
                    )}`}
                  >
                    {log.decision}
                  </span>
                </div>

                {/* Action */}
                <p className="text-sm text-gray-900 mt-1">
                  {log.user_action.replace(/_/g, ' ')}
                </p>

                {/* Anomalies */}
                {log.detected_anomalies?.length > 0 && (
                  <ul className="text-xs text-gray-600 mt-1 list-disc list-inside">
                    {log.detected_anomalies.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                )}

                {/* Timestamp */}
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(log.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          ))}

          {logs.length === 0 && (
            <p className="text-sm text-gray-500">
              No recent security activity found
            </p>
          )}

        </div>
      </div>
    </div>
  );
};

export default SecurityCenter;