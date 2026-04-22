import os
import importlib.util
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

# ─────────────────────────────────────────────
# LOAD explanation_generator.py (your requirement)
# ─────────────────────────────────────────────
current_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(current_dir)   # go up one level
expl_path = os.path.join(project_root, "gen-ai", "explanation_generator.py")
spec = importlib.util.spec_from_file_location("explanation", expl_path)
explanation = importlib.util.module_from_spec(spec)
spec.loader.exec_module(explanation)

# ─────────────────────────────────────────────
# FASTAPI APP
# ─────────────────────────────────────────────
app = FastAPI(
    title="Explainability Service",
    description="Generates phishing explanations with guardrails",
)

# ─────────────────────────────────────────────
# REQUEST MODEL
# ─────────────────────────────────────────────
class MessageRequest(BaseModel):
    message: str

# ─────────────────────────────────────────────
# GUARDRAILS
# ─────────────────────────────────────────────
FINANCIAL_ADVICE_KEYWORDS = [
    "invest", "stock", "crypto", "mutual fund",
    "where to put money", "best investment",
    "should i invest", "financial advice",
    "trading tip", "buy or sell"
]

DISCLAIMER = (
    " This explanation is for informational purposes only and does not constitute financial advice."
)

def contains_financial_advice(text: str) -> bool:
    text = text.lower()
    return any(k in text for k in FINANCIAL_ADVICE_KEYWORDS)

# ─────────────────────────────────────────────
# ENDPOINT
# ─────────────────────────────────────────────
@app.post("/generate-explanation")
def generate_explanation_api(req: MessageRequest):
    message = req.message

    # Guardrail: block financial advice queries
    if contains_financial_advice(message):
        raise HTTPException(
            status_code=400,
            detail="Financial advice queries are not supported."
        )

    try:
        # Run your pipeline
        result = explanation.scan_message(message)
        explanation_text = explanation.generate_explanation(result)

        # Append disclaimer
        explanation_text += DISCLAIMER

        return {
            "phishing_score": result.phishing_score,
            "risk_level": result.risk_level,
            "explanation": explanation_text,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─────────────────────────────────────────────
# HEALTH CHECK
# ─────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok"}