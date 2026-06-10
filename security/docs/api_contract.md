# PSB Fraud Prevention System
# API Contract — Security Interceptor Layer

**Document ID:** PSB-SEC-API-001
**Version:** 1.0.0
**Architect:** Vishwas (Security Architect)
**Phase:** 3 — Integration Prep (April 18–19)
**Base URL:** `https://security.api.psb.in/v1`
**Classification:** Internal — Restricted (Payment Channel Partners Only)
**Compliance:** RBI/2025-26/219 | NIST SP 800-63B | OWASP API Security Top 10

---

## Overview

The PSB Security Interceptor API is the mandatory gateway through which all
payment initiation requests must pass before funds are moved. It accepts a
transaction payload + five behavioural signal payloads, evaluates them through
the Intent-Aware Risk Engine, and returns a structured decision.

Every payment channel — UPI switch, NEFT gateway, mobile app, branch teller —
must call this API. No payment processor may bypass it.

**Decision outcomes:**

| Decision | HTTP Status | Meaning |
|---|---|---|
| `ALLOW` | 200 | Transaction approved — proceed to payment processor |
| `WARN` | 200 | Transaction paused — complete biometric challenge, then re-submit |
| `BLOCK` | 403 | Transaction blocked — funds held, manual review triggered |

---

## Authentication Requirements

All requests must carry four authentication headers. Missing or invalid headers
return `401 UNAUTHORIZED` immediately, before any rate limiting or validation.

### Required Headers

| Header | Format | Example | Description |
|---|---|---|---|
| `x-psb-api-key` | String | `PSB-KEY-UPI-001` | Your registered API key ID |
| `x-psb-signature` | Hex string (64 chars) | `a3f9c2...` | HMAC-SHA256 signature (see below) |
| `x-psb-timestamp` | Unix ms (13 digits) | `1713456789123` | Request creation time in milliseconds |
| `x-psb-channel-id` | Enum string | `UPI_SWITCH` | Your registered channel type |

### Valid Channel IDs

`UPI_SWITCH` | `NEFT_GATEWAY` | `RTGS_GATEWAY` | `IMPS_GATEWAY` |
`BRANCH_TELLER` | `MOBILE_APP` | `INTERNET_BANKING`

### Signature Construction

The HMAC-SHA256 signature is computed over a canonicalised signing string.
You **must** replicate this exactly — any deviation causes signature mismatch.

```
STEP 1: Serialise request body to JSON (compact, no extra whitespace)
        bodyJson = JSON.stringify(requestBody)

STEP 2: SHA-256 hash the body
        bodyHash = sha256(bodyJson)  → hex string

STEP 3: Construct the signing string
        signingString = `${timestamp}:${HTTP_METHOD}:${path}:${bodyHash}`

        Example:
        signingString = "1713456789123:POST:/v1/payment/evaluate:a3f9c2..."

STEP 4: HMAC-SHA256 sign with your API secret
        signature = HMAC-SHA256(signingString, yourApiSecret)  → hex string

STEP 5: Set header
        x-psb-signature: <signature>
```

**Security notes:**
- Requests with `x-psb-timestamp` older than **60 seconds** are rejected (`AUTH_STALE_REQUEST`) to prevent replay attacks
- The signature covers the body hash — any body tampering in transit will fail verification
- API secrets are never transmitted; only the HMAC output is sent

### Obtaining API Credentials

Contact PSB Security Architecture (`security-arch@psb.in`) to register a new channel.
Credentials are provisioned via the PSB HSM key vault — never via email.

---

## Rate Limiting Rules

Rate limits are enforced per-account AND per-IP simultaneously. Exceeding either
triggers a lockout. The stricter limit always takes precedence.

### Limits

| Scope | Window | Max Requests | Lockout Duration |
|---|---|---|---|
| Per Account | 1 minute | 10 | 15 minutes |
| Per Account | 1 hour | 60 | 15 minutes |
| Per IP Address | 1 minute | 30 | 15 minutes |
| Per IP Address | 1 hour | 200 | 15 minutes |

### Rate Limit Response Headers

Every successful response includes these headers for transparency:

| Header | Value | Description |
|---|---|---|
| `X-RateLimit-Account-Remaining` | Integer | Requests remaining in account window |
| `X-RateLimit-Account-Reset` | Unix timestamp | When the account window resets |
| `X-RateLimit-IP-Remaining` | Integer | Requests remaining in IP window |
| `X-RateLimit-IP-Reset` | Unix timestamp | When the IP window resets |
| `Retry-After` | Seconds | Only present on 429 responses |

### Rate Limit Exemptions

No exemptions exist. Fast-Track override requests are still subject to rate limits.
Branch Teller channel has the same limits as all other channels.

---

## Endpoint

### `POST /v1/payment/evaluate`

Evaluates a transaction request through the full 5-signal risk scoring engine
and returns a structured Allow/Warn/Block decision with intent-based explanation.

---

## Request Format

**Content-Type:** `application/json`
**Method:** `POST`

### Full Request Body Schema

```json
{
  "transaction": {
    "transactionId": "string (required)",
    "accountId":     "string (required)",
    "amount":        "number > 0 (required, INR)",
    "payeeId":       "string (required)",
    "channel":       "enum (required)"
  },
  "signals": {
    "environmental": { ... },
    "possession":    { ... },
    "behavioral":    { ... },
    "structural":    { ... },
    "velocity":      { ... }
  },
  "fastTrackOverride": {
    "reasonCode": "string (optional)",
    "proofRef":   "string (conditional)",
    "officerId":  "string (conditional)"
  }
}
```

---

### `transaction` Object

| Field | Type | Required | Allowed Values | Description |
|---|---|---|---|---|
| `transactionId` | string | Yes | Any unique alphanumeric | Idempotency key — unique per request |
| `accountId` | string | Yes | PSB account number | Source account |
| `amount` | number | Yes | Positive number (INR) | Transaction amount — must be > 0 |
| `payeeId` | string | Yes | UPI VPA / IFSC+Acc / BBPS ID | Destination identifier |
| `channel` | string | Yes | `UPI` `NEFT` `RTGS` `IMPS` `BRANCH` | Payment channel |

---

### `signals.environmental` Object

| Field | Type | Required | Allowed Values | Description |
|---|---|---|---|---|
| `ipRegion` | string | Yes | Any string | Geolocation label derived from IP |
| `lastLoginRegion` | string | Yes | Any string | Region from the user's previous session |
| `timeSinceLastLoginMs` | number | Yes | Integer ≥ 0 | Milliseconds since last authenticated session |
| `transactionHourIST` | number | Yes | Integer 0–23 | Hour of transaction in IST |
| `networkType` | string | Yes | `HOME_WIFI` `MOBILE_DATA` `PUBLIC_WIFI` `VPN` | Network type at point of transaction |

---

### `signals.possession` Object

| Field | Type | Required | Allowed Values | Description |
|---|---|---|---|---|
| `isRegisteredDevice` | boolean | Yes | `true` / `false` | Device is bound to this account |
| `isRooted` | boolean | Yes | `true` / `false` | OS root/jailbreak detected |
| `isSIMChanged` | boolean | Yes | `true` / `false` | SIM card changed since last registration |
| `osVersion` | string | Yes | Any string | e.g., `"Android 14"`, `"iOS 17.4"` |
| `isOSUpToDate` | boolean | Yes | `true` / `false` | OS is on a supported, patched version |

---

### `signals.behavioral` Object

| Field | Type | Required | Allowed Values | Description |
|---|---|---|---|---|
| `otpEntryMs` | number | Yes | Integer ≥ 0 | Milliseconds from OTP screen render to submission |
| `keystrokeAvgMs` | number | Yes | Integer ≥ 0 | Average inter-keystroke delay in ms (0 if not measurable) |
| `isPasteDetected` | boolean | Yes | `true` / `false` | OTP was clipboard-pasted rather than typed |

---

### `signals.structural` Object

| Field | Type | Required | Allowed Values | Description |
|---|---|---|---|---|
| `last20Amounts` | number[] | Yes | Array of exactly **20** positive numbers | The user's last 20 completed transaction amounts (INR) |
| `currentAmount` | number | Yes | Positive number (INR) | Amount of the current transaction being evaluated |
| `ninetyDayMedian` | number | Yes | Positive number (INR) | Median of all transactions in the past 90 days |

---

### `signals.velocity` Object

| Field | Type | Required | Allowed Values | Description |
|---|---|---|---|---|
| `recentTransactionTimestamps` | number[] | Yes | Array of Unix ms timestamps | Timestamps of recent completed transactions |
| `currentAmount` | number | Yes | Positive number (INR) | Current transaction amount |
| `burstWindowMs` | number | No | Positive integer | Lookback window in ms. **Default: 300,000 (5 minutes)** |

---

### `fastTrackOverride` Object *(Optional)*

Only include this object when requesting a Fast-Track override for a WARN-band
transaction. Providing it for a LOW-score transaction has no effect. It is
**never** effective for a HIGH/BLOCK decision.

| Field | Type | Required When | Allowed Values | Description |
|---|---|---|---|---|
| `reasonCode` | string | Always (if using override) | See table below | The reason for the override request |
| `proofRef` | string | When `requiresProof = true` | Any reference string | Reference ID for proof (payee history, officer ID, etc.) |
| `officerId` | string | For `BRANCH_OFFICER_ASSISTED` | PSB employee ID | Supervising officer's employee ID |

#### Fast-Track Reason Codes

| `reasonCode` | Max Score Overrideable | Proof Required | Description |
|---|---|---|---|
| `MEDICAL_EMERGENCY` | 70 | No | Hospital/medical payment during verified emergency |
| `RECURRING_PAYEE_VERIFIED` | 60 | Yes | Payee with ≥ 5 transactions in 90 days |
| `GOVERNMENT_UTILITY` | 65 | Yes | BBPS / GST / TDS registered government payee |
| `BRANCH_OFFICER_ASSISTED` | 75 | Yes | In-branch transaction under officer supervision |
| `SENIOR_CITIZEN_DAYTIME` | 55 | Yes | Registered senior citizen (≥60 yrs), 8 AM–6 PM only |

---

### Complete Request Example

```json
POST /v1/payment/evaluate
Content-Type: application/json
x-psb-api-key: PSB-KEY-UPI-001
x-psb-signature: a3f9c2b8d1e4f7a0...
x-psb-timestamp: 1713456789123
x-psb-channel-id: UPI_SWITCH

{
  "transaction": {
    "transactionId": "TXN-PSB-20260419-00847",
    "accountId":     "PSB3920048291",
    "amount":        1250,
    "payeeId":       "merchant@okicici",
    "channel":       "UPI"
  },
  "signals": {
    "environmental": {
      "ipRegion":             "Ludhiana, PB, IN",
      "lastLoginRegion":      "Ludhiana, PB, IN",
      "timeSinceLastLoginMs": 28800000,
      "transactionHourIST":   14,
      "networkType":          "HOME_WIFI"
    },
    "possession": {
      "isRegisteredDevice": true,
      "isRooted":           false,
      "isSIMChanged":       false,
      "osVersion":          "Android 14",
      "isOSUpToDate":       true
    },
    "behavioral": {
      "otpEntryMs":      4200,
      "keystrokeAvgMs":  180,
      "isPasteDetected": false
    },
    "structural": {
      "last20Amounts": [
        1492, 879, 2340, 567, 4321, 1100, 780, 2250, 900, 1650,
        3400, 450, 2780, 1230, 890, 3150, 670, 1980, 2100, 760
      ],
      "currentAmount":   1250,
      "ninetyDayMedian": 1500
    },
    "velocity": {
      "recentTransactionTimestamps": [1713370389123],
      "currentAmount": 1250,
      "burstWindowMs": 300000
    }
  }
}
```

---

## Response Format

**Content-Type:** `application/json`

### ALLOW Response — `200 OK`

```json
{
  "status": "APPROVED",
  "transactionId": "TXN-PSB-20260419-00847",
  "decision": "ALLOW",
  "riskScore": 0,
  "riskBand": "LOW",
  "challenge": null,
  "fastTrackApplied": false,
  "explanation": {
    "primary":        "Transaction evaluated — no specific risk indicator triggered.",
    "supporting":     [],
    "action":         "Your transaction has been approved and is being processed.",
    "customerFacing": "Your transaction has been approved. Your transaction has been approved and is being processed."
  },
  "flags":         [],
  "auditNote":     "LOW risk — transaction approved without friction. (RBI/2025-26/219 §7(iii))",
  "complianceRef": "Evaluated per RBI Master Direction RBI/2025-26/219, NIST SP 800-63B (AAL3), and FATF Layering Detection Guidelines.",
  "decidedAt":     "2026-04-19T08:33:09.123Z"
}
```

### WARN Response — `200 OK`

> The transaction is paused. The payment channel must trigger the biometric
> challenge (`challenge` field) before re-submitting or proceeding.

```json
{
  "status": "CHALLENGED",
  "transactionId": "TXN-PSB-20260419-00921",
  "decision": "WARN",
  "riskScore": 54,
  "riskBand": "MEDIUM",
  "challenge": "BIOMETRIC_FACEID",
  "fastTrackApplied": false,
  "explanation": {
    "primary":        "This transaction was initiated during high-risk overnight hours (11 PM – 6 AM).",
    "supporting":     ["This device has not been registered to your account."],
    "action":         "Please complete the biometric verification step to proceed with your transaction.",
    "customerFacing": "Your transaction has been paused for verification. This transaction was initiated during high-risk overnight hours (11 PM – 6 AM). Please complete the biometric verification step to proceed with your transaction."
  },
  "flags": [
    "NIGHT_OWL: Transaction at 23:00 IST falls within 23:01–05:59 high-risk window.",
    "UNREGISTERED_DEVICE: Transaction from a device not bound to this account."
  ],
  "auditNote":     "MEDIUM risk — BIOMETRIC_FACEID challenge initiated. (RBI/2025-26/219 §7(iv))",
  "complianceRef": "Evaluated per RBI Master Direction RBI/2025-26/219, NIST SP 800-63B (AAL3), and FATF Layering Detection Guidelines.",
  "decidedAt":     "2026-04-19T23:15:42.887Z"
}
```

**Response headers on WARN:**
```
X-PSB-Challenge-Required: BIOMETRIC_FACEID
X-PSB-Risk-Score: 54
```

### BLOCK Response — `403 Forbidden`

> The transaction is blocked. Funds are held. Do NOT retry — this transaction
> requires manual compliance review. Inform the customer to contact PSB support.

```json
{
  "status": "BLOCKED",
  "transactionId": "TXN-PSB-20260419-00934",
  "decision": "BLOCK",
  "riskScore": 88,
  "riskBand": "HIGH",
  "challenge": null,
  "fastTrackApplied": false,
  "explanation": {
    "primary":        "Your account was accessed from a location inconsistent with your recent session.",
    "supporting": [
      "This transaction was initiated during high-risk overnight hours (11 PM – 6 AM).",
      "The OTP was entered unusually fast, suggesting possible coercion or automation.",
      "Your SIM card has recently changed — a common fraud indicator."
    ],
    "action": "Your transaction has been held for security review. Please contact PSB customer support at 1800-419-8300 or visit your nearest branch.",
    "customerFacing": "Your transaction has been blocked for your security. Your account was accessed from a location inconsistent with your recent session. Your transaction has been held for security review. Please contact PSB customer support at 1800-419-8300 or visit your nearest branch."
  },
  "flags": [
    "IMPOSSIBLE_TRAVEL: Region changed from \"Ludhiana, PB, IN\" to \"Dubai, AE\" in 0.2h.",
    "NIGHT_OWL: Transaction at 2:00 IST falls within 23:01–05:59 high-risk window.",
    "OTP_DISTRESS_SIGNAL: OTP entered in 1800ms (threshold: >2500ms). Possible coercion or bot.",
    "SIM_SWAP_DETECTED: SIM card has changed since last device registration.",
    "UNREGISTERED_DEVICE: Transaction from a device not bound to this account."
  ],
  "auditNote":     "HIGH risk — transaction blocked. Funds held. Manual compliance review triggered. (RBI/2025-26/219 §7(iii))",
  "complianceRef": "Evaluated per RBI Master Direction RBI/2025-26/219, NIST SP 800-63B (AAL3), and FATF Layering Detection Guidelines.",
  "decidedAt":     "2026-04-19T02:04:11.441Z"
}
```

### Fast-Track Override Applied (WARN → ALLOW) — `200 OK`

```json
{
  "status": "APPROVED",
  "transactionId": "TXN-PSB-20260419-01002",
  "decision": "ALLOW",
  "riskScore": 45,
  "riskBand": "MEDIUM",
  "challenge": null,
  "fastTrackApplied": true,
  "explanation": {
    "primary":        "This transaction was initiated during high-risk overnight hours (11 PM – 6 AM).",
    "supporting":     [],
    "action":         "Your transaction has been approved and is being processed.",
    "customerFacing": "Your transaction has been approved. This transaction was initiated during high-risk overnight hours (11 PM – 6 AM). Your transaction has been approved and is being processed."
  },
  "flags": [
    "NIGHT_OWL: Transaction at 23:00 IST falls within 23:01–05:59 high-risk window."
  ],
  "auditNote":     "FAST_TRACK_APPLIED: Decision elevated from WARN to ALLOW. Override reason: \"MEDICAL_EMERGENCY\". Mandatory audit event recorded. (RBI/2025-26/219 §7(iii))",
  "complianceRef": "...",
  "decidedAt":     "2026-04-19T23:30:55.002Z"
}
```

---

## Response Fields Reference

| Field | Type | Always Present | Description |
|---|---|---|---|
| `status` | string | Yes | `APPROVED` `CHALLENGED` `BLOCKED` |
| `transactionId` | string | Yes | Echoed from request |
| `decision` | string | Yes | `ALLOW` `WARN` `BLOCK` |
| `riskScore` | integer | Yes | Composite score 0–100 |
| `riskBand` | string | Yes | `LOW` `MEDIUM` `HIGH` |
| `challenge` | string or null | Yes | `BIOMETRIC_FACEID` or `null` |
| `fastTrackApplied` | boolean | Yes | Whether Fast-Track Override was used |
| `explanation.primary` | string | Yes | Primary reason for the decision |
| `explanation.supporting` | string[] | Yes | Additional contributing reasons (may be empty) |
| `explanation.action` | string | Yes | What to do next |
| `explanation.customerFacing` | string | Yes | Single-sentence customer-safe message |
| `flags` | string[] | Yes | Machine-readable risk flags (may be empty) |
| `auditNote` | string | Yes | Compliance / override audit note |
| `complianceRef` | string | Yes | Regulatory citation string |
| `decidedAt` | string | Yes | ISO 8601 decision timestamp |

---

## Error Codes

### Authentication Errors — `401 Unauthorized`

| Error Code | Meaning | Resolution |
|---|---|---|
| `AUTH_MISSING_HEADERS` | One or more required auth headers absent | Add all four required headers |
| `AUTH_STALE_REQUEST` | `x-psb-timestamp` is > 60 seconds old | Re-sign with current timestamp |
| `AUTH_INVALID_API_KEY` | API key ID not found in registry | Verify key ID; contact PSB Security if newly provisioned |
| `AUTH_INVALID_CHANNEL` | Channel ID not in valid channel list | Check valid channel ID list |
| `AUTH_CHANNEL_MISMATCH` | API key is not authorised for the given channel | Use the correct key for this channel |
| `AUTH_INVALID_SIGNATURE` | HMAC-SHA256 signature does not match | Verify signing string construction; check byte encoding |

### Rate Limit Errors — `429 Too Many Requests`

| Error Code | Meaning | Resolution |
|---|---|---|
| `RATE_LIMIT_EXCEEDED` | Per-account or per-IP limit exceeded | Wait for `Retry-After` seconds before retrying |

### Validation Errors — `400 Bad Request`

| Error Code | Meaning | Resolution |
|---|---|---|
| `VALIDATION_FAILED` | One or more required fields missing or invalid | Check the `fields` array in the error response for specific field issues |

**Validation error response shape:**
```json
{
  "status": "BAD_REQUEST",
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "One or more required fields are missing or invalid.",
    "fields": [
      { "field": "signals.structural.last20Amounts", "issue": "Must be an array of exactly 20 positive numbers." },
      { "field": "transaction.channel", "issue": "Must be one of: UPI, NEFT, RTGS, IMPS, BRANCH." }
    ]
  },
  "helpUrl": "https://developer.psb.in/docs/security/api-contract"
}
```

### Decision Engine Errors — `500 Internal Server Error`

| Error Code | Meaning | Resolution |
|---|---|---|
| `DECISION_ENGINE_FAILURE` | Unexpected error inside the risk scoring or decision engine | Transaction is **held as a precaution**. Do not retry automatically — escalate to PSB Security Operations |

**Important:** A `500` response must never be retried automatically. Treat it as a
soft BLOCK — do not proceed with the transaction until PSB confirms the issue.

### Block Decision — `403 Forbidden`

This is not an error — it is a successful evaluation that produced a BLOCK
outcome. The transaction must not be retried. Response body follows the standard
decision response format with `decision: "BLOCK"`.

---

## Complete Error Response Reference

| HTTP Status | status Field | Cause |
|---|---|---|
| `200` | `APPROVED` | ALLOW decision |
| `200` | `CHALLENGED` | WARN decision — step-up required |
| `400` | `BAD_REQUEST` | Invalid request structure or field values |
| `401` | `UNAUTHORIZED` | Authentication failure |
| `403` | `BLOCKED` | BLOCK decision — funds held |
| `429` | `RATE_LIMITED` | Rate limit exceeded |
| `500` | `INTERNAL_ERROR` | Decision engine failure — transaction held |

---

## Integration Checklist for Payment Channels

Before going live, every payment channel must confirm the following:

- [ ] API key provisioned via PSB HSM key vault (not email)
- [ ] Signature construction tested with PSB-provided reference vectors
- [ ] `x-psb-timestamp` clock synchronisation verified (< 5 second drift)
- [ ] All 5 signal payloads populated from live data sources (not mocked)
- [ ] `signals.structural.last20Amounts` array always contains exactly 20 elements
- [ ] `signals.environmental.transactionHourIST` correctly converted to IST (UTC+5:30)
- [ ] Rate limit response headers parsed and surfaced to operations dashboards
- [ ] `500 INTERNAL_ERROR` handled as a soft-BLOCK — no automatic retry
- [ ] `WARN` response triggers biometric step-up before continuing
- [ ] `BLOCK` response notifies customer with `explanation.customerFacing` message
- [ ] `fastTrackOverride` object only sent when explicitly requested by authorised staff
- [ ] Audit logs retained for minimum 5 years (RBI record-keeping mandate)

---

## SLA & Performance Targets

| Metric | Target | Notes |
|---|---|---|
| P50 Response Time | < 80ms | End-to-end, excluding network |
| P99 Response Time | < 250ms | Under normal load |
| Availability | 99.95% | Excluding planned maintenance |
| Max Request Body Size | 64 KB | Larger bodies rejected with `400` |
| Concurrent Connections | 500 per channel | Contact PSB for higher limits |

---

## Changelog

| Version | Date | Changes |
|---|---|---|
| 1.0.0 | April 2026 | Initial Phase 3 release — all 5 signals, Fast-Track Override, full error codes |

---

*This document is maintained by PSB Security Architecture.*
*All channel integrations must be re-certified after any version change.*
*For queries: `security-arch@psb.in` | Emergency Hotline: `+91-11-2374-0000 ext. 9`*
