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
    # High urgency + authority
    "Your account has been flagged for suspicious activity. Verify immediately to avoid restriction.",
    "Final notice: Your bank account will be frozen within 2 hours unless updated.",
    "RBI alert: Complete KYC verification to continue banking services.",
    "Immediate action required: Confirm your identity to prevent account lock.",
    "Your debit card will be deactivated today. Update details now.",

    # Credential harvesting
    "Please confirm your net banking username and password to secure your account.",
    "Verify your account by entering your registered mobile number and OTP.",
    "Login required: Update your banking credentials to avoid suspension.",
    "Re-authenticate your account to restore access.",
    "Security check: Enter your ATM PIN to continue.",

    # Payment / UPI scams
    "You have received a payment request of ₹4,999. Approve to receive funds.",
    "Pending UPI request. Accept now to avoid cancellation.",
    "Transfer failed. Retry payment to this UPI ID immediately.",
    "Send ₹100 to verify your account for receiving large transfers.",
    "Complete payment to activate your bank account.",

    # Refund / reward bait
    "Your cashback of ₹2,000 is pending. Claim now.",
    "Refund initiated. Provide bank details to receive funds.",
    "You are eligible for a loyalty bonus. Click to redeem.",
    "Overcharged amount detected. Confirm details for refund.",
    "Congratulations! You qualify for a banking reward program.",

    # Social engineering
    "Hi, this is your bank executive. Please verify your details for compliance.",
    "We noticed unusual login behavior. Can you confirm it was you?",
    "Kindly update your profile to avoid inconvenience.",
    "Your profile is incomplete. Please complete verification.",
    "We need to confirm your identity for regulatory purposes.",

    # Technical/system tone
    "Security alert: Unauthorized access attempt detected.",
    "System generated notice: Update your credentials immediately.",
    "Account validation required due to system upgrade.",
    "Encryption update pending. Login to secure your account.",
    "Firewall alert: Suspicious transaction blocked. Verify now.",

    # Mixed intent
    "Your account is at risk. Login and update KYC immediately.",
    "Unauthorized transaction detected. Share OTP to cancel.",
    "Bank alert: Send verification amount to avoid account freeze.",
    "Final warning: Provide PAN details or account will be suspended.",
    "Urgent: Accept UPI request to receive pending refund.",

    # Behavioral + transactional
    "Large transaction detected. Confirm immediately.",
    "Multiple login attempts detected. Secure your account now.",
    "New device login detected. Verify your identity.",
    "Transaction limit exceeded. Upgrade your account.",
    "High-value transfer pending approval.",

    # Legit-looking but risky
    "Reminder: Please review your recent transaction activity.",
    "Your monthly statement is ready. Login to view.",
    "Account update required for uninterrupted services.",
    "Please confirm your registered details.",
    "Your banking profile needs attention.",

    # Clean / benign
    "Your salary has been credited successfully.",
    "Your bank statement for this month is available.",
    "Transaction of ₹500 completed successfully.",
    "Your ATM withdrawal was successful.",
    "Thank you for banking with us."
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