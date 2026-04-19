# AI/ML Gateway API Integration Guide

This document is for the Node.js Backend and Frontend teams. It explains exactly how to call the **Guardian-Twin Framework** (AI/ML Gateway) to get real-time risk scores and personalized wealth advice. This aligns exactly with the **SURAKSHA Framework** requirements in our `PSB.md` architecture.

## Microservice Architecture & Ports
Our AI backend exposes three microservices. **You ONLY need to call Port 8000.**
* **Port 8000 (`wealth_service`)**: The Universal API Gateway. All outside traffic must go here.
* **Port 8001 (`fraud_detector`)**: The raw ML Fraud engine. **(Firewalled. Port 8000 calls this internally).**
* **Port 8002 (`recommendation_engine`)**: The Wealth Advice engine. **(Firewalled. Port 8000 calls this internally).**

---

## 1. Transaction Risk & Advice (The Gateway)
**Target Microservice:** Wealth Gateway
**Local URL:** `http://localhost:8000`  
**Endpoint:** `POST /detect-anomaly`  

---

## 🛑 Preprocessing Requirements for SURAKSHA Compliance

The AI engine relies on **Behavioral Biometrics** and **Contextual Risk Scoring**. The Node.js backend or Frontend **MUST** calculate these before making the API call to port `8000`:

1. **`otp_entry_time_sec` (Interaction Velocity / Coercion Detection)**
   - *Frontend responsibility*. Measure the exact time (in seconds, with decimals) from when the OTP input screen renders to when the user clicks "Submit" (e.g., `1.8` seconds). 
   - *Why?* Faster than `< 2.5s` triggers our anti-coercion mechanism (the "Panic Mode / Silent Alarm").

2. **`is_round_number`**
   - *Backend responsibility*. Look at the transaction `amount`. If it is perfectly round (e.g., `50000`, `10000`, `500`), send `1`.
   - If it has uneven digits (e.g., `10423`, `500.50`), send `0`.

3. **`liquidity_ratio` (Holistic Financial View)**
   - *Backend responsibility*. Calculate this as: `Transaction Amount / Current Account Balance`.
   - E.g., If amount is `50,000` and balance is `100,000`, send `0.50`.

4. **`is_new_device` (Device Fingerprinting & Identity Theft Protection)**
   - *Backend/Frontend responsibility*. Check the user's login fingerprint or SIM Binding status. Send `1` if this device/SIM has never been seen for this user before (unrecognized), else `0`.

5. **`recipient_type` (Unauthorized Beneficiary Diversion)**
   - *Backend responsibility*. Check if the target account/UPI ID is saved in the user's previous beneficiaries. Send `"known"` if yes, `"new"` if not.

---

## Request Payload

**Headers:** `Content-Type: application/json`

| Field | Type | Ranges / Values | Description |
|---|---|---|---|
| `user_id` | `string` | e.g. `"U0041"` | Unique identifier. Crucial to fetch the user's ML baseline. |
| `amount` | `float` | `> 0.0` | Exact transaction amount in INR. |
| `is_round_number` | `int` | `0` or `1` | `1` indicates a round transfer amount limit. |
| `recipient_type` | `string` | `"known"` or `"new"` | Indicates target relationship. |
| `otp_entry_time_sec` | `float` | `> 0.0` | Time taken to type OTP. < 2.5s triggers coercion block. |
| `is_new_device` | `int` | `0` or `1` | `1` indicates elevated device risk. |
| `liquidity_ratio` | `float` | `0.0` to `1.0` | Proportion of total balance being drained. |
| `timestamp` | `string` | ISO 8601 | (Optional) Time of txn. Defaults to current server time. |
| `goal_type` | `string` | e.g. `"education"` | (Optional) Ask for wealth advice if risk score allows it. |

### Example Request:
```json
{
    "user_id": "U0041",
    "amount": 50000.0,
    "is_round_number": 1,
    "recipient_type": "new",
    "otp_entry_time_sec": 1.2,
    "is_new_device": 1,
    "liquidity_ratio": 0.85,
    "timestamp": "2026-04-19T02:15:00",
    "goal_type": "retirement"
}
```

---

## Response Payload

The service orchestrates both Fraud Detection and Wealth Advice. If the `risk_score` is > 70, `wealth_advice` will be strictly `null` (suppressed during suspicious transactions).

| Field | Type | Description |
|---|---|---|
| `user_id` | `string` | Echoed user identifier. |
| `risk_score` | `int` | `0-100`. (<=35: Low, 36-75: Medium, >75: High) |
| `action` | `string` | `"ALLOW"`, `"CHALLENGE"`, or `"BLOCK"`. Backend honors this. |
| `anomaly_flag` | `boolean` | `true` if `action` != `"ALLOW"`. |
| `reasons` | `array[string]`| Human-readable array of fired security rules (e.g. "Outside user's normal hours"). |
| `baseline_used` | `string` | `"personalized"` or `"global_fallback"`. |
| `wealth_advice` | `object` \| `null`| Includes recommendations and spending logic if requested & safe. |
| `scored_at` | `string` | ISO UTC timestamp of the AI evaluation. |

### Example Response (Safe Transaction snippet):
```json
{
  "user_id": "U0041",
  "risk_score": 15,
  "action": "ALLOW",
  "reasons": ["No anomalies detected"],
  "baseline_used": "personalized",
  "anomaly_flag": false,
  "wealth_advice": {
    "suppressed": false,
    "financial_health_score": 85,
    "recommendations": [
      {
        "product": "Index Mutual Fund",
        "amount": 5000,
        "tenure": "Long-term",
        "reason": "Based on your retirement goal..."
      }
    ]
  },
  "scored_at": "2026-04-19T02:15:00Z"
}
```

### Example Response (ATO/Fraud snippet):
```json
{
  "user_id": "U0041",
  "risk_score": 90,
  "action": "BLOCK",
  "reasons": [
    "Unrecognized device",
    "Outside user's normal hours (active 9:00–20:00)",
    "OTP 1.2s vs user avg 6.5s — coercion risk"
  ],
  "baseline_used": "personalized",
  "anomaly_flag": true,
  "wealth_advice": null,
  "scored_at": "2026-04-19T02:15:00Z"
}
```

---

## 2. Dashboard Recommendations (Standalone Wealth Advice)

If the user is merely browsing the dashboard to view personalized investment paths and financial health (not performing a transaction), call the Wealth Gateway which proxies to the internal Recommendation Engine.

**Target Microservice:** Universal API Gateway (Port 8000)  
**Local URL:** `http://localhost:8000`  
**Endpoint:** `GET /api/wealth/recommendations`  

**Query Parameters:**
| Parameter | Type | Required? | Description |
|---|---|---|---|
| `user_id` | `string` | Yes | Unique identifier (e.g. `U0041`) |
| `risk_score` | `int` | No | Defaults to `0`. If you pass a score `> 70`, the advice will be completely suppressed for safety (Fail-Secure architecture). |
| `goal_type` | `string` | No | Specifying `"education"`, `"retirement"`, etc., customizes the output strings. |

### Example Request
```http
GET http://localhost:8000/api/wealth/recommendations?user_id=U0041&risk_score=0&goal_type=retirement
```

### Example Response
```json
{
  "suppressed": false,
  "user_id": "U0041",
  "goal_type": "retirement",
  "financial_health_score": 85,
  "spending_analysis": {
    "needs_pct": 60.0,
    "wants_pct": 20.0,
    "savings_pct": 20.0,
    "verdict": "Healthy Balance",
    "alert": null
  },
  "recommendations": [
    {
      "product": "Index Mutual Fund",
      "amount": 5000,
      "tenure": "Long-term",
      "reason": "Based on your retirement goal...",
      "disclaimer": "Simulation Only — Not Financial Advice. Consult a SEBI-registered investment advisor before investing."
    }
  ],
  "reason": "Based on standard financial ratios.",
  "message": "Advice generated",
  "data_source": "Mock Account Aggregator (Mockoon)"
}
```

