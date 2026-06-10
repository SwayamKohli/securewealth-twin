2. Intent-Aware Risk Matrix

2.1 Risk Weighting Logic
In alignment with NIST SP 800-63B, we prioritize behavioral biometrics as they are the hardest for attackers to simulate.

[Vector]   [Weight]        [Description]
Behavioral - 50% - (Includes Round Number, Night Owl, and OTP speed signals.)
    Device - 30% - (Checks for unknown IP, MAC address, or root/jailbreak status.) 
    Amount - 20% - (Deviation from 90-day Spending Mean)

2.2 Calculation Formula

The Final Risk Score is calculated as:
Risk Score = (Behavior × 0.50) + (Device × 0.30) + (Amount × 0.20)

2.3 Threshold Actions
Based on the calculated Risk Score, the system will take the following automated actions:

[Risk Score]    [Classification]                  [System Action]
  0–35       -       Low            -       Approve: Transaction proceeds instantly.
 36–75       -      Medium          -       Challenge: Trigger mandatory FaceID/Biometric.
76–100       -       High           -       Block/Review: Hold funds; trigger manual verification.





SIGNALS:
We need a minimum of 5 signals

1. Environmental Signal (The "Where & When"):
-What it tracks: IP Geolocation, Time of Day (IST), and Network Type (Home Wi-Fi vs. Public VPN).
-Purpose for PSB: * Impossible Travel: If a user logs in from Ludhiana and then from Dubai 10 minutes later, it’s a high-risk flag.
      -The "Night Owl" Rule: PSB has a large base of senior citizens and rural users. Transactions between 11 PM and 6 AM are statistically higher risk for this group (as they are usually asleep while scammers operate).

-Risk Weight: 20%

2. Possession Signal (The "Device Binding"):
-What it tracks: Device ID, OS Version, and "Device Reputation."
-Purpose for PSB: * The RBI 2026 rules mandate Device Binding. This signal ensures the transaction is coming from the specific phone registered at the PSB branch.
      -If a login occurs on a new device, the engine forces an Additional Factor of Authentication (AFA), like a Face-Scan or a 24-hour "cooling period" for high-value transfers.

-Risk Weight: 25%

3. Behavioral Signal (The "Intent Detector"):
-What it tracks: Keystroke dynamics (how fast you type) and OTP entry speed.
-Purpose for PSB: * Social Engineering Defense: Scammers often coach victims over the phone ("Sir, please type the 6-digit number I sent you quickly").
      -The Threshold: If an OTP is entered in <2.5 seconds, it suggests the user is either a bot or is being pressured/coached. This is a "Distress Signal."

-Risk Weight: 30%

4. Structural Signal (The "Mule Hunter"):
-What it tracks: Transaction amount patterns (Round numbers vs. Odd numbers).
-Purpose for PSB: * Mule Account Detection: Illicit fund transfers (money laundering) often move in round blocks—₹5,000, ₹10,000, ₹50,000.
      -Genuine PSB customers usually have "noisy" amounts (e.g., ₹1,492 for a bill). A sudden spike in Round Number frequency is a classic indicator of a compromised "Mule" account.

-Risk Weight: 15%

5. Velocity Signal (The "Burst Controller"):
-What it tracks: Number of transactions over a specific time window (e.g., 1 hour).
-Purpose for PSB: * Drain-out Prevention: Fraudsters try to empty an account quickly before the user notices.
      -If the engine sees 3 small "test" payments followed by 1 large transfer within 5 minutes, it triggers an immediate Hard Block.

-Risk Weight: 10%

The Master Signal Matrix:

[Signal]            [Targeted Fraud Type]              [RBI 2026 Compliance]
Environmental   -   Account Takeover (ATO)         -   Contextual Geofencing
Possession      -   SIM Swapping                   -   Device Binding Mandate
Behavioral      -   Social Engineering (Phishing)  -   Human-in-the-loop Validation
Structural      -   Mule Accounts / AML            -   Transaction Hygiene
Velocity        -   Automated Bot Attacks          -   Velocity Ceiling Rules