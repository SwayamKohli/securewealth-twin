import os
import importlib.util

# ─────────────────────────────────────────────
# LOAD MODULES (because of hyphens in folder names)
# ─────────────────────────────────────────────

base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

# Load phishing_scanner
scanner_path = os.path.join(base_dir, "phishing-detection", "phishing_scanner.py")
spec1 = importlib.util.spec_from_file_location("scanner", scanner_path)
scanner = importlib.util.module_from_spec(spec1)
spec1.loader.exec_module(scanner)

# Load explanation_generator
expl_path = os.path.join(base_dir, "gen-ai", "explanation_generator.py")
spec2 = importlib.util.spec_from_file_location("explanation", expl_path)
explanation = importlib.util.module_from_spec(spec2)
spec2.loader.exec_module(explanation)

# ─────────────────────────────────────────────
# TEST DATA
# ─────────────────────────────────────────────

msgs = [
    # High-risk phishing
    "Your bank account will be blocked! Verify immediately.",
    "Dear customer, your KYC is pending. Update now to avoid suspension.",
    "You have won ₹50,000! Click here to claim your reward now.",
    "URGENT: Unauthorized login detected. Reset your password immediately.",
    "Your Paytm account is locked. Send OTP to restore access.",

    # Transaction scams
    "Please send ₹5000 to this UPI ID to complete your verification.",
    "Refund processed. Share your bank details to receive money.",
    "You sent extra payment by mistake, please return ₹2000 urgently.",

    # Technical phishing
    "System alert: Suspicious activity detected. Login to secure account.",
    "Security notice: Your email will be deactivated unless verified.",

    # Mixed signals
    "Bank alert: Verify your account immediately or it will be permanently blocked.",
    "Income tax refund pending. Submit PAN and bank details now.",

    # Normal messages
    "Hey, are we still meeting tomorrow?",
    "Your Amazon order has been shipped and will arrive soon.",
    "Reminder: Your electricity bill is due in 5 days.",

    # Edge cases
    "This is a test message. Do not share OTP with anyone.",
    "Bank will never ask for your password or OTP.",
]

# ─────────────────────────────────────────────
# EXECUTION
# ─────────────────────────────────────────────

for msg in msgs:
    print("\nMESSAGE:", msg)

    # IMPORTANT: call via module
    result = scanner.scan_message(msg)
    text = explanation.generate_explanation(result)

    print("RISK:", result.risk_level, "| SCORE:", result.phishing_score)
    print("EXPLANATION:", text)