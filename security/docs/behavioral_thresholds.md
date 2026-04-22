1. Behavioral Thresholds Analysis

1.1 Round Number Fraud Patterns
This module identifies deviations from organic spending patterns using Benford’s Law as a statistical baseline.

-Research Finding: In standard consumer accounts, only 10–15% of transactions are "round" (ending in .00 and divisible by 10). Fraudulent "pulls" often ignore the decimal noise of tax or shipping.

-Actual Threshold: * Baseline: <15% round-number frequency.
      -High-Risk Trigger: If >35% of the last 20 transactions are round numbers, or if a single round transaction is >3x the 90-day median.

-Citation: Nigrini, M. J. (2012). Benford's Law: Applications for Forensic Accounting, Auditing, and Fraud Detection.

1.2 "Night Owl" Anomaly Thresholds
This identifies transactions occurring during the "circadian low," where unauthorized access often peaks due to user inactivity.

-Research Finding: Over 90% of legitimate retail banking occurs during socially active hours (06:00 to 23:00).

-Actual Threshold: * Active Window: 06:00 AM – 11:00 PM (Local Time).
       -Night Owl Window: 11:01 PM – 05:59 AM.
       -Action: Apply a +25 risk point penalty for transactions initiated in this window.

-Citation: Federal Reserve Bank of Philadelphia (2022). CFI Discussion Paper: Consumer Payment Choice and Fraud Exposure.

1.3 OTP Distress Signal Validation
Analyzes the velocity of One-Time Password (OTP) entry to distinguish between a relaxed user and a coerced/automated entry.

-Research Finding: Human-Computer Interaction (HCI) shows a minimum "read-and-type" latency of ~330ms per digit. A 6-digit entry in <2.5s is physically improbable for manual input.

-Actual Threshold: * Distress Signal: <2.5 seconds from "Input Render" to "Submit."
       -Session Hijack Risk: >60 seconds (indicates potential phishing/relay).

-Citation: International Journal of Information Security (2021). "Detecting Coercion in Authentication Systems."









Updated Work:     
1. Updated Behavioral Thresholds Analysis

1.1 Round Number Fraud Patterns:
-India/Global Alignment: Round-figure transactions are globally recognized by FATF (Financial Action Task Force) as a red flag for layering. In India, the RBI 2026 framework suggests "Transaction Attributes" (like amount structure) be used for Risk-Based Authentication (RBA).

-Actual Threshold: * Baseline: <15% round-number frequency.

        -High-Risk Trigger: If >35% of the last 20 transactions are round numbers, or if a single round transaction is >3x the 90-day median (aligned with RBI 2026 Contextual Risk guidelines).

-Source: Nigrini, M. J. (2012) for the statistical basis; RBI Master Direction (Sept 2025/Apr 2026) for regulatory implementation in India.

1.2 "Night Owl" Anomaly Thresholds:
-India/Global Alignment: The 11:00 PM – 06:00 AM window is the global standard for "Circadian Low" fraud. For Punjab & Sind Bank, this is a critical "Zero-Trust" window because it aligns with the peak of unattended UPI fraud in India.

-Actual Threshold: * Night Owl Window: 11:01 PM – 05:59 AM (Local Time).

        -Action: Apply a +25 risk point penalty. This satisfies the RBI 2026 Requirement for "Contextual Data" (Time/Location) checks.

-Source: Federal Reserve Bank of Philadelphia (2022) and RBI 2025-26/219 Circular (Authentication Mechanisms for Digital Payments).

1.3 OTP Distress Signal Validation:
-India/Global Alignment: Both NIST (Global) and RBI (India) now prioritize "Dynamic Factors." The speed of entry is the primary way to distinguish a human from a Relay Attack (common in Indian social engineering scams).

-Actual Threshold: * Distress Signal: <2.5 seconds.

        -Session Hijack Risk: >60 seconds.

-Source: International Journal of Information Security (2021) and NIST SP 800-63B (AAL3 Digital Identity Guidelines).



Citation for the "Time Window":
"Thresholds for the 'Night Window' (23:00–06:00) are derived from the Federal Reserve CFI Discussion Paper (2022) and meet the 'Contextual Data' requirements of the RBI Master Direction on Digital Payment Security Controls (2025/26), Circular RBI/2025-26/219."