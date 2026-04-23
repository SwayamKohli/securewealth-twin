import os
import importlib.util
from fastapi import FastAPI, HTTPException

# ───────── LOAD MODULE FROM ai-ml/gen-ai ─────────
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
file_path = BASE_DIR / "gen-ai" / "safety_nudges.py"

spec = importlib.util.spec_from_file_location("safety_nudges", file_path)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

# extract functions/classes
generate_safety_nudge = module.generate_safety_nudge
NudgeContext = module.NudgeContext


# ───────── FASTAPI APP ─────────
app = FastAPI(title="Safety Nudges Service")


@app.post("/generate-safety-nudge")
def get_nudge(context: NudgeContext):
    try:
        nudge = generate_safety_nudge(context)
        return {"nudge": nudge}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok"} 