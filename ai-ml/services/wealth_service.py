"""
Single entry point for fraud detection + wealth recommendations.

  POST /detect-anomaly  — scores a transaction, returns risk + action
  GET  /recommendations — wealth advice, only fires if risk <= 70

"""
from pathlib import Path
import joblib
import numpy as np
import httpx
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent.parent

# Load at startup. Not on every request — these are slow.
try:
    MODEL     = joblib.load(BASE_DIR / "models" / "anomaly_model.pkl")
    SCALER    = joblib.load(BASE_DIR / "models" / "scaler.pkl")
    BASELINES = joblib.load(BASE_DIR / "models" / "user_baselines.pkl")
    print("[WealthService] Models loaded.")
except FileNotFoundError as e:
    print(f"[WealthService] WARNING: Missing model file — {e}. Running in fallback mode.")
    MODEL = SCALER = BASELINES = None

# Config
RECOMMENDATION_ENGINE_URL = "http://localhost:8002/api/wealth/recommendations"
REQUEST_TIMEOUT           = 3.0   # fail fast — don't block fraud response on a slow wealth call

RISK_WEIGHTS = {"behavioral": 0.50, "device": 0.30, "amount": 0.20}

# Used when a user has no transaction history yet
GLOBAL_FALLBACK = {
    "active_hours_range"   : [8, 22],
    "typical_amount_range" : [500, 5000],
    "avg_amount"           : 2000.0,
    "std_amount"           : 1500.0,
    "avg_otp_time"         : 12.0,
    "round_number_frequency": 0.05,
    "known_recipient_rate" : 0.80,
    "new_device_rate"      : 0.05,
}


# Request / Response models
class TransactionInput(BaseModel):
    user_id            : str   = Field(...,  example="U0041")
    amount             : float = Field(...,  example=50000.0)
    is_round_number    : bool  = Field(...,  example=True)
    recipient_type     : str   = Field(...,  example="new")
    otp_entry_time_sec : float = Field(...,  example=1.8)
    is_new_device      : bool  = Field(...,  example=True)
    liquidity_ratio    : float = Field(...,  example=0.30)
    timestamp          : str   = Field(...,  example="2026-04-19T02:15:00")

    # Optional — triggers wealth advice chaining downstream
    goal_type          : str | None = Field(None, example="education")


class AnomalyResponse(BaseModel):
    user_id            : str
    risk_score         : int
    action             : str          # ALLOW | CHALLENGE | BLOCK
    reasons            : list[str]
    baseline_used      : str          # "personalized" | "global_fallback"
    anomaly_flag       : bool
    wealth_advice      : dict | None  # populated only if goal_type given and risk <= 70
    scored_at          : str


# Scoring logic

def get_baseline(user_id: str) -> tuple[dict, str]:
    """Returns (baseline_dict, source_label). Falls back to global if user is new."""
    if BASELINES and user_id in BASELINES:
        return BASELINES[user_id], "personalized"
    return GLOBAL_FALLBACK, "global_fallback"


def compute_risk_score(txn: TransactionInput, baseline: dict) -> tuple[int, list[str]]:
    """
    Three layers:
      1. Hard behavioral rules — Night Owl, OTP Distress, New Device
      2. Per-user Z-score on amount
      3. Isolation Forest on the full feature vector

    Weights: behavioral 50%, device 30%, amount 20%.
    """
    behavioral_points = 0
    device_points     = 0
    amount_points     = 0
    reasons           = []

    hour = datetime.fromisoformat(txn.timestamp).hour

    # Layer 1: Behavioral rules

    # Night Owl — transactions outside the user's normal active window
    active_start, active_end = baseline["active_hours_range"]
    if not (active_start <= hour <= active_end):
        behavioral_points += 25
        reasons.append("night_owl")

    # OTP in under 2.5s is a coercion signal (NIST SP 800-63B)
    if txn.otp_entry_time_sec < 2.5:
        behavioral_points += 20
        reasons.append("otp_distress")

    # Round numbers are rare for this user (Nigrini 2012)
    if txn.is_round_number and baseline["round_number_frequency"] < 0.35:
        behavioral_points += 10
        reasons.append("round_number")

    # New recipient when the user almost always pays known ones
    if txn.recipient_type == "new" and baseline["known_recipient_rate"] > 0.70:
        behavioral_points += 10
        reasons.append("new_recipient")

    # Layer 2: Amount Z-score
    avg = baseline["avg_amount"]
    std = baseline["std_amount"] or 1.0
    z   = (txn.amount - avg) / std

    lo, hi = baseline["typical_amount_range"]
    if z > 3.0:
        amount_points += 20
        reasons.append("amount_3x_deviation")
    elif z > 2.0 or txn.amount > hi * 2:
        amount_points += 15
        reasons.append("amount_2x_deviation")

    # Layer 3: Device trust
    if txn.is_new_device:
        device_points += 30
        reasons.append("unrecognized_device")

    # High liquidity softens the amount risk — probably a legitimate urgent withdrawal
    if txn.liquidity_ratio > 0.60 and "amount_3x_deviation" in reasons:
        amount_points -= 10
        reasons.append("high_liquidity_context")

    # Isolation Forest bonus (only if models are loaded)
    if MODEL and SCALER:
        features = np.array([[
            txn.amount,
            txn.otp_entry_time_sec,
            txn.liquidity_ratio,
        ]])
        score = MODEL.decision_function(SCALER.transform(features))[0]
        if score < -0.1:
            behavioral_points += 30
            reasons.append("if_high_anomaly")
        elif score < 0.0:
            behavioral_points += 15
            reasons.append("if_moderate_anomaly")

    # Cap each component, then weight
    b = min(behavioral_points, 100)
    d = min(device_points,     100)
    a = min(max(amount_points, 0), 100)

    risk_score = int(
        b * RISK_WEIGHTS["behavioral"] +
        d * RISK_WEIGHTS["device"]     +
        a * RISK_WEIGHTS["amount"]
    )

    return min(risk_score, 100), reasons


def decide_action(risk_score: int) -> str:
    if risk_score <= 35:
        return "ALLOW"
    elif risk_score <= 75:
        return "CHALLENGE"
    return "BLOCK"


def fetch_wealth_advice(user_id: str, risk_score: int, goal_type: str) -> dict | None:
    """
    Calls the recommendation engine on port 8002.
    Returns None on any failure — fraud response should never hang on this.
    """
    try:
        r = httpx.get(
            RECOMMENDATION_ENGINE_URL,
            params={"user_id": user_id, "risk_score": risk_score, "goal_type": goal_type},
            timeout=REQUEST_TIMEOUT,
        )
        r.raise_for_status()
        return r.json()
    except Exception:
        return None


# App
app = FastAPI(
    title="SecureWealth Twin — Unified AI Service",
    description="Single entry point for fraud detection and wealth recommendations.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/detect-anomaly", response_model=AnomalyResponse)
def detect_anomaly(txn: TransactionInput):
    """
    Scores a transaction, optionally appends wealth advice.

    1. Pull user baseline (personalized if available, global otherwise)
    2. Score through the 3-layer engine
    3. Decide action
    4. If goal_type is set and risk is low enough, fetch wealth advice
    """
    baseline, baseline_used = get_baseline(txn.user_id)

    risk_score, reasons = compute_risk_score(txn, baseline)
    action              = decide_action(risk_score)

    wealth_advice = None
    if txn.goal_type and risk_score <= 70:
        wealth_advice = fetch_wealth_advice(txn.user_id, risk_score, txn.goal_type)

    return AnomalyResponse(
        user_id       = txn.user_id,
        risk_score    = risk_score,
        action        = action,
        reasons       = reasons,
        baseline_used = baseline_used,
        anomaly_flag  = risk_score > 35,
        wealth_advice = wealth_advice,
        scored_at     = datetime.now(timezone.utc).isoformat(),
    )


@app.get("/health")
def health():
    return {
        "status"       : "ok",
        "service"      : "Wealth Service",
        "models_loaded": MODEL is not None,
        "port"         : 8001,
        "chains_to"    : RECOMMENDATION_ENGINE_URL,
    }

