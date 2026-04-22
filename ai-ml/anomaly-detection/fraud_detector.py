import json
from datetime import datetime
from pathlib import Path

import joblib
import numpy as np
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, validator

import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parent.parent))  

from mongodb.behavioral_storage import BehavioralStorage, GLOBAL_FALLBACK_BASELINE

BASE_DIR         = Path(__file__).resolve().parent.parent
MODEL_DIR        = BASE_DIR / "models"
IF_MODEL_PATH    = MODEL_DIR / "anomaly_model.pkl"
SCALER_PATH      = MODEL_DIR / "scaler.pkl"
BASELINE_PATH    = MODEL_DIR / "user_baselines.pkl"
META_PATH        = MODEL_DIR / "model_meta.json"

ISO_FEATURES = ["amount", "otp_entry_time_sec", "liquidity_ratio"]


# request schema
class TransactionInput(BaseModel):
    user_id: str = Field(..., example="U0041",
        description="Unique user ID — used to fetch the user's personalized baseline")
    amount: float = Field(..., gt=0, example=50000.0,
        description="Transaction amount in INR")
    recipient_type: str = Field(..., example="new",
        description="'known' if in the user's beneficiary list, 'new' otherwise")
    otp_entry_time_sec: float = Field(..., gt=0, example=1.2,
        description="Seconds from OTP screen render to Submit. Measure on frontend with Date.now().")
    is_new_device: int = Field(..., ge=0, le=1, example=1,
        description="1 if device fingerprint hasn't been seen for this user before, 0 otherwise")
    is_round_number: int = Field(..., ge=0, le=1, example=1,
        description="1 if the amount is a round number (e.g. 50000, 10000), 0 otherwise")
    liquidity_ratio: float = Field(..., ge=0, le=1, example=0.99,
        description="amount / account_balance — compute on the backend before calling this endpoint")
    timestamp: str = Field(default=None, example="2026-04-19 02:30:00",
        description="ISO datetime of the transaction. Falls back to server time if omitted.")

    @validator("recipient_type")
    def validate_recipient(cls, v):
        if v not in ("known", "new"):
            raise ValueError("recipient_type must be 'known' or 'new'")
        return v


# response schema 
class DetectionResult(BaseModel):
    user_id:        str
    risk_score:     int
    action:         str         # ALLOW | CHALLENGE | BLOCK
    flag:           int         # 0 = safe, 1 = flagged
    reasons:        list[str]   # plain-language explanation tags
    signals:        dict        # raw signal values for the audit log
    baseline_used:  str         # "personalized" or "global_fallback"
    timestamp:      str


# detector 
class FraudDetector:
    def __init__(self):
        for p in [IF_MODEL_PATH, SCALER_PATH, BASELINE_PATH]:
            if not p.exists():
                raise FileNotFoundError(
                    f"Missing: {p}\n"
                    "Run train_model.py and user_baseline_model.py first."
                )
        self.if_model  = joblib.load(IF_MODEL_PATH)
        self.scaler    = joblib.load(SCALER_PATH)
        self.storage = BehavioralStorage()
        if self.storage.is_available():
            self.baselines = self.storage.load_all_baselines()
            self.fallback  = GLOBAL_FALLBACK_BASELINE
        else:
            blob = joblib.load(BASELINE_PATH)
            self.baselines = blob["user_baselines"]
            self.fallback  = blob["global_fallback"]
        with open(META_PATH) as f:
            self.meta = json.load(f)
        print(f"[DETECTOR] Ready | {len(self.baselines)} user baselines loaded | "
              f"Recall={self.meta.get('recall_fraud')} Accuracy={self.meta.get('accuracy')}")

    def score(self, txn: TransactionInput) -> DetectionResult:
        risk_score  = 0
        tags        = []
        uid         = txn.user_id
        b           = self.baselines.get(uid, self.fallback)
        is_personal = uid in self.baselines

        ts   = datetime.fromisoformat(txn.timestamp) if txn.timestamp else datetime.now()
        hour = ts.hour

        # 1. Activity hours — personalized
        # Flag if the transaction falls outside the hours this user normally transacts.
        active_min, active_max = b["active_hours_range"]
        is_off_hours = not (active_min <= hour <= active_max)
        if is_off_hours:
            risk_score += 25
            tags.append(f"Outside user's normal hours (active {active_min}:00–{active_max}:00)")

        # 2. OTP timing — personalized
        # Three separate failure modes: coercion (too fast), session hijack (too slow),
        # and statistically anomalous for this specific user.
        otp_z        = (txn.otp_entry_time_sec - b["avg_otp_time"]) / b["std_otp_time"]
        otp_coercion = txn.otp_entry_time_sec < 2.5
        otp_hijack   = txn.otp_entry_time_sec > 60
        otp_personal = otp_z < -2.5 and not otp_coercion
        if otp_coercion:
            risk_score += 20
            tags.append(f"OTP {txn.otp_entry_time_sec:.1f}s vs user avg {b['avg_otp_time']:.1f}s — coercion risk")
        elif otp_hijack:
            risk_score += 20
            tags.append(f"OTP delay {txn.otp_entry_time_sec:.0f}s — session hijack risk")
        elif otp_personal:
            risk_score += 15
            tags.append(f"OTP unusually fast for this user ({otp_z:.1f}σ below baseline)")

        # 3. Device trust
        if txn.is_new_device == 1:
            risk_score += 30
            tags.append("Unrecognized device")

        # 4. Amount deviation — personalized
        # Two tiers: extreme outlier (>3σ) gets more weight than merely unusual (>2σ outside P90).
        amt_z  = (txn.amount - b["avg_amount"]) / b["std_amount"]
        lo, hi = b["typical_amount_range"]
        if amt_z > 3.0:
            risk_score += 20
            tags.append(f"Extreme amount: ₹{txn.amount:,.0f} ({amt_z:.1f}σ above ₹{b['avg_amount']:,.0f} baseline)")
        elif txn.amount > hi and amt_z > 2.0:
            risk_score += 15
            tags.append(f"₹{txn.amount:,.0f} outside typical range ₹{lo:,.0f}–₹{hi:,.0f} ({amt_z:.1f}σ)")

        # 5. Round number — personalized
        # Only flag if this user rarely sends round amounts. Not meaningful for users
        # who do it all the time (e.g. rent, SIP).
        if txn.is_round_number == 1 and b["round_number_frequency"] < 15:
            risk_score += 10
            tags.append(f"Round amount atypical for user (baseline: {b['round_number_frequency']}% round txns)")

        # 6. New recipient — personalized
        # Only meaningful for users who almost always transact with known contacts.
        if txn.recipient_type == "new" and b["known_recipient_rate"] > 0.85:
            risk_score += 10
            tags.append(f"New recipient — user sends to known contacts {b['known_recipient_rate']*100:.0f}% of the time")

        # 7. Isolation Forest — catches combinations the individual rules miss
        X_row    = self.scaler.transform([[txn.amount, txn.otp_entry_time_sec, txn.liquidity_ratio]])
        if_score = float(self.if_model.decision_function(X_row)[0])
        if if_score < -0.1:
            risk_score += 30
            tags.append("High multi-dimensional anomaly (Isolation Forest)")
        elif if_score < 0.0:
            risk_score += 15
            tags.append("Moderate anomaly (Isolation Forest)")

        risk_score = min(risk_score, 100)
        if risk_score <= 35:   action, flag = "ALLOW",     0
        elif risk_score <= 75: action, flag = "CHALLENGE", 1
        else:                  action, flag = "BLOCK",     1

        return DetectionResult(
            user_id       = uid,
            risk_score    = risk_score,
            action        = action,
            flag          = flag,
            reasons       = tags if tags else ["No anomalies detected"],
            signals       = {
                "hour":             hour,
                "is_off_hours":     is_off_hours,
                "otp_time_sec":     txn.otp_entry_time_sec,
                "otp_z_score":      round(otp_z, 3),
                "otp_coercion":     otp_coercion,
                "is_new_device":    txn.is_new_device,
                "amount_z_score":   round(amt_z, 3),
                "typical_range":    b["typical_amount_range"],
                "if_raw_score":     round(if_score, 4),
                "liquidity_ratio":  txn.liquidity_ratio,
                "recipient_type":   txn.recipient_type,
            },
            baseline_used = "personalized" if is_personal else "global_fallback",
            timestamp     = ts.isoformat(),
        )


# app
app      = FastAPI(title="SURAKSHA Fraud Detector API")
detector = FraudDetector()

app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])


@app.post("/api/ai/detect-anomaly", response_model=DetectionResult)
def detect_anomaly(txn: TransactionInput):
    try:
        # Score the transaction in real-time using existing baselines
        result = detector.score(txn)
        
        # Store the raw transaction + risk result for nightly batch processing.
        if detector.storage.is_available():
            event_data = txn.dict()
            event_data["risk_score"] = result.risk_score
            event_data["action"]     = result.action
            event_data["flag"]       = result.flag
            # Fail-safe saving
            try:
                detector.storage.save_session_event(txn.user_id, event_data)
            except Exception as store_err:
                print(f"[Warning] Failed to store session event: {store_err}")

        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/ai/health")
def health():
    return {
        "status":              "ok",
        "model":               detector.meta.get("model"),
        "recall":              detector.meta.get("recall_fraud"),
        "accuracy":            detector.meta.get("accuracy"),
        "users_with_baseline": len(detector.baselines), 
        **detector.storage.health_check(),
    }


if __name__ == "__main__":
    uvicorn.run("fraud_detector:app", host="0.0.0.0", port=8001, reload=True)