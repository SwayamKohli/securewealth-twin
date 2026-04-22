// backend/tests/audit_test.js

import { recordAuditEvent, fetchAuditLogs, verifyAuditChain } from '../src/services/auditService.js';

async function runAuditTests() {
  console.log('🧪 Running Audit Logging Tests...\n');
  
  // Test 1: Log a BLOCK decision
  console.log('Test 1: Logging BLOCK decision...');
  const blockEntry = await recordAuditEvent({
    user_id: '550e8400-e29b-41d4-a716-446655440000',
    device_id: '9b1deb4d-5b4a-4e3b-9f0a-9c9b7d2c8e44',
    user_action: 'transfer_funds',
    risk_score: 85,
    classification: 'HIGH',
    decision: 'BLOCK_REVIEW',
    detected_anomalies: ['NIGHT_OWL', 'ROUND_NUMBER_ANOMALY', 'UNREGISTERED_DEVICE'],
    breakdown: {
      behavioral: { rawScore: 100, weight: 0.30, contribution: 30 },
      possession: { rawScore: 100, weight: 0.25, contribution: 25 },
      environmental: { rawScore: 65, weight: 0.20, contribution: 13 }
    },
    transaction_id: 'TXN_TEST_001',
    amount: 50000,
    channel: 'UPI'
  });

  console.log('✅ BLOCK entry logged:', blockEntry.log_id);
  
  // Test 2
  console.log('\nTest 2: Logging ALLOW decision...');
  const allowEntry = await recordAuditEvent({
    user_id: 'c56a4180-65aa-42ec-a945-5fd21dec0538',
    device_id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    user_action: 'transfer_funds',
    risk_score: 12,
    classification: 'LOW',
    decision: 'APPROVE',
    detected_anomalies: [],
    breakdown: {},
    transaction_id: 'TXN_TEST_002',
    amount: 1500,
    channel: 'NEFT'
  });

  console.log('✅ ALLOW entry logged:', allowEntry.log_id);
  
  console.log('\nTest 3: Fetching audit logs...');
  const logs = await fetchAuditLogs({ limit: 10 });
  console.log(`✅ Fetched ${logs.length} audit logs`);
  
  console.log('\nTest 4: Verifying hash chain...');
  const chainResult = await verifyAuditChain();
  console.log(`✅ Chain verification: ${chainResult.valid ? 'PASS' : 'FAIL'} — ${chainResult.message}`);

  console.log('\n🎉 All audit tests completed!');
}

runAuditTests().catch(console.error);