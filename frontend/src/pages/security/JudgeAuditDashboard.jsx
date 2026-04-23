import React, { useState, useEffect } from 'react';
import { FunnelIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { fetchAuditLogs } from '../../services/api';

const JudgeAuditDashboard = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const response = await fetchAuditLogs();
        setAuditLogs(response.data.logs || []);
      } catch (error) {
        console.error('Failed to fetch audit logs:', error);
        setAuditLogs([]);
      } finally {
        setLoading(false);
      }
    };

    loadLogs();
  }, []);

  useEffect(() => {
    if (filter === 'all') {
      setFilteredLogs(auditLogs);
    } else {
      setFilteredLogs(
        auditLogs.filter(log =>
          (log.detected_anomalies || []).join(' ').toLowerCase().includes(filter)
        )
      );
    }
  }, [filter, auditLogs]);

  const formatTime = (ts) =>
    new Date(ts).toLocaleString();

  const getRiskBadge = (score) => {
    if (score >= 71) return 'bg-red-100 text-red-800';
    if (score >= 31) return 'bg-amber-100 text-amber-800';
    return 'bg-green-100 text-green-800';
  };

  const getDecisionBadge = (decision) => {
    if (decision.includes('BLOCK')) return 'bg-red-100 text-red-800';
    if (decision.includes('CHALLENGE')) return 'bg-amber-100 text-amber-800';
    return 'bg-green-100 text-green-800';
  };

  const getAnomalyText = (log) => {
    if (!log.detected_anomalies || log.detected_anomalies.length === 0) {
      return 'None';
    }
    return log.detected_anomalies[0];
  };

  if (loading) {
    return <div className="p-6 text-gray-700">Loading audit trail...</div>;
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Immutable Audit Trail – PSB Suraksha Manthan
        </h2>

        <button className="inline-flex items-center gap-x-1.5 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500">
          <ArrowDownTrayIcon className="h-5 w-5" />
          Export
        </button>
      </div>

      {/* Filter */}
      <div className="mb-4 flex items-center gap-x-4">
        <FunnelIcon className="h-5 w-5 text-gray-500" />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded px-2 py-1 text-sm"
        >
          <option value="all">All</option>
          <option value="otp">OTP</option>
          <option value="device">Device</option>
          <option value="round">Round</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-800">Timestamp</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-800">Action</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-800">Anomaly</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-800">Risk</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-800">Decision</th>
            </tr>
          </thead>

          <tbody className="bg-white">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="border-t">
                <td className="px-3 py-2 text-sm text-gray-700">
                  {formatTime(log.timestamp)}
                </td>

                <td className="px-3 py-2 text-sm text-gray-700">
                  {log.user_action}
                </td>

                <td className="px-3 py-2 text-sm text-gray-700">
                  {getAnomalyText(log)}
                </td>

                <td className="px-3 py-2">
                  <span className={`px-2 py-1 text-xs rounded ${getRiskBadge(log.risk_score)}`}>
                    {log.risk_score}
                  </span>
                </td>

                <td className="px-3 py-2">
                  <span className={`px-2 py-1 text-xs rounded ${getDecisionBadge(log.decision)}`}>
                    {log.decision}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="mt-6 text-sm text-blue-800 bg-blue-50 p-3 rounded">
        Immutable audit trail for compliance and transparency.
      </div>
    </div>
  );
};

export default JudgeAuditDashboard;