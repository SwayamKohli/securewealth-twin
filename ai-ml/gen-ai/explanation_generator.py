import importlib.util
import os

base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
file_path = os.path.join(base_dir, "phishing-detection", "phishing_scanner.py")

spec = importlib.util.spec_from_file_location("phishing_scanner", file_path)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
scan_message = module.scan_message
ScanResult =module.ScanResult
GROUP_REASONING = {
    "authority": "pretends to be from a trusted or official source",
    "urgency": "creates pressure to act quickly",
    "credential": "tries to obtain sensitive information",
    "transaction": "involves money or payment actions",
    "technical": "mimics system or security alerts",
    "social_engineering": "manipulates trust or emotions",
    "behavioural": "shows unusual transaction behavior",
}


def generate_explanation(result: ScanResult) -> str:
    parts = []

    # Severity
    score = result.phishing_score
    risk = result.risk_level

    if risk == "HIGH":
        parts.append(f"This message is highly likely to be a phishing attempt (score: {score}).")
    elif risk == "MEDIUM":
        parts.append(f"This message shows multiple suspicious characteristics (score: {score}).")
    elif risk == "LOW":
        parts.append(f"This message has some warning signs but is not strongly malicious (score: {score}).")
    else:
        parts.append(f"This message appears safe with minimal risk (score: {score}).")

    # WHY (groups)
    explanations = [
        GROUP_REASONING[g]
        for g in result.signal_groups_fired
        if g in GROUP_REASONING
    ]
    if explanations:
        parts.append("It is suspicious because it " + ", ".join(explanations) + ".")

    # Top signal (focus)
    if result.top_signal:
        parts.append(f"The strongest indicator is '{result.top_signal.replace('_',' ')}'.")

    # Evidence
    evidence = []
    for signal, kws in result.detected_keywords.items():
        if kws and kws != ["context"]:
            evidence.append(f"{signal.replace('_',' ')} ({', '.join(kws[:3])})")

    if evidence:
        parts.append("Detected patterns include: " + ", ".join(evidence[:3]) + ".")

    # Negative signals
    if result.negative_signals_found:
        parts.append("However, some elements suggest legitimacy: " +
                     ", ".join(result.negative_signals_found) + ".")

    # Action
    if result.top_signal:
        if "credential" in result.top_signal:
            parts.append("Do not share any personal or login information.")
        elif "transaction" in result.top_signal:
            parts.append("Avoid sending money or approving payments.")
        elif "authority" in result.top_signal:
            parts.append("Verify the sender through official channels.")
        else:
            parts.append("Proceed cautiously and verify the message.")

    return " ".join(parts)