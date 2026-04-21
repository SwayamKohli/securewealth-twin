import sys
from pathlib import Path
from typing import Dict, Any

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

# path hack (since your structure is messy)
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

# your storage layer
from mongodb.behavioral_storage import BehavioralStorage, GLOBAL_FALLBACK_BASELINE
class NudgeContext(BaseModel):
    user_id: str
    amount: float
    hour: int
    is_new_recipient: bool
    liquidity_ratio: float
    is_new_device: bool = False
def generate_safety_nudge(context: NudgeContext) -> str:
    storage = BehavioralStorage()

    if storage.is_available():
        baseline = storage.get_baseline(context.user_id)
        if not baseline:
            baseline = GLOBAL_FALLBACK_BASELINE.copy()
    else:
        baseline = GLOBAL_FALLBACK_BASELINE.copy()

    scored_nudges = []

    avg = baseline.get("avg_amount", 8500)
    std = baseline.get("std_amount", 12000)

    # ───────── 1. Amount anomaly (HIGH PRIORITY) ─────────
    if std > 0:
        z_score = abs(context.amount - avg) / std
        if z_score > 2.5:
            scored_nudges.append((
                "This amount is unusually high compared to your typical transactions.",
                0.9
            ))

    # ───────── 2. Liquidity risk (HIGH PRIORITY) ─────────
    if context.liquidity_ratio > 0.8 and context.amount > avg * 2:
        scored_nudges.append((
            "Large transfers with high liquidity can be risky—consider splitting.",
            0.85
        ))

    # ───────── 3. New device (IDENTITY RISK) ─────────
    if context.is_new_device:
        scored_nudges.append((
            "Transaction from a new device detected—confirm it's you.",
            0.8
        ))

    # ───────── 4. New recipient (SOCIAL ENGINEERING RISK) ─────────
    known_rate = baseline.get("known_recipient_rate", 0.78)
    if context.is_new_recipient and known_rate > 0.8:
        scored_nudges.append((
            "This is a first-time recipient—verify details carefully.",
            0.75
        ))

    # ───────── 5. Time anomaly (LOWER PRIORITY) ─────────
    active_min, active_max = baseline.get("active_hours_range", [8, 22])
    if context.hour < active_min or context.hour > active_max:
        scored_nudges.append((
            f"You usually transact between {active_min}:00–{active_max}:00.",
            0.6
        ))

    # ───────── 6. Round number (LOW PRIORITY) ─────────
    is_round = context.amount % 1000 == 0
    round_freq = baseline.get("round_number_frequency", 12.0)
    if is_round and round_freq < 10:
        scored_nudges.append((
            "You rarely use round numbers—double-check this transaction.",
            0.5
        ))

    # ───────── SORT + SELECT ─────────
    if scored_nudges:
        scored_nudges.sort(key=lambda x: x[1], reverse=True)

        # return top 2 (not just 1)
        return " ".join(n[0] for n in scored_nudges[:2])

    return "No unusual behavior detected."