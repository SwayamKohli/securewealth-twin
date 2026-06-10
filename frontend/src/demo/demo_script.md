# SecureWealth Twin – Judge Demo Script

## Scenario 1: Round Number Fraud (High-Risk Blocked)

1. **Setup**: 
   - Press `Ctrl+Shift+S` → Open Demo Mode
   - Select "Round Number Fraud"

2. **Action**: 
   - Attempt ₹50,000 transfer at 2:15 AM

3. **System Response**: 
   - Shows Adaptive Intervention Modal:
     > "We Noticed Something Unusual"
     > "This transfer seems out of pattern:
     > • Amount: ₹50,000 (you usually send non-round amounts)
     > • Time: 2:15 AM (outside your active hours)"
   - Buttons: "Call Support", "Pause Transaction", "Proceed Anyway"

4. **Judge Verification**: 
   - Navigate to `/judge-audit`
   - Show immutable log entry with risk score 85
   - Explain: "This demonstrates intent-aware security that prevents fraud without blocking legitimate needs"

## Scenario 2: Legitimate Urgent Withdrawal (Low-Risk Allowed)

1. **Setup**: 
   - Press `Ctrl+Shift+S` → Select "Legitimate Urgent Withdrawal"

2. **Action**: 
   - Attempt ₹2,00,000 withdrawal at 11:00 AM (high liquidity user)

3. **System Response**: 
   - Transaction approved instantly
   - Dashboard shows: "Protected" badge
   - Wealth recommendations remain visible

4. **Judge Verification**: 
   - Show audit log with risk score 25
   - Explain: "Our system facilitates urgent needs while maintaining security"

## Scenario 3: Resilience During AI Failure

1. **Setup**: 
   - Simulate AI service downtime (Mahak will demonstrate)

2. **Action**: 
   - Attempt any transaction

3. **System Response**: 
   - Falls back to rule-based security
   - Shows explanation: "Transaction approved based on behavioral rules"
   - Maintains core security functionality

4. **Judge Verification**: 
   - Explain: "Operational resilience ensures security never fails"