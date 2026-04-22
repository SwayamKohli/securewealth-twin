import React, { useState, useEffect } from 'react';
import { FunnelIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const JudgeAuditDashboard = () => {
  // Mock audit data (in real app, this would come from /api/security/audit-trail)
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'log-001',
      timestamp: '2026-04-16 14:30:22',
      userAction: 'transfer_funds',
      detectedAnomaly: 'round_number_night_owl',
      riskScore: 85,
      decision: 'BLOCKED',
      historicalBaseline: 'non_round_7am_10pm'
    },
    {
      id: 'log-002',
      timestamp: '2026-04-16 15:12:05',
      userAction: 'add_beneficiary',
      detectedAnomaly: 'new_beneficiary_high_amount',
      riskScore: 72,
      decision: 'WARNED',
      historicalBaseline: 'trusted_beneficiaries_only'
    },
    {
      id: 'log-003',
      timestamp: '2026-04-16 16:45:33',
      userAction: 'liquidate_fd',
      detectedAnomaly: 'legitimate_urgent_withdrawal',
      riskScore: 25,
      decision: 'ALLOWED',
      historicalBaseline: 'high_liquidity_user'
    }
  ]);

  const [filter, setFilter] = useState('all');
  const [filteredLogs, setFilteredLogs] = useState(auditLogs);

  // Filter logs based on selection
  useEffect(() => {
    if (filter === 'all') {
      setFilteredLogs(auditLogs);
    } else {
      setFilteredLogs(
        auditLogs.filter(log => log.detectedAnomaly.includes(filter))
      );
    }
  }, [filter, auditLogs]);

  // Export compliance report as CSV
  const exportComplianceReport = () => {
    const headers = [
      'Timestamp',
      'User Action',
      'Detected Anomaly',
      'Risk Score',
      'Decision',
      'Historical Baseline'
    ];
    
    const csvContent = [
      headers.join(','),
      ...filteredLogs.map(log => 
        `"${log.timestamp}","${log.userAction}","${log.detectedAnomaly}",${log.riskScore},"${log.decision}","${log.historicalBaseline}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'psb_suraksha_audit_report.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Map anomaly types to readable labels
  const getAnomalyLabel = (anomaly) => {
    const labels = {
      'round_number_night_owl': 'Round Number + Night Activity',
      'new_beneficiary_high_amount': 'New Beneficiary + High Amount',
      'otp_distress': 'OTP Distress Signal',
      'legitimate_urgent_withdrawal': 'Legitimate Urgent Withdrawal'
    };
    return labels[anomaly] || anomaly.replace(/_/g, ' ');
  };

  // Get decision badge style
  const getDecisionBadgeStyle = (decision) => {
    switch(decision) {
      case 'BLOCKED':
        return 'bg-red-100 text-red-800';
      case 'WARNED':
        return 'bg-amber-100 text-amber-800';
      case 'ALLOWED':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Immutable Audit Trail – PSB Suraksha Manthan
        </h2>
        <button
          onClick={exportComplianceReport}
          className="inline-flex items-center gap-x-1.5 rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <ArrowDownTrayIcon className="-ml-0.5 h-5 w-5" aria-hidden="true" />
          Export Compliance Report
        </button>
      </div>

      {/* Filter Controls */}
      <div className="mb-4 flex items-center gap-x-4">
        <FunnelIcon className="h-5 w-5 text-gray-500" aria-hidden="true" />
        <label htmlFor="anomaly-filter" className="text-sm font-medium text-gray-700">
          Filter by Anomaly Type:
        </label>
        <select
          id="anomaly-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="block rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 sm:text-sm sm:leading-6"
        >
          <option value="all">All Anomalies</option>
          <option value="round_number">Round Number + Night Activity</option>
          <option value="new_beneficiary">New Beneficiary + High Amount</option>
          <option value="otp_distress">OTP Distress Signal</option>
          <option value="legitimate">Legitimate Urgent Withdrawal</option>
        </select>
      </div>

      {/* Audit Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-300">
          <thead>
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                Timestamp
              </th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                User Action
              </th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                Detected Anomaly
              </th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                Risk Score
              </th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                Decision
              </th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                Historical Baseline
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filteredLogs.map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                  {log.timestamp}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {log.userAction.replace(/_/g, ' ')}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {getAnomalyLabel(log.detectedAnomaly)}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    log.riskScore >= 71 
                      ? 'bg-red-100 text-red-800' 
                      : log.riskScore >= 31 
                        ? 'bg-amber-100 text-amber-800' 
                        : 'bg-green-100 text-green-800'
                  }`}>
                    {log.riskScore}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getDecisionBadgeStyle(log.decision)}`}>
                    {log.decision}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {log.historicalBaseline.replace(/_/g, ' ')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Compliance Note */}
      <div className="mt-6 p-4 bg-blue-50 rounded-md">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> This audit trail is immutable (write-once). All security decisions are logged with full context for regulatory compliance and transparency.
        </p>
      </div>
    </div>
  );
};

export default JudgeAuditDashboard;