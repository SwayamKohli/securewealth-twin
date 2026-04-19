"""
Single entry point for fraud detection + wealth recommendations.
Instead of duplicating ML logic, this service acts as an orchestrator:
  1. Calls Fraud Detector (port 8001)
  2. If risk is acceptable, calls Recommendation Engine (port 8002)

  POST /detect-anomaly  — scores a transaction, optionally returns wealth advice
"""
import httpx
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Config
FRAUD_DETECTOR_URL        = "http://localhost:8001/api/ai/detect-anomaly"
RECOMMENDATION_ENGINE_URL = "http://localhost:8002/api/wealth/recommendations"
REQUEST_TIMEOUT           = 3.0   # fail fast


# Request / Response models
class TransactionInput(BaseModel):
    user_id            : str   = Field(...,  example="U0041")
    amount             : float = Field(...,  example=50000.0)
    is_round_number    : int   = Field(...,  ge=0, le=1, example=1)
    recipient_type     : str   = Field(...,  example="new")
    otp_entry_time_sec : float = Field(...,  example=1.8)
    is_new_device      : int   = Field(...,  ge=0, le=1, example=1)
    liquidity_ratio    : dict | float = Field(...,  example=0.30)
    timestamp          : str | None = Field(None, example="2026-04-19T02:15:00")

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


def fetch_fraud_score(txn: TransactionInput) -> dict:
    """ Calls the actual ML Fraud Detector API """
    # Pass everything except 'goal_type' which is specific to wealth_service
    payload = txn.dict(exclude={"goal_type"}, exclude_none=True)
    
    # ensure liquidity_ratio is float for the validator
    if isinstance(payload.get("liquidity_ratio"), dict):
        payload["liquidity_ratio"] = payload["liquidity_ratio"].get("value", 0.0)
        
    try:
        r = httpx.post(FRAUD_DETECTOR_URL, json=payload, timeout=REQUEST_TIMEOUT)
        r.raise_for_status()
        return r.json()
    except Exception as e:
        # If fraud service is down, fail secure
        raise HTTPException(
            status_code=503, 
            detail=f"Fraud Detection Service unavailable: {str(e)}"
        )


def fetch_wealth_advice(user_id: str, risk_score: int, goal_type: str) -> dict | None:
    """ Calls the recommendation engine API """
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
    title="SecureWealth Twin — Unified Gateway Service",
    description="Single entry point orchestrating fraud detection + wealth recommendations.",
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
    Scores a transaction via the Fraud Detector API.
    If acceptable and requested, fetches wealth advice.
    """
    fraud_result = fetch_fraud_score(txn)
    
    risk_score = fraud_result["risk_score"]
    
    wealth_advice = None
    if txn.goal_type and risk_score <= 70:
        wealth_advice = fetch_wealth_advice(txn.user_id, risk_score, txn.goal_type)

    return AnomalyResponse(
        user_id       = fraud_result["user_id"],
        risk_score    = risk_score,
        action        = fraud_result["action"],
        reasons       = fraud_result["reasons"],
        baseline_used = fraud_result["baseline_used"],
        anomaly_flag  = fraud_result["flag"] == 1,
        wealth_advice = wealth_advice,
        scored_at     = datetime.now(timezone.utc).isoformat(),
    )


@app.get("/api/wealth/recommendations")
def get_standalone_recommendations(
    user_id: str = Query(..., description="Unique identifier of the user (e.g., U0041)"),
    risk_score: int = Query(0, description="Risk score, advice suppressed if > 70"),
    goal_type: str | None = Query(None, description="Optional investment goal (e.g., education, retirement)")
):
    """
    Directly fetches wealth recommendations for Dashboard usage purely through the Gateway.
    Allows Port 8002 to be logically firewalled from the outside.
    """
    advice = fetch_wealth_advice(user_id, risk_score, goal_type or "")
    if advice is None:
        raise HTTPException(
            status_code=503, 
            detail="Recommendation Engine Service unavailable or request failed."
        )
    return advice


@app.get("/health")
def health():
    return {
        "status"       : "ok",
        "service"      : "Wealth Gateway Service",
        "port"         : 8000,
    }
