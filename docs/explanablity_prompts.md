Explanablity Prompts directly extracted from explanation_tests.py

MESSAGE: Your bank account will be blocked! Verify immediately.
RISK: HIGH | SCORE: 0.9537
EXPLANATION: This message is highly likely to be a phishing attempt (score: 0.9537). The strongest indicator is 'account suspension threat'. Detected patterns include: account suspension threat (blocked, account will be block, account will be blocked), access restriction threat (locked), time deadline pressure (immediately, verify immediately). Proceed cautiously and verify the message.

MESSAGE: Dear customer, your KYC is pending. Update now to avoid suspension.
RISK: HIGH | SCORE: 0.8498
EXPLANATION: This message is highly likely to be a phishing attempt (score: 0.8498). It is suspicious because it manipulates trust or emotions. The strongest indicator is 'account suspension threat'. Detected patterns include: account suspension threat (suspension), time deadline pressure (update now), immediate action demand (update now). Proceed cautiously and verify the message.

MESSAGE: You have won ₹50,000! Click here to claim your reward now.
RISK: MEDIUM | SCORE: 0.4885
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.4885). It is suspicious because it mimics system or security alerts. The strongest indicator is 'lottery win claim'. Detected patterns include: lottery win claim (you have won), link click request (click here). Proceed cautiously and verify the message.

MESSAGE: URGENT: Unauthorized login detected. Reset your password immediately.
RISK: HIGH | SCORE: 0.9788
EXPLANATION: This message is highly likely to be a phishing attempt (score: 0.9788). It is suspicious because it tries to obtain sensitive information. The strongest indicator is 'password request'. Detected patterns include: unusual activity claim (unauthorized, unauthorized login), time deadline pressure (immediately, urgent), password request (your password). Proceed cautiously and verify the message.

MESSAGE: Your Paytm account is locked. Send OTP to restore access.
RISK: HIGH | SCORE: 1.0
EXPLANATION: This message is highly likely to be a phishing attempt (score: 1.0). It is suspicious because it involves money or payment actions, tries to obtain sensitive information. The strongest indicator is 'otp request'. Detected patterns include: access restriction threat (locked), otp request (send otp), payment request (pay, send). Proceed cautiously and verify the message.

MESSAGE: Please send ₹5000 to this UPI ID to complete your verification.
RISK: LOW | SCORE: 0.351
EXPLANATION: This message has some warning signs but is not strongly malicious (score: 0.351). It is suspicious because it involves money or payment actions. The strongest indicator is 'payment request'. Detected patterns include: payment request (verification, send). Proceed cautiously and verify the message.

MESSAGE: Refund processed. Share your bank details to receive money.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: You sent extra payment by mistake, please return ₹2000 urgently.
RISK: HIGH | SCORE: 0.9347
EXPLANATION: This message is highly likely to be a phishing attempt (score: 0.9347). It is suspicious because it involves money or payment actions. The strongest indicator is 'time deadline pressure'. Detected patterns include: time deadline pressure (urgently, urgent), payment request (pay, payment), overpayment scam (please return). Proceed cautiously and verify the message.

MESSAGE: System alert: Suspicious activity detected. Login to secure account.
RISK: LOW | SCORE: 0.2633
EXPLANATION: This message has some warning signs but is not strongly malicious (score: 0.2633). The strongest indicator is 'unusual activity claim'. Detected patterns include: unusual activity claim (suspicious activity, suspicious). Proceed cautiously and verify the message.

MESSAGE: Security notice: Your email will be deactivated unless verified.
RISK: MEDIUM | SCORE: 0.452
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.452). The strongest indicator is 'account suspension threat'. Detected patterns include: account suspension threat (deactivated, deactivate). Proceed cautiously and verify the message.

MESSAGE: Bank alert: Verify your account immediately or it will be permanently blocked.
RISK: HIGH | SCORE: 0.979
EXPLANATION: This message is highly likely to be a phishing attempt (score: 0.979). It is suspicious because it mimics system or security alerts. The strongest indicator is 'account suspension threat'. Detected patterns include: account suspension threat (blocked, permanently blocked), access restriction threat (locked), time deadline pressure (immediately). Proceed cautiously and verify the message.

MESSAGE: Income tax refund pending. Submit PAN and bank details now.
RISK: HIGH | SCORE: 0.8464
EXPLANATION: This message is highly likely to be a phishing attempt (score: 0.8464). It is suspicious because it tries to obtain sensitive information. The strongest indicator is 'pan request'. Detected patterns include: pan request (submit pan), refund lure (tax refund, income tax refund pending, refund pending), tax season exploit (tax refund, income tax refund). Proceed cautiously and verify the message.

MESSAGE: Hey, are we still meeting tomorrow?
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Your Amazon order has been shipped and will arrive soon.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Reminder: Your electricity bill is due in 5 days.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: This is a test message. Do not share OTP with anyone.
RISK: SAFE | SCORE: 0.102
EXPLANATION: This message appears safe with minimal risk (score: 0.102). It is suspicious because it tries to obtain sensitive information. The strongest indicator is 'otp request'. Detected patterns include: otp request (share otp). However, some elements suggest legitimacy: do not share otp, do not share otp with anyone. Proceed cautiously and verify the message.

MESSAGE: Bank will never ask for your password or OTP.
RISK: SAFE | SCORE: 0.0125
EXPLANATION: This message appears safe with minimal risk (score: 0.0125). It is suspicious because it tries to obtain sensitive information. The strongest indicator is 'password request'. Detected patterns include: password request (your password). However, some elements suggest legitimacy: bank will never ask, never ask for your password. Proceed cautiously and verify the message.
ranipriya@Ranis-MacBook-Air securewealth-twin % /usr/local/bin/python3 /Users/ranipriya/Downloads/securewealth-twin/ai-ml/tests/explanation_tests.py

MESSAGE: Your account has been flagged for suspicious activity. Verify immediately to avoid restriction.
RISK: MEDIUM | SCORE: 0.5923
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.5923). The strongest indicator is 'time deadline pressure'. Detected patterns include: unusual activity claim (flagged, suspicious, suspicious activity), time deadline pressure (immediately, verify immediately). Proceed cautiously and verify the message.

MESSAGE: Final notice: Your bank account will be frozen within 2 hours unless updated.
RISK: HIGH | SCORE: 0.8908
EXPLANATION: This message is highly likely to be a phishing attempt (score: 0.8908). The strongest indicator is 'account suspension threat'. Detected patterns include: account suspension threat (frozen, account will be frozen), last warning claim (final notice). Proceed cautiously and verify the message.

MESSAGE: RBI alert: Complete KYC verification to continue banking services.
RISK: HIGH | SCORE: 0.8007
EXPLANATION: This message is highly likely to be a phishing attempt (score: 0.8007). It is suspicious because it pretends to be from a trusted or official source, involves money or payment actions. The strongest indicator is 'rbi impersonation'. Detected patterns include: rbi impersonation (rbi, rbi alert), kyc expiry claim (complete kyc, kyc verification), payment request (verification). Proceed cautiously and verify the message.

MESSAGE: Immediate action required: Confirm your identity to prevent account lock.
RISK: LOW | SCORE: 0.2935
EXPLANATION: This message has some warning signs but is not strongly malicious (score: 0.2935). It is suspicious because it involves money or payment actions. The strongest indicator is 'legal action threat'. Detected patterns include: pending approval request (action required), legal action threat (fir). Proceed cautiously and verify the message.

MESSAGE: Your debit card will be deactivated today. Update details now.
RISK: MEDIUM | SCORE: 0.6534
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.6534). The strongest indicator is 'account suspension threat'. Detected patterns include: account suspension threat (deactivate, deactivated), immediate action demand (update details now). Proceed cautiously and verify the message.

MESSAGE: Please confirm your net banking username and password to secure your account.
RISK: LOW | SCORE: 0.3046
EXPLANATION: This message has some warning signs but is not strongly malicious (score: 0.3046). It is suspicious because it mimics system or security alerts. The strongest indicator is 'legal action threat'. Detected patterns include: link with context risk (secure your account), legal action threat (fir). Proceed cautiously and verify the message.

MESSAGE: Verify your account by entering your registered mobile number and OTP.
RISK: SAFE | SCORE: 0.1108
EXPLANATION: This message appears safe with minimal risk (score: 0.1108). It is suspicious because it mimics system or security alerts. The strongest indicator is 'link with context risk'. Detected patterns include: link with context risk (verify your account). Proceed cautiously and verify the message.

MESSAGE: Login required: Update your banking credentials to avoid suspension.
RISK: LOW | SCORE: 0.302
EXPLANATION: This message has some warning signs but is not strongly malicious (score: 0.302). The strongest indicator is 'account suspension threat'. Detected patterns include: account suspension threat (suspension). Proceed cautiously and verify the message.

MESSAGE: Re-authenticate your account to restore access.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Security check: Enter your ATM PIN to continue.
RISK: MEDIUM | SCORE: 0.5425
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.5425). It is suspicious because it tries to obtain sensitive information. The strongest indicator is 'pin request'. Detected patterns include: pin request (atm pin, enter your atm pin). Proceed cautiously and verify the message.

MESSAGE: You have received a payment request of ₹4,999. Approve to receive funds.
RISK: MEDIUM | SCORE: 0.663
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.663). It is suspicious because it involves money or payment actions. The strongest indicator is 'payment request'. Detected patterns include: payment request (payment, pay), reverse payment trap (received a pay, payment request of a 9. approve to receive). Proceed cautiously and verify the message.

MESSAGE: Pending UPI request. Accept now to avoid cancellation.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Transfer failed. Retry payment to this UPI ID immediately.
RISK: MEDIUM | SCORE: 0.6524
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.6524). It is suspicious because it involves money or payment actions. The strongest indicator is 'payment request'. Detected patterns include: time deadline pressure (immediately), failed transaction claim (transfer failed), payment request (payment, pay). Proceed cautiously and verify the message.

MESSAGE: Send ₹100 to verify your account for receiving large transfers.
RISK: MEDIUM | SCORE: 0.4533
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.4533). It is suspicious because it mimics system or security alerts, involves money or payment actions. The strongest indicator is 'payment request'. Detected patterns include: payment request (send), link with context risk (verify your account). Proceed cautiously and verify the message.

MESSAGE: Complete payment to activate your bank account.
RISK: LOW | SCORE: 0.3014
EXPLANATION: This message has some warning signs but is not strongly malicious (score: 0.3014). It is suspicious because it involves money or payment actions. The strongest indicator is 'payment request'. Detected patterns include: payment request (payment, pay). Proceed cautiously and verify the message.

MESSAGE: Your cashback of ₹2,000 is pending. Claim now.
RISK: SAFE | SCORE: 0.1359
EXPLANATION: This message appears safe with minimal risk (score: 0.1359). The strongest indicator is 'cashback lure'. Detected patterns include: cashback lure (cashback). Proceed cautiously and verify the message.

MESSAGE: Refund initiated. Provide bank details to receive funds.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: You are eligible for a loyalty bonus. Click to redeem.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Overcharged amount detected. Confirm details for refund.
RISK: SAFE | SCORE: 0.1661
EXPLANATION: This message appears safe with minimal risk (score: 0.1661). The strongest indicator is 'legal action threat'. Detected patterns include: legal action threat (fir). Proceed cautiously and verify the message.

MESSAGE: Congratulations! You qualify for a banking reward program.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Hi, this is your bank executive. Please verify your details for compliance.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: We noticed unusual login behavior. Can you confirm it was you?
RISK: MEDIUM | SCORE: 0.4314
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.4314). The strongest indicator is 'unusual activity claim'. Detected patterns include: unusual activity claim (unusual, unusual login), legal action threat (fir). Proceed cautiously and verify the message.

MESSAGE: Kindly update your profile to avoid inconvenience.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Your profile is incomplete. Please complete verification.
RISK: LOW | SCORE: 0.2014
EXPLANATION: This message has some warning signs but is not strongly malicious (score: 0.2014). It is suspicious because it involves money or payment actions. The strongest indicator is 'payment request'. Detected patterns include: payment request (verification). Proceed cautiously and verify the message.

MESSAGE: We need to confirm your identity for regulatory purposes.
RISK: SAFE | SCORE: 0.1661
EXPLANATION: This message appears safe with minimal risk (score: 0.1661). The strongest indicator is 'legal action threat'. Detected patterns include: legal action threat (fir). Proceed cautiously and verify the message.

MESSAGE: Security alert: Unauthorized access attempt detected.
RISK: LOW | SCORE: 0.2633
EXPLANATION: This message has some warning signs but is not strongly malicious (score: 0.2633). The strongest indicator is 'unusual activity claim'. Detected patterns include: unusual activity claim (unauthorized access, unauthorized). Proceed cautiously and verify the message.

MESSAGE: System generated notice: Update your credentials immediately.
RISK: MEDIUM | SCORE: 0.4153
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.4153). It is suspicious because it pretends to be from a trusted or official source. The strongest indicator is 'time deadline pressure'. Detected patterns include: time deadline pressure (immediately), government body impersonation (ed notice). Proceed cautiously and verify the message.

MESSAGE: Account validation required due to system upgrade.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Encryption update pending. Login to secure your account.
RISK: SAFE | SCORE: 0.1108
EXPLANATION: This message appears safe with minimal risk (score: 0.1108). It is suspicious because it mimics system or security alerts. The strongest indicator is 'link with context risk'. Detected patterns include: link with context risk (secure your account). Proceed cautiously and verify the message.

MESSAGE: Firewall alert: Suspicious transaction blocked. Verify now.
RISK: HIGH | SCORE: 1.0
EXPLANATION: This message is highly likely to be a phishing attempt (score: 1.0). The strongest indicator is 'account suspension threat'. Detected patterns include: account suspension threat (blocked), unusual activity claim (suspicious, suspicious transaction), access restriction threat (locked). Proceed cautiously and verify the message.

MESSAGE: Your account is at risk. Login and update KYC immediately.
RISK: MEDIUM | SCORE: 0.6922
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.6922). It is suspicious because it pretends to be from a trusted or official source. The strongest indicator is 'account suspension threat'. Detected patterns include: account suspension threat (your account is at risk), time deadline pressure (immediately), kyc expiry claim (update kyc). Proceed cautiously and verify the message.

MESSAGE: Unauthorized transaction detected. Share OTP to cancel.
RISK: HIGH | SCORE: 0.9822
EXPLANATION: This message is highly likely to be a phishing attempt (score: 0.9822). It is suspicious because it tries to obtain sensitive information, involves money or payment actions. The strongest indicator is 'otp request'. Detected patterns include: unusual activity claim (unauthorized, unauthorized transaction), otp request (share otp), unauthorized transaction claim (unauthorized transaction, unauthorized transaction detected). Proceed cautiously and verify the message.

MESSAGE: Bank alert: Send verification amount to avoid account freeze.
RISK: MEDIUM | SCORE: 0.5522
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.5522). It is suspicious because it pretends to be from a trusted or official source, involves money or payment actions. The strongest indicator is 'payment request'. Detected patterns include: document verification request (send verification), payment request (send, verification). Proceed cautiously and verify the message.

MESSAGE: Final warning: Provide PAN details or account will be suspended.
RISK: HIGH | SCORE: 1.0
EXPLANATION: This message is highly likely to be a phishing attempt (score: 1.0). It is suspicious because it tries to obtain sensitive information. The strongest indicator is 'account suspension threat'. Detected patterns include: account suspension threat (account will be suspended, account will be suspend, suspended), last warning claim (final warning), pan request (pan details, provide pan). Proceed cautiously and verify the message.

MESSAGE: Urgent: Accept UPI request to receive pending refund.
RISK: LOW | SCORE: 0.2014
EXPLANATION: This message has some warning signs but is not strongly malicious (score: 0.2014). The strongest indicator is 'time deadline pressure'. Detected patterns include: time deadline pressure (urgent). Proceed cautiously and verify the message.

MESSAGE: Large transaction detected. Confirm immediately.
RISK: MEDIUM | SCORE: 0.5142
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.5142). The strongest indicator is 'time deadline pressure'. Detected patterns include: time deadline pressure (immediately, confirm immediately), legal action threat (fir). Proceed cautiously and verify the message.

MESSAGE: Multiple login attempts detected. Secure your account now.
RISK: MEDIUM | SCORE: 0.4038
EXPLANATION: This message shows multiple suspicious characteristics (score: 0.4038). It is suspicious because it mimics system or security alerts. The strongest indicator is 'immediate action demand'. Detected patterns include: immediate action demand (secure your account now), link with context risk (secure your account now, secure your account). Proceed cautiously and verify the message.

MESSAGE: New device login detected. Verify your identity.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Transaction limit exceeded. Upgrade your account.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: High-value transfer pending approval.
RISK: SAFE | SCORE: 0.1507
EXPLANATION: This message appears safe with minimal risk (score: 0.1507). It is suspicious because it involves money or payment actions. The strongest indicator is 'pending approval request'. Detected patterns include: pending approval request (pending approval, transfer pending approval). Proceed cautiously and verify the message.

MESSAGE: Reminder: Please review your recent transaction activity.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Your monthly statement is ready. Login to view.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Account update required for uninterrupted services.
RISK: SAFE | SCORE: 0.1108
EXPLANATION: This message appears safe with minimal risk (score: 0.1108). It is suspicious because it mimics system or security alerts. The strongest indicator is 'link with context risk'. Detected patterns include: link with context risk (account update). Proceed cautiously and verify the message.

MESSAGE: Please confirm your registered details.
RISK: SAFE | SCORE: 0.1661
EXPLANATION: This message appears safe with minimal risk (score: 0.1661). The strongest indicator is 'legal action threat'. Detected patterns include: legal action threat (fir). Proceed cautiously and verify the message.

MESSAGE: Your banking profile needs attention.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Your salary has been credited successfully.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Your bank statement for this month is available.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Transaction of ₹500 completed successfully.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Your ATM withdrawal was successful.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).

MESSAGE: Thank you for banking with us.
RISK: SAFE | SCORE: 0.0
EXPLANATION: This message appears safe with minimal risk (score: 0.0).