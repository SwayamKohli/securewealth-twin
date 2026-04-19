"""
Personalized investment advice built on standard personal finance methodology.
All advice is suppressed when security risk_score > 70.

Endpoint : GET /api/wealth/recommendations
Port     : 8002
Data     : Mock Account Aggregator via Mockoon

Sources:
  - Virginia Tech Extension AAEC-184 (2024)      — savings & liquidity ratios
  - Value Research, 8 Golden Rules of SIP (2025) — SIP amount calculation
  - LinkedIn, Personalizing MF Recommendations (2025) — goal-horizon mapping
  - RBI Digital Lending Directions (2025)        — disclaimer requirement
  - ICICI Prudential MF Industry Report (2025)   — SIP ticket size benchmarks

"""

import httpx
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Config
MOCKOON_BASE      = "http://localhost:3001"
AA_MOCK_ENDPOINT  = f"{MOCKOON_BASE}/mock/account-aggregator"
MOCKOON_TIMEOUT   = 3.0   # seconds — fast fail so the demo is never blocked

DISCLAIMER = "Simulation Only — Not Financial Advice. Consult a SEBI-registered investment advisor before investing."

SUPPRESSION_THRESHOLD = 70  


# Mock fallback — used when Mockoon is unreachable.
MOCK_AA_FALLBACK = {
    "U0041": {
        "user_id"           : "U0041",
        "monthly_income"    : 75000,
        "monthly_expenses"  : 45000,
        "current_savings"   : 200000,
        "account_balance"   : 85000,
        "liquidity_ratio"   : 0.40,
        "spending_breakdown": {"needs": 45000, "wants": 15000, "savings": 15000},
    }
}

DEFAULT_AA = {
    "user_id"           : "DEFAULT",
    "monthly_income"    : 50000,
    "monthly_expenses"  : 35000,
    "current_savings"   : 80000,
    "account_balance"   : 40000,
    "liquidity_ratio"   : 0.30,
    "spending_breakdown": {"needs": 30000, "wants": 12000, "savings": 8000},
}


# Response models
class Recommendation(BaseModel):
    product   : str
    amount    : float
    tenure    : str
    reason    : str
    disclaimer: str = DISCLAIMER


class SpendingAnalysis(BaseModel):
    needs_pct  : float
    wants_pct  : float
    savings_pct: float
    verdict    : str
    alert      : str | None = None


class WealthResponse(BaseModel):
    suppressed            : bool
    user_id               : str
    goal_type             : str | None           = None
    financial_health_score: int | None           = None
    spending_analysis     : SpendingAnalysis | None = None
    recommendations       : list[Recommendation] = []
    reason                : str | None           = None
    message               : str | None           = None
    data_source           : str                  = "Mock Account Aggregator (Mockoon)"


# Core engine functions

def fetch_aa_data(user_id: str) -> dict:
    """
    Pull account aggregator data from Mockoon.
    Falls back to local mock if Mockoon is down — demo should never break on a network blip.
    """
    try:
        response = httpx.get(
            AA_MOCK_ENDPOINT,
            params={"user_id": user_id},
            timeout=MOCKOON_TIMEOUT,
        )
        response.raise_for_status()
        return response.json()
    except Exception:
        return MOCK_AA_FALLBACK.get(user_id, {**DEFAULT_AA, "user_id": user_id})


def compute_financial_health_score(income: float, expenses: float, savings: float) -> tuple[int, dict]:
    """
    0–100 Financial Health Score from three standard ratios.

    Benchmarks from:
      - Virginia Tech Extension AAEC-184 (2024) — savings rate, liquidity ratio
      - Indian Wealth Management Personal Financial Ratios (2018)

    Returns (score, breakdown_dict).
    """
    surplus       = income - expenses
    months_liquid = savings / expenses if expenses > 0 else 0

    # Savings Rate: (income - expenses) / income
    savings_rate = (surplus / income * 100) if income > 0 else 0
    if savings_rate >= 20:
        savings_score = 100
    elif savings_rate >= 10:
        savings_score = 60
    else:
        savings_score = 20

    # Liquidity Ratio: liquid_assets / monthly_expenses
    if months_liquid >= 6:
        liquidity_score = 100
    elif months_liquid >= 3:
        liquidity_score = 70
    else:
        liquidity_score = 30

    # Surplus Rate: surplus / income
    surplus_rate = (surplus / income * 100) if income > 0 else 0
    if surplus_rate >= 30:
        surplus_score = 100
    elif surplus_rate >= 15:
        surplus_score = 65
    else:
        surplus_score = 30

    # Weighted composite — savings 40%, liquidity 35%, surplus 25%
    score = int(
        (savings_score * 0.40) +
        (liquidity_score * 0.35) +
        (surplus_score * 0.25)
    )

    return score, {
        "savings_rate" : round(savings_rate, 1),
        "months_liquid": round(months_liquid, 1),
        "surplus_rate" : round(surplus_rate, 1),
    }


def compute_spending_analysis(income: float, breakdown: dict) -> SpendingAnalysis:
    """
    Checks spending against the 50/30/20 rule.
    Source: LinkedIn — Mastering Your Money: Financial Health Ratios (2026)
    """
    needs   = breakdown.get("needs", 0)
    wants   = breakdown.get("wants", 0)
    savings = breakdown.get("savings", 0)
    total   = needs + wants + savings or 1  # avoid division by zero

    needs_pct   = round(needs   / income * 100, 1)
    wants_pct   = round(wants   / income * 100, 1)
    savings_pct = round(savings / income * 100, 1)

    if needs_pct <= 50 and wants_pct <= 30 and savings_pct >= 20:
        verdict = "Healthy — aligned with 50/30/20 rule"
        alert   = None
    elif needs_pct > 60:
        verdict = "Needs review — essential spending is high"
        alert   = "Essential spending exceeds 60% — build emergency fund before growth investments"
    elif savings_pct < 10:
        verdict = "Low savings rate — prioritise emergency fund"
        alert   = "Savings below 10% of income — consider reducing discretionary spending"
    else:
        verdict = "Moderate — room for improvement"
        alert   = None

    return SpendingAnalysis(
        needs_pct=needs_pct,
        wants_pct=wants_pct,
        savings_pct=savings_pct,
        verdict=verdict,
        alert=alert,
    )


def build_recommendations(goal_type: str, income: float, expenses: float, savings: float) -> list[Recommendation]:
    """
    Picks products and amounts based on goal type and financial position.

    Goal-horizon mapping from:
      - LinkedIn, Personalizing MF Recommendations (2025)
      - Value Research, 8 Golden Rules of SIP (2025)
      - Virginia Tech Extension AAEC-184 (2024)
    """
    surplus      = income - expenses
    target_efund = expenses * 4          # 4-month emergency fund target
    efund_gap    = max(0, target_efund - savings)

    # SIP amount: 20% of surplus, capped at ₹10,000.
    # Never commit more than 20% of surplus to a single SIP — Value Research (2025).
    # Cap at ₹10k; median SIP ticket is ₹2k–₹5k per ICICI Pru MF report (2025).
    sip_amount = min(round(surplus * 0.20 / 100) * 100, 10000)
    sip_amount = max(sip_amount, 500)    # ₹500 floor — AMFI minimum

    recs = []

    if goal_type == "emergency_fund":
        # Liquid FD: no lock-in, instant access. Priority is capital safety.
        # Source: Virginia Tech AAEC-184 (2024)
        recs.append(Recommendation(
            product="Liquid FD",
            amount=min(efund_gap, surplus * 6),
            tenure="No lock-in",
            reason=f"Building your 4-month emergency buffer (₹{target_efund:,.0f} target). Capital safety priority.",
        ))

    elif goal_type == "education":
        # Short horizon (2–5 years) — capital safety over growth.
        # Source: LinkedIn, Personalizing MF Recommendations (2025)
        recs.append(Recommendation(
            product="Fixed Deposit",
            amount=round(surplus * 3),
            tenure="2 years",
            reason="Capital safety for your education goal. FD ensures principal protection over a 2–5 year horizon.",
        ))
        if surplus > 5000:
            recs.append(Recommendation(
                product="Debt Mutual Fund (SIP)",
                amount=sip_amount,
                tenure="Monthly SIP",
                reason="Stable returns to steadily grow your education corpus with lower volatility than equity.",
            ))

    elif goal_type == "home_purchase":
        # Medium horizon (5–10 years) — rupee cost averaging.
        # Source: Value Research, 8 Golden Rules of SIP (2025)
        recs.append(Recommendation(
            product="Balanced Mutual Fund (SIP)",
            amount=sip_amount,
            tenure="Monthly SIP",
            reason="Rupee cost averaging over 5–10 years smooths market volatility for your home purchase corpus.",
        ))
        if efund_gap > 0:
            recs.append(Recommendation(
                product="Recurring Deposit",
                amount=round(surplus * 0.15 / 100) * 100,
                tenure="12 months",
                reason="Build a parallel liquid buffer while your SIP grows the home corpus.",
            ))

    elif goal_type == "retirement":
        # Long horizon (10+ years) — equity exposure is justified here.
        # Source: LinkedIn, Personalizing MF Recommendations (2025)
        recs.append(Recommendation(
            product="Equity Mutual Fund (SIP)",
            amount=sip_amount,
            tenure="Monthly SIP",
            reason="Long horizon absorbs short-term volatility. Equity exposure maximises compounding for retirement.",
        ))
        if surplus > 8000:
            recs.append(Recommendation(
                product="ELSS (Tax-Saving SIP)",
                amount=min(round(surplus * 0.10 / 100) * 100, 5000),
                tenure="Monthly SIP — 3yr lock-in",
                reason="ELSS gives Section 80C tax benefit up to ₹1.5L/year while building retirement wealth.",
            ))

    else:
        # Unknown goal — conservative default, build liquidity first.
        recs.append(Recommendation(
            product="Liquid FD",
            amount=round(surplus * 2),
            tenure="6 months",
            reason="Conservative default: build liquidity before committing to a specific goal.",
        ))

    return recs


# FastAPI app
app = FastAPI(
    title="SecureWealth Twin — Wealth Intelligence Engine",
    description="Personalized investment recommendations with security-first suppression."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/wealth/recommendations", response_model=WealthResponse)
def get_recommendations(
    user_id   : str = Query(..., example="U0041",    description="User ID"),
    risk_score: int = Query(..., example=25,          description="Risk score from Intent Engine (0–100)"),
    goal_type : str = Query(..., example="education", description="education | home_purchase | retirement | emergency_fund"),
):
    # Step 1: Security gate — check risk score before touching AA data.
    # risk_score > 70 → suppress, per PSB spec.
    if risk_score > SUPPRESSION_THRESHOLD:
        return WealthResponse(
            suppressed=True,
            user_id=user_id,
            reason="High fraud risk detected",
            message="Investment advice temporarily paused due to security review",
        )

    # Step 2: Fetch Account Aggregator data (Mockoon or local fallback).
    aa = fetch_aa_data(user_id)

    income    = float(aa.get("monthly_income",   50000))
    expenses  = float(aa.get("monthly_expenses", 35000))
    savings   = float(aa.get("current_savings",  80000))
    breakdown = aa.get("spending_breakdown", {"needs": expenses * 0.7, "wants": expenses * 0.2, "savings": expenses * 0.1})

    if income <= 0 or expenses <= 0:
        raise HTTPException(status_code=422, detail="Invalid AA data: income and expenses must be positive.")

    if expenses >= income:
        return WealthResponse(
            suppressed=True,
            user_id=user_id,
            reason="Expenses exceed income",
            message="No investable surplus detected. Focus on reducing expenses before investing.",
        )

    # Step 3: Financial Health Score.
    health_score, _ = compute_financial_health_score(income, expenses, savings)

    # Step 4: Spending analysis.
    spending = compute_spending_analysis(income, breakdown)

    # Step 5: Product recommendations.
    recs = build_recommendations(goal_type, income, expenses, savings)

    return WealthResponse(
        suppressed=False,
        user_id=user_id,
        goal_type=goal_type,
        financial_health_score=health_score,
        spending_analysis=spending,
        recommendations=recs,
        data_source=f"Mock Account Aggregator (Mockoon) — {AA_MOCK_ENDPOINT}",
    )


@app.get("/api/wealth/health")
def health():
    return {
        "status"               : "ok",
        "engine"               : "Wealth Intelligence Engine v1.0",
        "suppression_threshold": SUPPRESSION_THRESHOLD,
        "supported_goals"      : ["education", "home_purchase", "retirement", "emergency_fund"],
        "mockoon_endpoint"     : AA_MOCK_ENDPOINT,
    }

