# SecureWealth Twin – System Architecture

## End-to-End Transaction Flow

1. **User Action**: User initiates transaction (e.g., ₹50,000 transfer at 2 AM)
2. **Frontend**: Sends data to `POST /api/security/assess`
3. **Backend Middleware**: 
   - Calls `intent_engine.js` → analyzes behavioral context
   - Calls `risk_calculator.js` → computes risk score (85 = High)
   - Calls `explanation_generator.py` → creates intent-based message
4. **Decision**: 
   - If `risk_score > 75` → Block + show Adaptive Intervention Modal
   - If `risk_score ≤ 75` → Allow + log decision
5. **Audit**: Immutable record written to Supabase PostgreSQL
6. **Wealth**: Investment advice suppressed if `risk_score > 70`

## Data Flow Diagram
┌─────────────┐     ┌──────────────┐     ┌───────────────────┐
│   Frontend  │────▶│   Backend    │────▶│   CyberSec Zone   │
│             │     │              │     │                   │
│             │◀────│              │◀────│ • Intent Engine   │
│             │     │              │     │ • Risk Calculator │
└─────────────┘     └──────────────┘     └───────────────────┘
                           │
                           ▼
                ┌───────────────────┐     ┌───────────────────┐
                │   AI/ML Zone      │     │   Database Layer  │
                │                   │     │                   │
                │ • Fraud Detector  │     │ • MongoDB         │
                │ • Explanation Gen │     │   (Behavioral)    │
                └───────────────────┘     │ • Supabase        │
                                          │   (Immutable Log) │
                                          └───────────────────┘

## Key Integration Points

| Component | Endpoint | Purpose |
|-----------|----------|---------|
| AdaptiveInterventionModal | `POST /security/assess` | Real-time risk evaluation |
| JudgeAuditDashboard | `GET /security/audit-trail` | Immutable compliance logs |
| MainDashboard | `GET /wealth/recommendations` | Personalized advice (suppressed during high-risk) |
| DemoModeToggle | `POST /security/demo/trigger-scenario` | Judge fraud simulation |

## Resilience Design

- **Circuit Breakers**: Security Shield remains active if Wealth Engine fails
- **Fallback Logic**: Rule-based explanations when AI services are down
- **Session Timeout**: 15-minute JWT expiry with re-authentication flow