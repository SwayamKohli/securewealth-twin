# PS

## **Problem Statement**

**Title:** SecureWealth Twin – Intelligent Wealth Growth with Built-in Fraud Protection

**Context:** In the current digital banking landscape, Public Sector Banks (PSBs) face a critical dual mandate: empowering customers to grow their wealth through intelligent digital advisory while simultaneously safeguarding those assets from escalating cyber threats. As customers increasingly migrate to digital channels for investments, savings, and financial planning, the attack surface for fraud has expanded significantly.

**Core Challenges:**

1. **The Security-Growth Paradox:** Traditional security measures (e.g., hard blocks, complex authentications) often create friction that discourages users from utilizing wealth management tools. Conversely, frictionless experiences often expose users to social engineering, coerced transactions, and impulsive high-risk investments.  
2. **Fragmented Financial Visibility:** Customers hold assets across multiple institutions. Without a unified view (via Account Aggregators), banks cannot provide holistic wealth advice, leading to suboptimal financial decisions.  
3. **Sophisticated Fraud Vectors:** Modern fraud is not just about stolen credentials; it involves **behavioral manipulation** (e.g., a fraudster coaching a victim via phone to transfer funds rapidly). Traditional rule-based systems fail to detect this "coerced behavior."  
4. **Lack of Explainability:** AI-driven financial advice is often viewed as a "black box." Regulatory compliance requires that financial recommendations be transparent, explainable, and free from guaranteed return claims.  
   **Objective:** To design and develop **"SecureWealth Twin,"** a unified AI-powered system that acts as a virtual financial counterpart to the customer. The system must deliver personalized wealth intelligence (savings, investments, goals) while embedding a **mandatory, lightweight Cyber-Protection Layer** that evaluates behavioral risk signals before executing any critical wealth action. The solution must balance high-security standards with a seamless user experience, ensuring wealth is not only created but preserved.  
 


# Sol

## **Proposed Solution**

**CHANGED**

**Solution Name:** The Guardian-Twin Framework

**Executive Summary:** The Guardian-Twin Framework is a dual-engine architecture that separates **Wealth Intelligence** from **Risk Protection**, yet integrates them seamlessly at the point of action. Unlike traditional banking apps that treat security and wealth as separate modules, our solution treats security as a precondition for wealth execution.

**Architectural Components:**

1. **The Wealth Intelligence Engine (The "Twin"):**  
   * **Data Aggregation:** Utilizes mock Account Aggregator (AA) APIs to consolidate bank transactions, external assets (gold, property), and liabilities.  
   * **Predictive Analytics:** Uses Machine Learning to analyze spending habits and income stability to predict future cash flows.  
   * **Goal-Based Advisory:** Generates personalized investment paths (SIPs, FDs, Tax-saving) based on life goals (Education, Retirement, Home).  
   * **Explainable AI (XAI):** Every recommendation includes a "Confidence Score" and a plain-language rationale (e.g., *"Recommended FD due to high liquidity and rising interest rates"*).  
2. **The Wealth Protection Shield (The "Guardian"):**  
   * **Behavioral Biometrics:** Analyzes **Interaction Velocity** (speed of clicks, time on screen) to detect stress or coercion.  
   * **Contextual Risk Scoring:** Evaluates device trust, location consistency, transaction amount vs. historical average, and session urgency.  
   * **Dynamic Intervention:** Based on the risk score (Low/Medium/High), the system triggers proportionate actions:  
     * *Low:* Allow transaction.  
     * *Medium:* Display educational warning or "Cooling-off" timer.  
     * *High:* Temporarily block action and require secondary verification.

   **Unique Selling Propositions (USPs):**

* **Behavioral Integrity Detection:** Moves beyond static rules (e.g., "amount \> limit") to dynamic behavior analysis (e.g., "user is rushing through screens unusually fast"), detecting social engineering in real-time.  
* **Hyper-Localized Intelligence:** Correlates global market trends with local demographic data relevant to PSB customers (e.g., regional property trends, specific tax schemes).  
* **Frictionless Security:** Security checks run in the background. Interventions are designed as "helpful pauses" rather than "hard blocks," maintaining user trust.  
  **Technology Stack:**  
* **Frontend:** React.js / Flutter (Responsive Web & Mobile).  
* **Backend:** Spring Boot (Java) / Python FastAPI (Microservices).  
* **AI/ML:** Python (Scikit-learn for risk scoring, Pandas for data analysis).  
* **Deployment:** Docker Containers (Simulated Cloud-Native Environment).  
* **Security:** JWT Authentication, Encryption at Rest (Simulated), Consent Management Screens.

# Revised Sol

## **Proposed Solution (Revised for Security-First Focus)**

**CHANGED**  
**Solution Name:** SecureWealth Twin – The Guardian Framework  
**Executive Summary:** The SecureWealth Twin is a **Security-First Wealth Platform** designed for Punjab & Sind Bank. Unlike traditional banking apps that treat security as a backend utility, our solution elevates the **Wealth Protection Layer** to the forefront of the user experience. The system acts as a dual-engine framework: a **Wealth Intelligence Engine** that drives growth, and a **Guardian Protection Shield** that ensures safety. In alignment with the "Suraksha" mandate, the Guardian Shield operates as the primary gatekeeper, ensuring that no wealth action is executed without passing rigorous behavioral and contextual security checks.  
**Core Architectural Modules:**

1. **The Guardian Protection Shield (Primary Focus):**  
   * **Anti-Coercion Behavioral Biometrics:** Detects signs of social engineering or forced transactions by analyzing **Hesitation Patterns** (e.g., unusual delay before clicking "Confirm") and **Interaction Velocity** (e.g., rushed navigation).  
   * **Panic Mode (Silent Alarm):** If coercion is detected, the system can trigger a "Fake Technical Glitch" or delay the transaction silently, giving the victim a safe exit path without alerting the fraudster.  
   * **Fail-Secure Resilience:** Designed with a "Security-First" architecture. If the Wealth Intelligence engine experiences downtime, the Protection Shield remains fully operational to block risky transactions, ensuring zero compromise on safety.  
   * **Transparent Risk Reasoning:** Every security intervention (block/delay) is accompanied by a plain-language explanation (e.g., *"Transaction delayed due to new device login"*), ensuring compliance with Explainable AI standards.  
2. **The Wealth Intelligence Engine (Secondary Focus):**  
   * **Holistic Financial View:** Aggregates data via Account Aggregator APIs to compute net worth including external assets (gold, property).  
   * **Goal-Based Advisory:** Provides personalized investment paths (SIPs, FDs) based on life goals, with clear disclaimers that these are simulations, not guaranteed returns.  
   * **Predictive Cash Flow:** Uses ML to anticipate liquidity shortages and suggest corrective actions before they become risks.

**Key Innovations (The Winning Edge):**

| Innovation | Description | Business Value |
| :---- | :---- | :---- |
| **1\. Coercion Detection** | Analyzes mouse movements, click hesitation, and session urgency to detect if a user is being forced to transact. | Prevents fraud losses from social engineering where credentials are valid but intent is coerced. |
| **2\. Fail-Secure Architecture** | Ensures the Security Layer operates independently of the Wealth Layer. If AI advice fails, security checks remain active. | Guarantees business continuity and risk mitigation even during system partial outages. |
| **3\. Explainable Risk Logic** | Provides specific reasons for every security flag (e.g., "Amount exceeds 3x historical average"). | Builds user trust and meets regulatory compliance for transparent AI decision-making. |

**Technology Stack:**

* **Frontend:** React.js / Flutter (with embedded Behavioral Tracking Scripts).  
* **Backend:** Spring Boot (Microservices) with Circuit Breaker Pattern for Resilience.  
* **Security Engine:** Python FastAPI (for real-time risk scoring) \+ Rule Engine.  
* **AI/ML:** Scikit-learn (Anomaly Detection) \+ LLM (for Explainable Text Generation).  
* **Deployment:** Docker Containers (Simulated Cloud-Native Environment).

**Compliance & Ethics:**

* **Data Privacy:** All data is anonymized for model training; explicit consent screens are implemented for data access.  
* **Transparency:** No "Black Box" decisions; every block or recommendation is explainable to the user.  
* **Safety:** System includes disclaimers that all investment advice is for simulation purposes only.

### **Note for Team Execution:**

* **Vishwas & Aayat (Security):** Your work on the **Coercion Logic** and **Fail-Secure Architecture** is now the most critical part of the demo. Ensure the "Panic Mode" is visible in the presentation.  
* **Ayush & Archit (AI):** Focus the AI on generating the **Explainable Text** for security blocks, not just investment advice.  
* **Swayam & Mahak (Dev):** Ensure the UI reflects the "Security First" mindset (e.g., show security status prominently on the dashboard).

# Rev Sol-2

## **Proposed Solution ( Revised Sol-2: SURAKSHA Compliant)**

**Solution Name:** SecureWealth Twin – The SURAKSHA Framework  
**Tagline:** *Secure Unified Resilient Architecture for Knowledge-Driven Security in Holistic Applications*  
**Domain:** Cyber Security and Fraud (FinTech)  
**Organization:** Punjab & Sind Bank (PMO Department)  
**Hackathon:** PSBs Hackathon Series-2026 / PSB Suraksha Manthan

### **Executive Summary**

The **SecureWealth Twin** is a **Security-First, AI-Powered Digital Wealth Platform** engineered specifically for the **PSB Suraksha Manthan 2026** mandate. Built on the **SURAKSHA Framework** (Secure Unified Resilient Architecture for Knowledge-Driven Security in Holistic Applications), our solution embodies the core vision: *"Trust by Design."*  
Unlike conventional banking apps that treat security as a backend utility, SecureWealth Twin elevates **Cyber-Protection** to the primary user experience layer. The system operates on a dual-engine architecture:

1. **Wealth Intelligence Engine**: Drives personalized financial growth through AI-powered insights.  
2. **SURAKSHA Protection Shield**: Acts as a mandatory, real-time security gatekeeper that intercepts every critical action to detect, prevent, and explain cyber threats.

Our solution directly addresses the **dual responsibility** of modern banking: helping customers grow their wealth while simultaneously safeguarding it from social engineering, identity theft, OTP fraud, and malicious applications.

### **Core Problem Alignment**

| Problem Area (From Inaugural) | Our Solution's Response |
| :---- | :---- |
| **Social Engineering (Vishing/Smishing/Phishing)** | **NLP-Powered Phishing Detector** scans incoming messages/links; **Behavioral Biometrics** detect coercion during transactions. |
| **Identity Theft & Account Takeovers** | **Device Fingerprinting \+ SIM Binding** ensures only trusted devices/SIMs can access sensitive actions; **Behavioral Anomaly Detection** flags unusual login patterns. |
| **OTP Fraud & Coerced Transactions** | **Interaction Velocity Analysis** detects rushed/stressed behavior; **Panic Mode** triggers silent alarms or fake glitches to protect victims. |
| **Unauthorized Beneficiary/Fund Diversion** | **Real-Time Pattern Monitoring** compares new beneficiaries against historical behavior; **Cooling Periods** enforce mandatory verification delays. |
| **Malicious App Installation (Case Study Reference)** | **Device Health Monitoring** checks for rooting, jailbreaking, or screen-sharing activity; blocks high-risk actions if compromise is detected. |
| **Supply Chain / 3rd-Party Vulnerabilities** | **API Gateway with Circuit Breakers** isolates core security functions; all external integrations pass through a validated proxy layer. |

### **The SURAKSHA Framework: Technical Architecture**

![][image1]

### 

### 

### **Key Innovations (The Winning Edge)**

#### **1\. Multi-Layered Device Trust Framework**

| Component | Function | Implementation |
| :---- | :---- | :---- |
| **Device Fingerprinting** | Uniquely identifies registered devices via IMEI/UUID | Backend service stores hashed device IDs; new devices trigger step-up auth |
| **SIM Binding** | Links account to specific SIM to prevent cloning | Mock API validates SIM-IMEI pairing during login; mismatch flags high risk |
| **Device Health Monitor** | Detects rooting, jailbreaking, or screen-sharing | Lightweight client-side script reports device status to backend before actions |

#### **2\. Behavioral Biometrics for Coercion Detection**

| Signal | Detection Logic | Intervention |
| :---- | :---- | :---- |
| **Interaction Velocity** | Click speed \>3x user baseline \= rushed behavior | Trigger "Cooling Period" or "Are you sure?" confirmation |
| **Hesitation Pattern** | Unusual delay (\>5x baseline) before confirming high-value action | Activate **Silent Alarm**: Log event, notify backend, offer "Fake Glitch" exit |
| **App-Switching / Copy-Paste** | Frequent app switches or bulk paste during transaction | Flag as potential screen-sharing fraud; require biometric re-auth |

#### **3\. Intelligent Intervention Mechanisms**

| Mechanism | Trigger Condition | User Experience |
| :---- | :---- | :---- |
| **Cooling Period** | New beneficiary \+ high amount \+ new device | "For your security, this transfer will process in 30 mins. Cancel anytime." |
| **Contextual Alert** | Geolocation mismatch or unusual time | "We noticed you're logging in from a new location. Is this you?" |
| **Panic Mode (Fake Glitch)** | Coercion pattern detected | Screen shows "Technical Error – Please retry later" (silent alert to bank) |
| **Explainable Block** | Any security intervention | Plain-language tooltip: *"Blocked: First-time transfer to this recipient from new device"* |

#### **4\. Crypto-Agility & Resilient Architecture**

| Feature | Purpose | Implementation |
| :---- | :---- | :---- |
| **Crypto-Agility Module** | Future-proof encryption against quantum threats | Abstract cryptography layer; configurable to switch between AES-256 and post-quantum algorithms |
| **Circuit Breaker Pattern** | Ensure Security Shield stays active if Wealth Engine fails | Backend microservices isolated; Security layer has independent uptime SLA |
| **Fail-Secure Default** | Block transactions if security check cannot complete | "Unable to verify security – action paused" rather than allowing risky execution |

### **Technology Stack (Aligned with Guidelines)**

| Layer | Technology | Rationale |
| :---- | :---- | :---- |
| **Frontend** | React.js \+ Tailwind CSS | Component-based, responsive, supports multi-lingual interfaces |
| **Backend** | Node.js (Express) \+ Python (FastAPI for AI) | Lightweight, scalable, excellent for real-time event processing |
| **Database** | PostgreSQL (Relational) \+ MongoDB (Behavioral Logs) | PostgreSQL for structured financial data; MongoDB for flexible behavioral analytics |
| **Mock APIs** | Mockoon / JSON Server | Simulate Account Aggregator, CBS, and market data without real bank integration |
| **AI/ML** | Scikit-learn (Anomaly Detection) \+ Hugging Face Transformers (NLP) | Lightweight models for real-time inference; NLP for phishing detection |
| **Security** | JWT \+ bcrypt \+ Crypto-JS (Client-Side Encryption) | Industry-standard auth; simulated encryption for prototype compliance |
| **Deployment** | Docker \+ Docker Compose | Containerized microservices for easy scaling and judge demonstration |

### 

### 

### **Compliance & Ethical Safeguards**

| Requirement | Implementation |
| :---- | :---- |
| **Customer Data Privacy & Consent** | Explicit consent screen during onboarding; data anonymization for AI training; clear "What we collect & why" disclosure |
| **Secure Handling of Financial Info** | All sensitive fields encrypted at rest; mock APIs simulate secure transmission; no plaintext storage in prototype |
| **Transparent & Explainable AI** | Every recommendation/block includes a "Why?" tooltip; logic rules documented in pitch deck |
| **No Guaranteed Returns** | All investment suggestions labeled *"Simulation Only – Not Financial Advice"*; disclaimers on every advisory screen |
| **Basic Financial Regulations** | KYC simulation screen before "investment"; demo-mode toggle for judges to bypass real compliance |

### **User Experience: Onboarding & Accessibility**

| Feature | Description |
| :---- | :---- |
| **Interactive Tutorial** | First-time users see a skip-able slideshow explaining key features (Wealth Insights, Security Alerts, Panic Mode) |
| **Multi-Lingual Support** | UI designed with i18n framework; initial demo includes English \+ Hindi toggle (scalable to 10+ languages) |
| **Clean, Trust-Centric UI** | Security status prominently displayed (e.g., "🛡️ Protected"); risk explanations use plain language, not technical jargon |
| **Gamified Safety** | Users earn "Security Badges" for enabling 2FA, completing tutorials, or reporting suspicious activity |

### **Why This Solution Wins**

1. **Directly Addresses SURAKSHA Vision**: Every component maps to *Secure, Unified, Resilient, Architecture, Knowledge-Driven, Security, Holistic*.  
2. **Security as the Hero**: The Protection Shield is not an add-on—it is the mandatory gatekeeper for every wealth action.  
3. **Real-World Fraud Prevention**: Coercion detection, device health checks, and SIM binding solve the exact threats highlighted in the inaugural (e.g., fake e-challan scam).  
4. **Judge-Friendly Prototype**: Working demo with mock APIs, clear architecture diagrams, and a "Demo Mode" toggle to simulate fraud scenarios live.  
5. **Scalable & Compliant**: Modular microservices, crypto-agility, and privacy-by-design ensure the solution can evolve into a production-ready bank product.

### **Final Pitch Hook**

*"SecureWealth Twin doesn't just help customers grow their wealth—it ensures that wealth is never lost to fraud. By embedding the SURAKSHA Framework directly into the user journey, we turn every transaction into a secure, explainable, and resilient experience. This isn't just a banking app; it's a cybersecurity breakthrough for the digital age."*

# Final Solution

## **Enhanced Final Solution (v2.0 – Intent-Aware SURAKSHA Framework)**

**Solution Name:** SecureWealth Twin – The Intent-Aware SURAKSHA Framework  
**Tagline:** *Secure Unified Resilient Architecture for Knowledge-Driven Security in Holistic Applications*  
**Domain:** Cyber Security and Fraud (FinTech)  
**Organization:** Punjab & Sind Bank (PMO Department)  
**Hackathon:** PSBs Hackathon Series-2026 / PSB Suraksha Manthan  
**Date:** 15/04/2026

### **Executive Summary**

The **SecureWealth Twin v2.0** is a **Trust-by-Design, Intent-Aware Digital Wealth Platform** engineered explicitly for the **PSB Suraksha Manthan 2026** mandate. Moving beyond conventional "security gatekeeping," our solution embeds an **Intent & Context Engine** at its core to interpret user behavior, detect misaligned actions, and deliver adaptive protection—without compromising legitimate urgent needs.  
Built on the enhanced **SURAKSHA Framework**, the system addresses the judges’ critical insight: *"Prevent wealth fraud, not just cyber fraud."* It operates on a tri-engine architecture:

1. **Wealth Intelligence Engine**: Drives personalized financial growth through AI-powered insights.  
2. **Intent & Context Engine**: Analyzes behavioral signals (Round Numbers, Night Owl Activity, OTP Distress) to infer user intent and context.  
3. **Adaptive SURAKSHA Protection Shield**: Uses intent-aware intelligence to deliver non-disruptive, explainable interventions.

This solution directly fulfills the dual responsibility of modern banking: empowering customers to grow wealth while safeguarding it from sophisticated, human-centric fraud.

### **Core Problem Alignment (Enhanced)**

| Problem Area (From Training Feedback) | Our Enhanced Solution's Response |
| :---- | :---- |
| **"Prevent wealth fraud, not just cyber fraud"** | **Intent & Context Engine** analyzes *why* an action is being taken, not just *what* is being done. |
| **"Audit trails must be kept"** | **Immutable Audit Log** records every decision with full context (intent, anomaly, risk score, baseline). |
| **"Protection layer delaying liquidation"** | **Adaptive Interventions** offer Fast-Track Verification for legitimate urgent actions (e.g., biometric auth bypasses cooling period). |
| **Round Number Transfers** | Explicit detection of transactions ending in 000/500 against the user's non-round historical pattern. |
| **Night Owl Anomaly** | Flags transactions outside user’s historical "active hours" as high-risk context. |
| **OTP Distress Signal** | Measures OTP entry speed (\<2 seconds \= potential coercion). |
| **Supply Chain / Third-Party Risk** | **Zero Third-Party Trust**: All security logic (device health, biometrics) implemented with first-party code only. |
| **"Compliance ≠ Security"** | **Operational Resilience**: Security is built into the workflow, not bolted on post-development. |

### **The Enhanced SURAKSHA Framework: Technical Architecture**

┌─────────────────────────────────────────┐  
│           USER INTERFACE LAYER          │  
│  (React Web/Mobile \+ Interactive Tutorial)│  
└─────────────────┬───────────────────────┘  
                  │  
┌─────────────────▼─────────────────┐  
│      INTENT & CONTEXT ENGINE      │ ← NEW CORE MODULE  
│  • Round Number Detection         │  
│  • Time-of-Day Anomaly (Night Owl)│  
│  • OTP Distress Signal            │  
│  • Liquidity Context Analysis     │  
│  • Historical Baseline Comparison │  
└─────────────────┬─────────────────┘  
                  │  
┌─────────────────▼─────────────────┐  
│     ADAPTIVE SURAKSHA SHIELD      │  
│  (Uses Intent Context for smarter │  
│   decisions: Nudge vs. Block)     │  
│                                   │  
│  • Device Fingerprinting (IMEI)   │  
│  • SIM Binding Validation         │  
│  • Behavioral Biometrics          │  
│  • Real-Time Risk Scoring         │  
└─────────────────┬─────────────────┘  
                  │  
┌─────────────────▼─────────────────┐  
│    WEALTH INTELLIGENCE ENGINE     │  
│  • Account Aggregator Integration │  
│  • Goal-Based Investment Advisor  │  
│  • Market Trend Correlation       │  
│  • Explainable AI Recommendations │  
└─────────────────┬─────────────────┘  
                  │  
┌─────────────────▼─────────────────┐  
│        EXECUTION \+ AUDIT LAYER    │ ← UPGRADED  
│  • Immutable Write-Once Logs      │  
│  • Full Decision Explainability   │  
│  • Judge-Friendly Audit Dashboard │  
└───────────────────────────────────┘

### **Key Innovations (The Winning Edge)**

#### **1\. Intent & Context Engine (New)**

| Signal | Detection Logic | Business Impact |
| :---- | :---- | :---- |
| **Round Number Detection** | Flag amounts like ₹50,000 if user typically sends ₹47,892. | Catches fraudsters who use round numbers for easy liquidation. |
| **Night Owl Anomaly** | Compare transaction time vs. user’s historical active hours (e.g., 9 AM–8 PM). | Detects account takeovers occurring during off-hours. |
| **OTP Distress Signal** | Measure time from OTP screen display to entry completion. \<2 sec \= high stress. | Identifies coerced transactions where victim is rushed by fraudster. |
| **Liquidity Context** | If user has ₹5L liquidity, a ₹4L withdrawal is low-risk. If they have ₹50K, it’s high-risk. | Prevents false positives for legitimate urgent withdrawals. |

#### **2\. Adaptive Intervention Mechanisms (Upgraded)**

| Scenario | Intervention | User Experience |
| :---- | :---- | :---- |
| **High-Risk Transaction** | *"We noticed this is unusual. Want to verify with a quick call?"* \+ **One-Tap Call Button** | Empowers user with choice; doesn’t block. |
| **Coercion Detected** | *"Seems stressful. Pause this? We’ll hold it for 10 mins."* \+ **Pause Button** | Gives victim a safe exit without alerting fraudster. |
| **Legitimate Urgent Action** | **Fast-Track Verification**: Biometric auth bypasses cooling period. | Respects user’s real need to liquidate funds quickly. |
| **Explainable Block** | *"Paused: You usually don’t send round amounts at 2 AM"* | Builds trust through transparency. |

#### **3\. Audit-First Architecture (Upgraded)**

| Feature | Implementation | Compliance Benefit |
| :---- | :---- | :---- |
| **Immutable Audit Log** | PostgreSQL table with `INSERT ONLY` permissions; no UPDATE/DELETE. | Proves operational integrity to regulators. |
| **Full Decision Context** | Logs: `User Intent`, `Detected Anomaly`, `Risk Score`, `Historical Baseline`. | Meets "Explainable AI" and "Transparent Decisions" requirements. |
| **Judge Dashboard** | Hidden admin view showing real-time audit trail during demo. | Demonstrates transparency live to judges. |

#### **4\. Zero Third-Party Trust (Upgraded)**

| Principle | Implementation | Risk Mitigated |
| :---- | :---- | :---- |
| **First-Party Security Only** | Device health, fingerprinting, and biometrics implemented with custom code (no external SDKs). | Eliminates supply chain vulnerabilities. |
| **Short-Lived Tokens** | JWT tokens expire in 15 minutes; refresh requires re-auth. | Reduces window for token theft/exploitation. |
| **Mock Everything** | All integrations (CBS, AA) simulated with in-house Mockoon APIs. | Ensures complete control over data flow. |

### **Technology Stack (Aligned with Guidelines & Training Feedback)**

| Layer | Technology | Rationale |
| :---- | :---- | :---- |
| **Frontend** | React.js \+ Tailwind CSS | Component-based, responsive, supports multi-lingual interfaces |
| **Backend** | Node.js (Express) \+ Python (FastAPI for AI) | Lightweight, scalable, excellent for real-time event processing |
| **Database** | **PostgreSQL** (Immutable Audit Log \+ Financial Data) \+ **MongoDB** (Behavioral Metadata) | PostgreSQL for ACID-compliant audit trails; MongoDB for flexible behavioral analytics |
| **Mock APIs** | Mockoon / JSON Server | Simulate CBS, AA, and market data without third-party dependencies |
| **AI/ML** | Scikit-learn (**Isolation Forest**, **Z-Score**) \+ Hugging Face Transformers (NLP) | Industry-standard anomaly detection; lightweight for real-time inference |
| **Security** | Custom Device Fingerprinting \+ JWT (15-min expiry) \+ bcrypt | Zero third-party trust; short-lived tokens reduce attack surface |
| **Deployment** | Docker \+ Docker Compose | Containerized microservices for easy scaling and judge demonstration |

### **Compliance & Ethical Safeguards (Enhanced)**

| Requirement | Implementation |
| :---- | :---- |
| **Customer Data Privacy & Consent** | Explicit consent screen explaining *behavioral metadata collection* (click patterns, session times); data anonymized for AI training. |
| **Secure Handling of Financial Info** | All sensitive fields encrypted at rest; mock APIs simulate secure transmission; no plaintext storage. |
| **Transparent & Explainable AI** | Every intervention includes **intent-based explanation** (e.g., *"Paused due to round number at night"*). |
| **No Guaranteed Returns** | All investment suggestions labeled *"Simulation Only – Not Financial Advice"*; disclaimers on every screen. |
| **Immutable Audit Trail** | Write-once PostgreSQL table logs all decisions with full context for regulatory compliance. |

### **User Experience: Onboarding & Accessibility (Enhanced)**

| Feature | Description |
| :---- | :---- |
| **Interactive Tutorial** | First-time users see a skip-able slideshow explaining **Intent-Aware Security** (Round Numbers, Night Owl, Panic Mode). |
| **Multi-Lingual Support** | UI designed with i18n framework; initial demo includes English \+ Hindi toggle. |
| **Trust-Centric UI** | Security status prominently displayed (e.g., "Protected"); explanations use plain language. |
| **Adaptive Intervention UI** | **One-Tap Call**, **Pause Button**, and **Fast-Track Auth** for non-disruptive security. |
| **Judge Demo Mode** | Hidden toggle to simulate fraud scenarios and display real-time **Immutable Audit Dashboard**. |

### **Why This Solution**

1. **Directly Addresses Judge Feedback**: Every point from the training sessions is embedded in the core architecture.  
2. **Intent Over Infrastructure**: Focuses on *human behavior and intent*, which is the \#1 vulnerability in modern banking.  
3. **Solves the Liquidation Paradox**: Legitimate urgent actions are facilitated, not blocked—building real user trust.  
4. **Auditability as Proof**: Judges can *see* transparent, immutable decision trails during the live demo.  
5. **Zero Third-Party Risk**: Demonstrates deep understanding of systemic supply chain vulnerabilities.  
6. **Operational Resilience**: Security is woven into the user journey, not added as a compliance checkbox.

### **Final Pitch Hook**

*"SecureWealth Twin doesn’t just ask ‘Is this risky?’—it asks ‘What are you trying to do?’ By interpreting intent through behavioral context, we prevent wealth fraud without blocking legitimate needs. This isn’t just secure banking; it’s trust engineered into every transaction."*

# Work division

## **Work Breakdown Structure (WBS)**

**CHANGED**  
This WBS delineates the project lifecycle into two distinct phases: the **Preparation Phase** (March 2 – March 15\) and the **Hackathon Execution Phase** (Post-Inaugural). It ensures alignment between Development, Intelligence, and Security teams.

| Phase | ID | Task Category | Task Description | Deliverable | Owner(s) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **I. Prep** | 1.1 | **Requirement & Design** | Analyze hackathon guidelines, define API contracts, and design system architecture. | Architecture Diagram & API Spec | All |
| **I. Prep** | 1.2 | **UI/UX Prototyping** | Create high-fidelity wireframes for Dashboard, Investment Flow, and Security Alerts. | Figma Prototype & Asset Library | Swayam |
| **I. Prep** | 1.3 | **Data & Model Strategy** | Generate synthetic financial datasets and define parameters for Wealth Brain & Risk Models. | Mock Datasets & Model Schema | Ayush, Archit |
| **I. Prep** | 1.4 | **Security Framework** | Define risk scoring weights, threat scenarios, and compliance requirements (Privacy/Consent). | Security Policy Document | Vishwas, Aayat |
| **I. Prep** | 1.5 | **Environment Setup** | Initialize GitHub repositories, CI/CD pipelines, and local Docker environments. | Initialized Repo & Docker Compose | Mahak, Swayam |
| **II. Exec** | 2.1 | **Frontend Development** | Build responsive UI components, integrate APIs, and implement visualizations. | Functional Web/Mobile Interface | Swayam |
| **II. Exec** | 2.2 | **Backend Development** | Develop microservices, manage database connections, and handle API routing. | Functional Backend APIs | Mahak |
| **II. Exec** | 2.3 | **Wealth Intelligence** | Implement predictive models for spending analysis and investment recommendations. | Wealth Brain Engine | Ayush |
| **II. Exec** | 2.4 | **Generative AI** | Develop natural language explanations for advice and conversational AI features. | Gen AI Explanation Module | Archit |
| **II. Exec** | 2.5 | **Security Implementation** | Code the Risk Scoring Engine, Authentication Middleware, and Protection Layer. | Security Microservice | Vishwas, Aayat |
| **II. Exec** | 2.6 | **Integration & Testing** | Conduct end-to-end testing, simulate fraud scenarios, and fix integration bugs. | Test Report & Stable Build | All Teams |
| **II. Exec** | 2.7 | **Documentation & Pitch** | Compile compliance docs, create pitch deck, and record demo video. | Final Submission Package | All Teams |

# Revised WBS

## **SUBJECT TO CHANGE AGAIN**

## **Revised Work Breakdown Structure (WBS)**

This revised WBS prioritizes the **Security-First** mandate of the PSB Suraksha Manthan 2026\. It ensures that the **Protection Layer** (Coercion Detection, Resilience, Explainability) is developed alongside the core application, rather than as an afterthought.

| Phase | ID | Task Category | Task Description | Deliverable | Owner(s) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **I. Prep** | 1.1 | **Security Architecture** | Design the **Fail-Secure Architecture** where Security Layer operates independently of Wealth Layer. Define Circuit Breaker patterns. | Security Architecture Diagram | Vishwas, Mahak |
| **I. Prep** | 1.2 | **Coercion Logic Design** | Define behavioral parameters for **Coercion Detection** (Hesitation time, Rushed clicks, Panic patterns). | Behavioral Risk Matrix | Vishwas, Aayat |
| **I. Prep** | 1.3 | **UI/UX for Security** | Design UI for **Explainable Security** (Risk reason tooltips) and **Panic Mode** (Fake Glitch screens). | Figma Prototype (Security Flows) | Swayam |
| **I. Prep** | 1.4 | **Data Strategy** | Generate synthetic datasets including **Fraud Scenarios** (Coerced transactions, Unusual devices) for model training. | Fraud & Wealth Mock Datasets | Ayush, Archit |
| **I. Prep** | 1.5 | **Environment Setup** | Initialize GitHub repos, Docker containers, and CI/CD pipelines with security scanning enabled. | Initialized Repo & Docker Compose | Mahak, Swayam |
| **II. Exec** | 2.1 | **Backend Resilience** | Implement **Circuit Breakers** in Spring Boot/FastAPI to ensure Security Layer stays active if Wealth Layer fails. | Resilient Backend Microservices | Mahak |
| **II. Exec** | 2.2 | **Security Middleware** | Develop the **Interception Layer** that forces every transaction through the Risk Scoring Engine before execution. | Security Middleware API | Vishwas, Aayat |
| **II. Exec** | 2.3 | **Coercion Detection** | Code the **Behavioral Biometrics Module** to track hesitation patterns and trigger "Silent Alarms" or "Panic Mode." | Coercion Detection Engine | Aayat, Vishwas |
| **II. Exec** | 2.4 | **Frontend Integration** | Build UI components for **Risk Explanations** (Why blocked?) and implement the **Demo Mode Toggle** for judges. | Functional Secure UI | Swayam |
| **II. Exec** | 2.5 | **Wealth Brain** | Develop ML models for spending analysis and investment recommendations (Secondary to Security). | Wealth Recommendation API | Ayush |
| **II. Exec** | 2.6 | **Explainable Gen AI** | Implement LLM prompts to generate plain-language explanations for **Security Blocks** (not just investment advice). | Security Explanation Module | Archit |
| **II. Exec** | 2.7 | **Integration & Testing** | Conduct **Red Team Testing** (simulate fraud attacks) and verify Fail-Secure behavior during service outages. | Security Test Report | All Teams |
| **II. Exec** | 2.8 | **Documentation & Pitch** | Compile compliance docs, emphasize **Security Innovations** in pitch deck, and record demo video. | Final Submission Package | All Teams |

### **Key Changes in This Revised WBS:**

1. **Security Architecture (Task 1.1 & 2.1):** Added specific tasks for **Fail-Secure** design and **Circuit Breakers** to meet the "Resilient Solution" criteria.  
2. **Coercion Logic (Task 1.2 & 2.3):** Elevated **Coercion Detection** to a primary development task, ensuring the "Social Engineering" requirement is met technically.  
3. **Explainable Security (Task 2.4 & 2.6):** Shifted Gen AI focus to include **Security Explanations** (why a transaction was blocked), not just investment advice.  
4. **Red Team Testing (Task 2.7):** Added specific testing for fraud scenarios to validate the Protection Layer during the hackathon.

# Rev 2 WBS

## **Revised \-2 Work Breakdown Structure (WBS)**

This WBS is structured to align with the **PSB Suraksha Manthan 2026** timeline and technical mandates. It includes specific **Research Phases** to ensure validated parameters for AI and Security, and a **Governance Phase** for code management.

| Phase | ID | Task Category | Task Description | Deliverable | Owner(s) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **I. Governance & Setup** | 1.1 | **Repository Management** | Initialize GitHub Organization, create main/develop branches, set branch protection rules, and invite team members. | GitHub Repo & Access Control | Swayam |
| **I. Governance & Setup** | 1.2 | **Environment Standardization** | Define `.env` templates, Docker Compose structure, and linting rules (ESLint/Prettier) for consistent coding standards. | Dev Environment Guide | Swayam |
| **II. Research & Design** | 2.1 | **Security Parameter Research** | Research industry-standard thresholds for **Behavioral Biometrics** (e.g., click velocity baselines) and **Device Health** indicators. | Validated Risk Threshold Document | Vishwas, Aayat |
| **II. Research & Design** | 2.2 | **AI Model Research** | Research anomaly detection algorithms for financial fraud and NLP models for phishing detection; define data features. | Model Feature Specification | Ayush, Archit |
| **II. Research & Design** | 2.3 | **Architecture & UI Design** | Finalize SURAKSHA architecture diagram, API contracts, and Figma prototypes (including Onboarding/Tutorial flows). | Architecture Diagram & Figma Link | All Leads |
| **III. Core Development** | 3.1 | **Backend Infrastructure** | Set up Node.js/Express server, PostgreSQL/MongoDB schemas, and Mockoon APIs for Account Aggregator/CBS simulation. | Functional Backend API | Mahak |
| **III. Core Development** | 3.2 | **Security Middleware** | Implement **Device Fingerprinting**, **SIM Binding Mock**, and **Interception Layer** that forces risk checks before transactions. | Security Microservice | Aayat, Vishwas |
| **III. Core Development** | 3.3 | **Frontend Implementation** | Build React UI components, integrate **Interactive Tutorial**, and implement **Demo Mode** toggle for judges. | Functional Frontend App | Swayam |
| **III. Core Development** | 3.4 | **AI & Intelligence Engine** | Develop Wealth Brain models (Spending Analysis) and Gen AI module for **Explainable Security Text** and Phishing Detection. | AI/ML Model Endpoints | Ayush, Archit |
| **III. Core Development** | 3.5 | **Resilience & Crypto** | Implement **Circuit Breakers** for fail-secure architecture and abstract **Crypto-Agility** module for encryption. | Resilient Service Layer | Mahak, Vishwas |
| **IV. Integration & Testing** | 4.1 | **Code Integration** | Merge feature branches into `develop`, resolve conflicts, and ensure API contracts are met. | Stable `develop` Branch | Swayam |
| **IV. Integration & Testing** | 4.2 | **Security Stress Testing** | Simulate fraud scenarios (Coercion, Device Spoofing) to validate Risk Scores and Intervention Mechanisms. | Security Test Report | Vishwas, Aayat |
| **IV. Integration & Testing** | 4.3 | **UI/UX Validation** | Verify Multi-lingual support, Tutorial flow, and Explainable Security tooltips are user-friendly. | UX Validation Report | Swayam |
| **V. Finalization** | 5.1 | **Documentation & Pitch** | Compile technical docs, compliance matrices, and create the final pitch deck emphasizing SURAKSHA alignment. | Final Submission Package | All |
| **V. Finalization** | 5.2 | **Demo Rehearsal** | Practice the live demo using the "Demo Mode" toggle to showcase fraud detection seamlessly. | Recorded Demo Video | All |

# Final WBS

## **Final Work Breakdown Structure (WBS) – Intent-Aware SURAKSHA Framework**

**DATE:** 15/04/26

This WBS integrates all insights from the **PSB Suraksha Manthan 2026 guidelines**, **training session feedback**, and the **Banking Vulnerabilities** document. It prioritizes **Intent & Context Analysis**, **Immutable Auditing**, and **Zero Third-Party Trust** as core pillars.

| Phase | ID | Task Category | Task Description | Deliverable | Owner(s) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **I.Governance & Setup** | 1.1 | **Repository Management** | Initialize GitHub repo, set up `main`/`develop` branches, enforce PR rules, and invite team members. | GitHub Repo with Branch Protection | Swayam |
| **I.Governance & Setup** | 1.2 | **Environment Standardization** | Define `.env` templates, Docker Compose structure, and linting rules for consistent coding standards. | Dev Environment Guide | Swayam, Mahak |
| **II. Research & Design** | 2.1 | **Intent Signal Research** | Research thresholds for **Round Numbers**, **Night Owl Activity**, **OTP Distress**, and **Liquidity Context** using real fraud datasets. | Validated Behavioral Threshold Document | Vishwas, Ayush |
| **II. Research & Design** | 2.2 | **AI Model Research** | Select anomaly detection algorithms (**Isolation Forest**, **Z-Score**) and define NLP features for phishing detection. | Model Feature Specification | Ayush, Archit |
| **II. Research & Design** | 2.3 | **Architecture & UI Design** | Finalize tri-engine architecture diagram, API contracts, and Figma prototypes (including Adaptive Intervention flows). | Architecture Diagram & Figma Link | All Leads |
| **III. Core Development** | 3.1 | **Backend Infrastructure** | Set up Node.js/Express server, **PostgreSQL (Immutable Audit Log)**, MongoDB schemas, and Mockoon APIs for CBS/AA simulation. | Functional Backend API | Mahak |
| **III. Core Development** | 3.2 | **Intent & Context Engine** | Implement logic for **Round Number Detection**, **Time-of-Day Anomaly**, **OTP Distress Signal**, and **Liquidity Context Analysis**. | Intent Engine Microservice | Aayat, Vishwas |
| **III. Core Development** | 3.3 | **Adaptive Security Shield** | Build **Device Fingerprinting**, **SIM Binding**, and **Interception Layer** that uses intent context for adaptive decisions (Nudge vs. Block). | Adaptive Security Microservice | Aayat, Vishwas |
| **III. Core Development** | 3.4 | **Frontend Implementation** | Build React UI with **Interactive Tutorial**, **Adaptive Intervention Components** (Call Button, Pause Button), and **Judge Audit Dashboard**. | Functional Frontend App | Swayam |
| **III. Core Development** | 3.5 | **Wealth Intelligence Engine** | Develop ML models for spending analysis and investment recommendations; suppress advice if security risk is high. | Wealth Brain API | Ayush |
| **III. Core Development** | 3.6 | **Explainable Gen AI** | Implement LLM prompts to generate **intent-based explanations** (e.g., *"Paused: Round number at night"*) and phishing detection. | Gen AI Explanation Module | Archit |
| **III. Core Development** | 3.7 | **Resilience & Zero Trust** | Implement **Circuit Breakers**, **Short-Lived JWT Tokens (15-min expiry)**, and **First-Party Security Logic** (no external SDKs). | Resilient Service Layer | Mahak, Vishwas |
| **IV. Integration & Testing** | 4.1 | **Code Integration** | Merge feature branches into `develop`, resolve conflicts, and validate API contracts between Intent Engine and Security Shield. | Stable `develop` Branch | All |
| **IV. Integration & Testing** | 4.2 | **Security Stress Testing** | Simulate fraud scenarios (**Round Number**, **Night Owl**, **Coercion**) to validate adaptive interventions and audit trails. | Security Test Report | Vishwas, Aayat |
| **IV. Integration & Testing** | 4.3 | **UI/UX Validation** | Verify **Adaptive Intervention UI**, multi-lingual support, and **Judge Audit Dashboard** are user-friendly and judge-ready. | UX Validation Report | Swayam |
| **V. Finalization** | 5.1 | **Documentation & Pitch** | Compile technical docs, compliance matrices, and create pitch deck emphasizing **Intent-Aware SURAKSHA** alignment. | Final Submission Package | All |
| **V. Finalization** | 5.2 | **Demo Rehearsal** | Practice live demo using **Demo Mode** toggle to showcase fraud detection and **Immutable Audit Trail** seamlessly. | Recorded Demo Video | All |

### **Key Enhancements in This Final WBS:**

1. **New Core Module**: Added **Intent & Context Engine** (Task 3.2) as a dedicated development task.  
2. **Audit-First**: Upgraded backend task to explicitly include **Immutable Audit Log** in PostgreSQL (Task 3.1).  
3. **Adaptive Security**: Renamed Security Middleware to **Adaptive Security Shield** (Task 3.3) to reflect intent-aware decisions.  
4. **Zero Third-Party Trust**: Added **First-Party Security Logic** and **Short-Lived Tokens** to Resilience task (Task 3.7).  
5. **Judge-Centric Testing**: Added **Judge Audit Dashboard** validation to UI/UX testing (Task 4.3).  
6. **Research Alignment**: Focused research tasks on **specific behavioral signals** from training feedback (Task 2.1).

# Task breakdown

## **Detailed Task Allocation (By Team Member)**

**CHANGED**  
This section assigns specific responsibilities to ensure accountability across the Development, Intelligence, and Security domains.

### **Team 1: Development (Full Stack)**

*Focus: System Integration, User Interface, and Backend Infrastructure*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Swayam** | **Frontend Engineer** | • **UI Implementation:** Develop responsive screens using React/Flutter (Dashboard, Goals, Investment Forms). • **Visualization:** Implement charts for net worth, spending trends, and risk scores (using Recharts/D3.js). • **Integration:** Connect frontend components with Backend APIs and handle state management. • **Demo Mode:** Create a toggle switch to simulate "Fraudulent Behavior" for judges during the demo. |
| **Mahak** | **Backend Engineer** | • **API Development:** Build RESTful APIs using Spring Boot/FastAPI for user data, transactions, and actions. • **Database Management:** Design SQL/NoSQL schema and manage data persistence (User profiles, Transaction logs). • **Microservices:** Orchestrate communication between Wealth, Security, and AI services. • **Deployment:** Manage Docker containers and ensure cloud-native readiness for the prototype. |

### **Team 2: Intelligence (AI/ML)**

*Focus: Financial Logic, Predictive Modeling, and Explainability*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Ayush/Archit** | **Wealth Brain Engineer** | • **Predictive Modeling:** Develop ML models to analyze spending habits and predict future cash flows. • **Recommendation Logic:** Create algorithms for goal-based investment suggestions (SIP, FD, Mutual Funds). • **Financial Health:** Calculate "Financial Fitness Scores" based on savings ratio and debt levels. • **Data Analysis:** Process mock transaction data to generate meaningful insights for the dashboard. |
| **Ayush/Archit** | **Gen AI Engineer** | • **Explainable AI (XAI):** Generate plain-language explanations for every investment recommendation (e.g., *"Why this fund?"*). • **Conversational Interface:** Build a chatbot component that answers user queries about their wealth status. • **Prompt Engineering:** Design prompts to ensure AI outputs comply with "No Guaranteed Returns" regulations. • **Content Generation:** Create dynamic text for alerts, tips, and educational nudges. |

### **Team 3: Security (Cyber & Logic)**

*Focus: Risk Assessment, Fraud Detection, and Compliance*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Vishwas/Aayat** | **Security Architect** | • **Risk Scoring Model:** Define the logic and weights for the Wealth Protection Risk Score (Device, Velocity, Amount). • **Threat Simulation:** Design scenarios for social engineering and coerced transactions to test the system. • **Compliance:** Ensure the system adheres to data privacy guidelines (Consent screens, Data Anonymization). • **Logic Design:** Map out the decision tree for Allow/Warn/Block actions based on risk levels. |
| **Vishwas/Aayat** | **Security Engineer** | • **Middleware Implementation:** Code the interception layer that checks risk scores before transaction execution. • **Authentication:** Implement secure login mechanisms (JWT, Session Management) and device trust flags. • **Protection Actions:** Develop the logic for "Cooling-off Periods" and transaction delays. • **Encryption:** Ensure simulated encryption standards for data at rest and in transit within the prototype. |

# Revised Task breakdown

## **SUBJECT TO CHANGE AGAIN**

## **Revised Detailed Task Allocation (By Team Member)**

This allocation reflects the **Security-First** pivot required for the PSB Suraksha Manthan 2026\. Each team member's responsibilities are adjusted to prioritize the **Protection Layer**, **Resilience**, and **Explainable Security** while maintaining core wealth functionality.

### **Team 1: Development (Full Stack)**

*Focus: Resilient Architecture, Security UI, and System Integration*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Swayam** | **Frontend Engineer** | • **Security UI Implementation:** Build modals for **Explainable Security** (e.g., popups explaining *why* a transaction was delayed). • **Panic Mode Interface:** Design and implement the **"Fake Glitch"** screen triggered during coercion detection to help users exit safely. • **Behavioral Tracking:** Integrate JavaScript listeners to capture **Hesitation Time** and **Click Velocity** for the security engine. • **Demo Toggle:** Create a hidden admin switch to simulate "Fraudulent Behavior" or "System Failure" for the judges during the presentation. |
| **Mahak** | **Backend Engineer** | • **Resilient Architecture:** Implement **Circuit Breaker Patterns** (e.g., Resilience4j) to ensure the Security Layer remains active even if the Wealth Engine fails. • **API Gateway:** Develop the routing logic that forces **all** wealth actions through the Security Middleware before processing. • **Database Security:** Ensure all sensitive logs (risk scores, device IDs) are encrypted at rest in the database. • **Service Orchestration:** Manage Docker containers to simulate microservice independence (Security vs. Wealth services). |

###     

### **Team 2: Intelligence (AI/ML)**

*Focus: Behavioral Data, Explainable Security, and Wealth Logic*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Ayush** | **Wealth Brain Engineer** | • **Fraud Data Generation:** Create synthetic datasets that mimic **Coerced Transactions** (e.g., rapid high-value transfers after long inactivity) for model training. • **Risk Pattern Analysis:** Develop ML models to identify anomalies in spending behavior that indicate account takeover or misuse. • **Wealth Recommendations:** Build the secondary logic for investment suggestions (SIP, FD), ensuring they are suppressed if Security Risk is High. • **Financial Health Scoring:** Calculate user risk profiles based on transaction history to feed into the Security Engine. |
| **Archit** | **Gen AI Engineer** | • **Explainable Security Text:** Prompt engineer the LLM to generate **plain-language reasons for security blocks** (e.g., *"We paused this transfer because it's a new device"*). • **Compliance Guardrails:** Ensure all AI outputs include mandatory disclaimers (e.g., *"Not Financial Advice"*, *"Simulation Only"*). • **Conversational Support:** Build a chatbot feature that answers user queries about **why their account is secured** (e.g., "Why was my transaction delayed?"). • **Dynamic Nudges:** Generate real-time safety tips based on current risk levels (e.g., *"You are on a public WiFi, consider delaying this transaction"*). |

### 

### **Team 3: Security (Cyber & Logic)**

*Focus: Coercion Detection, Risk Scoring, and Protection Logic*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Vishwas** | **Security Architect** | • **Coercion Logic Design:** Define the specific thresholds for **Hesitation Patterns** and **Interaction Velocity** that trigger a "Silent Alarm." • **Risk Scoring Model:** Determine the weights for the **Wealth Protection Risk Score** (e.g., New Device \= \+30 pts, Rushed Click \= \+20 pts). • **Fail-Secure Policy:** Document the logic for system behavior during partial outages (Security \> Availability). • **Compliance Mapping:** Ensure all security flows meet the hackathon's privacy and consent requirements. |
| **Aayat** | **Security Engineer** | • **Middleware Development:** Code the **Interception Layer** that calculates risk scores in real-time before allowing API requests to proceed. • **Panic Mode Logic:** Implement the backend trigger that initiates the "Fake Glitch" or "Cooling-Off Period" when coercion is detected. • **Device Trust Engine:** Build the logic that flags **New Devices** or **Unusual IPs** and enforces step-up authentication. • **Audit Logging:** Ensure every security decision (Allow/Block/Delay) is logged with a timestamp and reason for the judges' review. |

### **Critical Collaboration Points**

| Collaboration | Participants | Objective |
| :---- | :---- | :---- |
| **Security & Frontend** | Vishwas, Aayat, Swayam | Ensure the **Risk Explanation Modals** display the exact reason codes defined by the Security team. |
| **AI & Security** | Ayush, Archit, Vishwas | Align **Fraud Data Patterns** with the **Risk Scoring Weights** to ensure the AI detects what the Security rules define. |
| **Backend & Security** | Mahak, Aayat | Ensure the **Circuit Breaker** does not accidentally bypass the **Security Middleware** during high load. |
| **Gen AI & Frontend** | Archit, Swayam | Ensure the **Explanation Text** fits within the UI design without breaking the layout. |

# Revised 2.0

## **Revised Detailed Task Allocation (By Team Member)**

This allocation ensures every team member has clear, research-backed responsibilities.

### **Team 1: Development (Full Stack & Governance)**

*Focus: System Integrity, User Experience, and Code Management*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Swayam** | **Frontend Lead & GitHub Admin** | • **GitHub Governance:** Initialize Repo, set up `main`, `develop`, and `feature/` branches. Enforce Pull Request (PR) rules (no direct commits to main). • **Onboarding Flow:** Build the **Interactive Tutorial/Slideshow** (Skip/Revisit functionality) as per inaugural guidelines. • **Security UI:** Implement **Explainable Security Tooltips** (displaying *why* a transaction was blocked) and **Panic Mode** (Fake Glitch) screens. • **Demo Mode:** Create a hidden admin toggle to simulate "High Risk" scenarios for judges during the live demo. • **Multi-lingual Support:** Integrate i18n framework for English/Hindi switching. |
| **Mahak** | **Backend Lead** | • **API Gateway:** Build Node.js/Express server with middleware that routes all requests through the Security Layer. • **Mock Strategy:** Configure **Mockoon/JSON Server** to simulate Bank CBS, Account Aggregator, and Market Data APIs. • **Resilience:** Implement **Circuit Breaker Pattern** (e.g., `opossum` library) to ensure Security Layer stays active if Wealth Engine fails. • **Database:** Set up **PostgreSQL** for user data and **MongoDB** for unstructured behavioral logs. • **Crypto-Abstraction:** Create an encryption module interface that allows swapping algorithms (simulating Crypto-Agility). |

### 

### 

### **Team 2: Security (Cyber & Logic)**

*Focus: Threat Prevention, Validated Risk Parameters, and Protection*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Vishwas** | **Security Architect** | • **Parameter Research:** **Research and define validated thresholds** for risk scoring (e.g., *"Click velocity \> 300ms is normal, \<100ms is rushed"*). No random values. • **Risk Matrix:** Design the **Wealth Protection Risk Score** weights (Device Trust \= 40%, Behavior \= 40%, Amount \= 20%). • **Crypto-Agility:** Design the logic for switching encryption standards (e.g., AES-256 to Post-Quantum) without code changes. • **Compliance:** Ensure all security flows meet **Data Privacy & Consent** requirements (Consent screens, Audit Logs). |
| **Aayat** | **Security Engineer** | • **Device Trust Engine:** Implement **Device Fingerprinting** (mock IMEI/UUID) and **SIM Binding** validation logic (mock SIM-ID check). • **Device Health Check:** Code client-side scripts to detect **Root/Jailbreak** or **Screen Sharing** activity flags. • **Interception Middleware:** Build the backend logic that **blocks/delays** transactions based on Vishwas's Risk Matrix. • **Audit Logging:** Ensure every security decision (Allow/Block/Delay) is logged with a timestamp, reason, and risk score for the judges. |

### **Team 3: Intelligence (AI/ML)**

*Focus: Behavioral Analysis, Fraud Detection, and Explainability*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Ayush** | **Wealth Brain Engineer** | • **Fraud Data Research:** **Research standard fraud patterns** (e.g., "Small test transaction followed by large transfer") to generate realistic synthetic datasets. • **Anomaly Detection:** Implement ML models (Isolation Forest or Z-Score) to detect **Spending Anomalies** based on researched baselines. • **Wealth Logic:** Build the secondary logic for investment suggestions (SIP, FD), ensuring they are suppressed if Security Risk is High. • **Financial Health:** Calculate user risk profiles based on transaction history to feed into the Security Engine. |
| **Archit** | **Gen AI Engineer** | • **Phishing Detection (NLP):** Implement a lightweight NLP model to scan text inputs (mock messages) for **Phishing Keywords** (e.g., "Urgent", "Click Here", "E-Challan"). • **Explainable Security Text:** Prompt engineer the LLM to generate **plain-language reasons for security blocks** (e.g., *"We paused this transfer because it's a new device"*). • **Compliance Guardrails:** Ensure all AI outputs include mandatory disclaimers (e.g., *"Not Financial Advice"*, *"Simulation Only"*). • **Dynamic Nudges:** Generate real-time safety tips based on current risk levels (e.g., *"You are on a public WiFi, consider delaying this transaction"*). |

### **Critical Collaboration & Research Validation**

| Collaboration | Participants | Objective |
| :---- | :---- | :---- |
| **Security Parameters** | Vishwas, Aayat, Ayush | **Validate Risk Thresholds:** Ensure AI anomaly detection aligns with Security Risk Scores (e.g., AI flags "Unusual Amount" → Security assigns \+30 Risk Points). |
| **GitHub Workflow** | Swayam, All | **Enforce Branching:** All members must commit to `feature/their-name` branches. Swayam reviews PRs before merging to `develop`. |
| **Mock Data Consistency** | Mahak, Ayush, Archit | **Data Alignment:** Ensure Mock APIs (Mahak) provide the exact data fields required by AI Models (Ayush/Archit) for processing. |
| **Explainability** | Archit, Swayam, Vishwas | **UI Text Fit:** Ensure Gen AI explanations (Archit) fit within the Security UI modals (Swayam) and accurately reflect Risk Logic (Vishwas). |

# Final Tsk breakdown

## **Final Detailed Task Allocation (By Team Member)**

**DATE:** 15/04/2026  
**SecureWealth Twin v2.0 – Intent-Aware SURAKSHA Framework**  
This allocation embeds all insights from the **Banking Vulnerabilities PDF**, **training feedback**, and **PSB Suraksha Manthan guidelines**. Each task is designed to address systemic risks—not just technical features.

### **Team 1: Development (Full Stack & Governance)**

*Focus: System Integrity, Adaptive UX, and Zero Third-Party Trust*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Swayam** | **Frontend Lead & GitHub Admin** | • **GitHub Governance:** Maintain `main`/`develop` branch protection; enforce PR reviews for all merges. • **Adaptive Intervention UI:** Build **One-Tap Call Button**, **Pause Transaction Button**, and **Fast-Track Auth** flows for non-disruptive security. • **Judge Audit Dashboard:** Create a hidden admin view showing real-time **Immutable Audit Trail** during demo. • **Interactive Tutorial:** Implement skip-able onboarding explaining **Intent-Aware Security** (Round Numbers, Night Owl, OTP Distress). • **Zero Third-Party UI:** Ensure no external SDKs are used for device health or biometrics (all logic simulated client-side). |
| **Mahak** | **Backend Lead** | • **Immutable Audit Log:** Design PostgreSQL schema with **write-once constraints** (no UPDATE/DELETE) for all security decisions. • **API Gateway:** Build Express server with middleware that routes all requests through **Intent Engine → Security Shield**. • **Zero Trust Backend:** Implement **Short-Lived JWT Tokens (15-min expiry)** and **Role-Based Access Control** for all APIs. • **Mock Strategy:** Configure **Mockoon** to simulate CBS/AA APIs with **no third-party dependencies**. • **Resilience:** Add **Circuit Breakers** to ensure Security Shield stays active if Wealth Engine fails. |

### 

### **Team 2: Security (Cyber & Logic)**

*Focus: Intent Interpretation, Behavioral Anomaly Detection, and Systemic Risk Mitigation*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Vishwas** | **Security Architect** | • **Intent Signal Research:** Define validated thresholds for: \- **Round Number Detection** (e.g., amounts ending in `000`/`500`) \- **Night Owl Anomaly** (transactions outside user’s historical active hours) \- **OTP Distress Signal** (\<2 sec entry \= coercion) \- **Liquidity Context** (risk score adjusted by available funds). • **Risk Matrix:** Design weights for **Intent-Aware Risk Score** (Behavior \= 50%, Device \= 30%, Amount \= 20%). • **Zero Trust Design:** Ensure all security logic (device fingerprinting, SIM binding) uses **first-party code only**—no external libraries. • **Compliance Mapping:** Align audit logs with **"Explainable AI"** and **"Trust by Design"** requirements. |
| **Aayat** | **Security Engineer** | • **Intent & Context Engine:** Code the core module that analyzes: \- Round number patterns vs. historical data \- Time-of-day anomalies \- OTP entry speed \- Liquidity-adjusted risk. • **Adaptive Security Shield:** Implement interception logic that triggers **Nudge** (Call Button) vs. **Block** based on intent context. • **Device Trust Engine:** Simulate **IMEI/UUID fingerprinting** and **SIM-ID binding** with mock validation. • **Immutable Logging:** Ensure every decision logs: `User Intent`, `Detected Anomaly`, `Risk Score`, `Historical Baseline`. |

### 

### **Team 3: Intelligence (AI/ML)**

*Focus: Behavioral Fraud Patterns, Explainable AI, and Responsible Data Use*

| Team Member | Role | Specific Responsibilities |
| :---- | :---- | :---- |
| **Ayush** | **Wealth Brain Engineer** | • **Fraud Pattern Research:** Generate synthetic datasets mimicking: \- **Round number transfers** after small test transactions \- **Night-time liquidation attempts** \- **Coerced high-value actions**. • **Anomaly Detection:** Implement **Isolation Forest** and **Z-Score** models to flag deviations from user’s behavioral baseline. • **Wealth Logic:** Build investment suggestions that **auto-suppress** if Security Risk \> Medium. • **Data Safety:** Ensure all training data is **anonymized**; no PII in model inputs. |
| **Archit** | **Gen AI Engineer** | • **Intent-Based Explanations:** Prompt-engineer LLM to generate plain-language reasons like: *"Paused: You usually don’t send ₹50,000 at 2 AM" "Verified: Fast-track auth confirmed your identity"*. • **Phishing Detection:** Implement NLP model to scan mock messages for **social engineering keywords** ("Urgent", "E-Challan", "Click Here"). • **Responsible AI Guardrails:** Enforce disclaimers (*"Simulation Only"*) and prevent **prompt injection/data leakage**. • **Dynamic Nudges:** Generate real-time tips like *"Avoid round numbers—they’re easier for fraudsters to liquidate"*. |

### **Critical Collaboration Points**

| Collaboration | Participants | Objective |
| :---- | :---- | :---- |
| **Intent Signal Validation** | Vishwas, Ayush, Aayat | Ensure **Round Number/Night Owl thresholds** from research align with AI anomaly detection and Security Shield logic. |
| **Audit Trail Integration** | Mahak, Aayat, Swayam | Sync **Immutable Log schema** (PostgreSQL) with Security decisions and Judge Dashboard UI. |
| **Zero Third-Party Verification** | All | Confirm **no external SDKs** are used for device health, biometrics, or security logic. |
| **Adaptive UX Flow** | Swayam, Vishwas, Archit | Align **Intervention UI** (Call/Pause buttons) with **Intent Explanations** and **Risk Logic**. |
| **Mock Data Consistency** | Mahak, Ayush, Archit | Ensure **Mock APIs** provide fields needed for **Intent Engine** (transaction time, amount, OTP timestamp). |

### **Immediate Action Plan** 

1. **Vishwas & Ayush:** Finalize **Behavioral Threshold Document** using real fraud pattern research.  
2. **Swayam:** Deliver **Figma prototypes** for **Adaptive Intervention UI** (Call Button, Pause Button, Audit Dashboard).  
3. **Mahak:** Set up **PostgreSQL Immutable Audit Log** schema with write-once constraints.  
4. **Aayat:** Begin coding the **Intent & Context Engine** core logic (Round Number \+ Night Owl detection).  
5. **Archit:** Draft **Prompt Templates** for intent-based explanations and phishing detection.

### **Success Metrics per PSB Guidelines**

| PSB Requirement | Our Implementation |
| :---- | :---- |
| **"Prevent wealth fraud, not cyber fraud"** | **Intent & Context Engine** analyzes behavioral intent (Round Numbers, Night Owl, OTP Distress). |
| **"Audit trails must be kept"** | **Immutable PostgreSQL Log** with full decision context (intent, anomaly, baseline). |
| **"No third-party risk"** | **Zero external SDKs**; all security logic implemented with first-party code. |
| **"Explainable decisions"** | **Intent-based explanations** (e.g., *"Paused: Round number at night"*). |
| **"Working prototype"** | **Judge Audit Dashboard** \+ **Demo Mode** to showcase live fraud detection. |

# MoM

**Important Minutes of Meetings**

# Inaugaral

**PSB INAUGURAL IMP MINUTES**  
**(Swayam & Mahak)**  
**Core Objectives & Strategy**

* **Mission**: Design intelligent, secure, and resilient solutions to protect digital banking ecosystems at scale.  
  **The "SURAKSHA" Vision**: The acronym stands for **S**ecure **U**nified **R**esilient **A**rchitecture for **K**nowledge-Driven **S**ecurity in **H**olistic **A**pplications.  
* **Trust by Design**: Security must be the foundation ("security first") for every customer interaction.  
* **Target Audience**: Solutions should aim to protect every citizen, focusing on saving their hard-earned money from cybercrime.  
* **Dual Responsibility**: Banks must help customers grow wealth while simultaneously protecting it from fraud and risky actions.

**Key Problem Areas (What to Solve)**

* **Common Threats**: Social engineering (Vishing, Smishing, Phishing), identity theft, account takeovers, and OTP fraud.  
* **Specific Fraud Risks**: Unauthorized beneficiary additions, fund diversions, fraudulent investment schemes, and malicious app installations.  
* **Recent Case Study**: A victim lost over 5.5 lakh from credit cards after a fake traffic e-challan WhatsApp message led to a malicious app installation.  
* **Supply Chain**: Vulnerabilities in 3rd party integrations.  
* **Previous Winner (RupeeBee)**: An awareness application that focused on education. **Note**: You are advised *not* to do another basic awareness app; move toward active prevention.

**Suggested Technical "Suraksha" Features**

* **Real-Time Detection**: Systems must track transaction patterns to detect early fraud.  
* **Device-SIM Validation**:  
  * **Device Fingerprinting**: Identifying registered devices through IMEI or UUID.  
  * **SIM Binding**: Linking accounts to a specific SIM to prevent cloning.  
  * **Device Health**: Background monitoring for rooting, jailbreaking, or screen-sharing activity.

* **Behavioral Biometrics**:  
  * Analyzing "Interaction Velocity" (click speed, screen time) to detect coercion or stress.  
  * Monitoring app-switching or unusual copy-paste behavior.

* **Intervention Mechanisms**:  
  * **Cooling Period**: Introducing delays for high-risk transactions to allow for verification.  
  * **Contextual Alerts**: Triggering warnings based on geolocation mismatches or unusual behavior.  
* **Crypto-Agility**: Designing architectures that can switch between classical and post-quantum cryptography.

**Implementation & Architecture Guidelines**

* **Platforms**: Mobile app, website, web plugin, or a standalone AI engine.  
* **Simulated Data (The "Mock" Strategy)**:  
  * Real bank APIs will **not** be provided; you must create dummy APIs using tools like Postman, JSON Server, or Mockoon.  
  * Create dummy datasets for customer profiles, transaction history, ITR data, and market symbols.  
* **Tech Stack**:  
  * **Frontend**: React, Flutter, Angular, or Tailwind CSS.  
  * **Backend**: Java (Spring Boot), Node.js (Express), or Python (FastAPI).  
  * **Database**: MySQL, PostgreSQL, or MongoDB.  
* **Scalability**: Ensure the architecture handles high transaction volumes and supports multi-lingual interfaces for national reach.  
* **AI Applications**: Use AI for spending analysis, phishing detection (NLP), and fraud pattern identification.

**Judging Preferences**

* **Working Prototype**: A functional demo is preferred over a pure concept.  
* **Clarity**: Focus on a clean UI and simple, explainable architecture.  
* **Onboarding**: Include an  "demo slideshow/“tutorial or walkthrough buttons so users can skip or revisit the tutorial

# Training Session

**Aayat**  
Approach:  
We’re focus is on preventing wealth fraud instead of cyber fraud  
\- intent,behavior,context, identity  
\- Audit karo: trails must be kept in the system   
\- Question of protection layer (protection layer delaying someone who was liquidating money)  
\- Isolation forest, zscore analysis: anomily detection  
\- Behavior biometric: delay patters  
\- 2nd approach:- Protection eng between api gateway and action.  
\- Decisions ate transparent and auditable  
\- ⁠harware approach? Can be compromised.  
\- ⁠system should collect some metadata from the users for user behavior to detect and anomaly.  
\- Metadata:  
\- Creating device trust and session intelligence(fingerprint- how u can use that for users to enter the data)  
\- Cannot reply on cookies  
\- Session event capture   
\- Model should detect if user is taking out round figures(sus) instead of nornal transactions  
\- Otp :was it enetered in a speedy way as if user was in distress  
\- Supply chain can be compromised   
\- Not relying mych on third party  
\- Token having shorter expiration (system security)  
\- Role based access for api  
\- Encryption in rest and transit mode  
\- Login attempts  
\- Brute force attacks: screen can be overwhelmed and be bypassed, need a sucured protection  
Patterns to decetct anomalies  
\- too fast transaction (velocity of transaction 3x,5x from the normal legitimate transaction )  
\- Round number problem( fraudster tend to transfer in round number as its easier to liquidate)- historical data of users  
\- First time signal- different patter than usual \=sus-\> hold transactions   
\- Stress signal: business hours, early evening security layer, sus beyound usual time frames.  \-\> night owl anomaly

# Dir\_structure

securewealth-twin/  
│  
├── frontend/                          \# Swayam \- React Frontend  
│   ├── public/  
│   │   ├── favicon.ico  
│   │   └── robots.txt  
│   ├── src/  
│   │   ├── components/  
│   │   │   ├── common/               \# Reusable: Button, Card, Modal, Alert  
│   │   │   ├── layout/               \# Header, Sidebar, Footer  
│   │   │   ├── security/             \# SecurityAlert, RiskBadge, PanicMode  
│   │   │   ├── wealth/               \# NetWorthCard, GoalCard, PortfolioChart  
│   │   │   └── onboarding/           \# TutorialSlide, ConsentModal  
│   │   ├── pages/  
│   │   │   ├── auth/                 \# Login, Register  
│   │   │   ├── onboarding/           \# Tutorial, Consent, GettingStarted  
│   │   │   ├── dashboard/            \# MainDashboard, Overview  
│   │   │   ├── wealth/               \# Goals, Investments, SpendingAnalysis  
│   │   │   ├── security/             \# SecuritySettings, DeviceTrust, Alerts  
│   │   │   └── settings/             \# Profile, Language, DemoMode  
│   │   ├── services/                 \# API calls (axios instances)  
│   │   ├── utils/                    \# Helper functions, formatters  
│   │   ├── assets/                   \# Images, icons, logos  
│   │   ├── i18n/  
│   │   │   ├── languages/            \# en.json, hi.json  
│   │   │   └── i18n.js               \# i18n configuration  
│   │   ├── hooks/                    \# Custom React hooks  
│   │   ├── context/                  \# React Context providers  
│   │   ├── App.jsx  
│   │   ├── main.jsx  
│   │   └── index.css  
│   ├── package.json  
│   ├── vite.config.js  
│   └── tailwind.config.js  
│  
├── backend/                           \# Mahak \- Node.js Backend  
│   ├── src/  
│   │   ├── controllers/              \# Route handlers  
│   │   ├── routes/                   \# API route definitions  
│   │   ├── middleware/               \# Auth, Security Interception  
│   │   ├── services/                 \# Business logic  
│   │   ├── models/                   \# Database models  
│   │   ├── config/                   \# Database, env configs  
│   │   └── utils/                    \# Helper functions  
│   ├── tests/                        \# Unit & Integration tests  
│   ├── mock-apis/                    \# Mock CBS, AA APIs  
│   ├── package.json  
│   └── server.js  
│  
├── security/                          \# Vishwas & Aayat \- Security Modules  
│   ├── device-trust/                 \# Device fingerprinting, SIM binding  
│   ├── behavioral-biometrics/        \# Interaction velocity, hesitation detection  
│   ├── risk-scoring/                 \# Risk calculation engine  
│   ├── crypto-agility/               \# Encryption abstraction layer  
│   ├── utils/                        \# Security helpers  
│   └── tests/                        \# Security test scenarios  
│  
├── ai-ml/                             \# Ayush & Archit \- AI/ML Modules  
│   ├── wealth-brain/                 \# Spending analysis, investment logic  
│   ├── gen-ai/                       \# Explainable text generation  
│   ├── anomaly-detection/            \# Fraud pattern detection  
│   ├── phishing-detection/           \# NLP for phishing detection  
│   ├── data/  
│   │   ├── raw/                      \# Raw mock datasets  
│   │   └── processed/                \# Processed training data  
│   ├── models/                       \# Trained ML models  
│   └── notebooks/                    \# Jupyter notebooks for research  
│  
├── config/                            \# Shared Configuration  
│   ├── database.js                   \# DB connection config  
│   └── constants.js                  \# App constants  
│  
├── docs/                              \# Documentation  
│   └── API\_SPEC.md                   \# API documentation  
│  
├── scripts/                           \# Utility Scripts  
│   ├── setup.sh                      \# Setup script  
│   └── deploy.sh                     \# Deployment script  
│  
├── docker-compose.yml                 \# Docker orchestration  
├── .env.example                       \# Environment variables template  
├── .gitignore  
├── README.md  
└── LICENSE

# CyberSec Zone

# **CyberSec Zone – Task List (Vishwas & Aayat)**

**Branches:**

* **Vishwas:** `feature/vishwas-security`  
* **Aayat:** `feature/aayat-security`

**Folder:** `securewealth-twin/security/`  
**Deadline for Completion:** April 19, 2026  
**Key Showcase Dates:** April 17, 18, 19

## **PHASE 1: RESEARCH & VALIDATION (April 15–17)**

### **Vishwas – Security Architect**

**Files to Create:**

* `security/docs/behavioral_thresholds.md`  
* `security/docs/risk_matrix_design.md`  
* `security/docs/compliance_mapping.md` 

**Tasks:**

- [x] ~~**Research Round Number Fraud Patterns**~~  
      - [x] ~~Analyze real fraud datasets to define threshold: *"What % of user’s transactions are round numbers vs. non-round?"*~~  
      - [x] ~~**Output:** Document baseline (e.g., *"If \>80% of user’s history is non-round, flag round amounts as high-risk"*)~~  
- [x] ~~**Define Night Owl Anomaly Thresholds**~~  
      - [x] ~~Research typical banking hours vs. fraud hours~~  
      - [x] ~~**Output:** Define "active hours" window per user (e.g., *"Flag transactions outside 7 AM–10 PM as Night Owl Anomaly"*)~~  
- [x] ~~**Validate OTP Distress Signal**~~  
      - [x] ~~Research coercion scenarios: *"How fast do coerced users enter OTPs?"*~~  
      - [x] ~~**Output:** Set threshold (e.g., *"\<2 seconds from OTP screen display to entry \= distress signal"*)~~  
- [x] ~~**Design Intent-Aware Risk Matrix**~~  
      - [x] ~~Assign weights: Behavior (50%), Device (30%), Amount (20%)~~  
      - [x] ~~**Output:** Risk score calculation formula with thresholds:~~  
            - [x] ~~Low: 0–30~~  
            - [x] ~~Medium: 31–70~~  
            - [x] ~~High: 71–100~~  
- [ ] **Document Compliance Mapping**    
      - [ ] Create compliance\_mapping.md showing how each threshold maps to RBI guidelines    
      - [ ] **Output:** Cross-reference with RBI Master Direction (Sept 2025/Apr 2026\)   
- [x] ~~**Prepare April 17 Showcase**~~  
      - [x] ~~Present: Threshold values, validation sources, risk matrix design~~  
      - [x] ~~Bring: Doubts about data availability or signal reliability~~

### **Aayat – Security Engineer**

**Files to Create:**

* `security/utils/device_fingerprint.js`  
* `security/utils/sim_binding.js`  
* `security/utils/audit_logger.js`

**Tasks:**

- [ ] **Research Device Fingerprinting Methods**  
      - [x] ~~Study IMEI/UUID collection without third-party SDKs~~  
      - [ ] **Output:** Mock implementation plan using browser/device APIs  
- [ ] **Design SIM Binding Validation Logic**  
      - [x] ~~Plan mock SIM-ID pairing with device fingerprint~~  
      - [x] ~~**Output:** Flowchart for SIM-device trust validation~~  
- [ ] **Study Immutable Logging Requirements**  
      - [x] ~~Review PostgreSQL write-once constraints~~  
      - [ ] **Output:** Schema draft for audit log fields  
- [x] ~~**Prepare April 17 Showcase**~~  
      - [x] ~~Present: Basic structure of security modules, validation approach for device/SIM trust~~  
      - [x] ~~Bring: Questions about backend integration points~~

**ParallelGroup Work: Both work independently on research. No dependencies.**

## 

## **PHASE 2: CORE IMPLEMENTATION (April 17–18)**

### **Vishwas – Security Architect**

**Files to Create:**

* `security/risk-scoring/risk_calculator.js`  
* `security/crypto-agility/encryption_interface.js`  
* `security/decision-engine/central_decision.js` 

**Tasks:**

- [x] ~~**Implement Risk Scoring Engine**~~  
      - [x] ~~Code logic that accepts signals (Round Number, Night Owl, OTP Distress) and outputs risk score~~  
      - [x] ~~Integrate Vishwas’s risk matrix weights~~  
- [x] ~~**Design Crypto-Agility Interface**~~  
      - [x] ~~Create abstract encryption layer that can switch between AES-256 and post-quantum algorithms~~  
      - [x] ~~**Note:** Simulation only—no real crypto needed~~  
- [ ] **Build Central Decision Engine**  
- [ ] Implement unified logic for:  
      - [ ] Allow (Low risk)  
      - [ ] Warn (Medium risk)  
      - [ ] Block (High risk)  
- [ ] Add **Fast-Track Override Logic** for legitimate urgent actions  
- [ ] **Output: `central_decision.js` with explicit risk score to action mapping**  
- [ ] **Document Zero Third-Party Trust Principles**  
      - [ ] Update `security/README.md` to confirm no external SDKs used

### **Aayat – Security Engineer**

**Files to Create:**

* `security/device-trust/fingerprint_service.js`  
* `security/device-trust/sim_validator.js`  
* `security/behavioral-biometrics/intent_engine.js`  
* `security/behavioral-biometrics/session_tracker.js` 

**Tasks:**

- [ ] **Build Device Fingerprint Service**  
      - [ ] Mock IMEI/UUID generation based on session data  
      - [ ] Store hashed device IDs in memory (simulation)  
- [ ] **Implement SIM Binding Validator**  
      - [ ] Mock SIM-ID validation against device fingerprint  
      - [ ] Flag mismatches as high-risk  
- [ ] **Code Intent & Context Engine Core**  
      - [ ] Implement logic for:  
            - [ ] Round Number Detection  
            - [ ] Night Owl Anomaly  
            - [ ] OTP Distress Signal  
            - [ ] Liquidity Context Analysis  
- [ ] **Build Session Tracker**  
      - [ ] Capture metadata: Click timestamps, app switches, copy-paste events  
      - [ ] **Output:** `session_tracker.js` that feeds data to Intent Engine  
- [ ] **Implement Audit Logger**  
- [ ] Create function that logs to immutable format:  
      {  
      "timestamp": "2026-04-18T14:30:00Z",  
        "user\_action": "transfer\_funds",  
        "detected\_anomaly": "round\_number\_night\_owl",  
        "risk\_score": 85,  
        "historical\_baseline": "non\_round\_7am\_10pm"}

**ParallelGroup Work:**

* **Vishwas focuses on risk scoring & decision engine**   
* **Aayat focuses on device trust & intent engine**   
* **Collaboration Point: Align on signal names and data formats for risk scoring input** 

## **PHASE 3: INTEGRATION PREP (April 18–19)**

### **Vishwas – Security Architect**

**Files to Create:**

* `security/middleware/security_interceptor.js`  
* `security/tests/risk_scoring.test.js`  
* `security/docs/api_contract.md` 

### **Tasks:**

- [ ] ### **Design Security Interceptor Middleware**

      - [ ] ### Define API contract: Input (user action \+ context), Output (Allow/Warn/Block \+ reason)

      - [ ] ### Ensure output includes intent-based explanation

- [ ] ### **Write Unit Tests for Risk Scoring**

      - [ ] ### Test cases: Round number at night, OTP distress, legitimate urgent withdrawal

- [ ] ### **Create API Contract Document**

      - [ ] ### Finalize `api_contract.md` with:

            - [ ] ### Request/response formats

            - [ ] ### Error codes

            - [ ] ### Rate limiting rules

            - [ ] ### Authentication requirements

### **Aayat – Security Engineer**

**Files to Create:**

* `security/utils/audit_logger.js`  
* `security/tests/security_test_suite.js`   
* `security/docker/Dockerfile.security` 

**Tasks:**

- [ ] **Implement Tamper-Evident Audit Logger**  
      - [ ] Add hash chaining to prevent log tampering  
- [ ] **Output:** `audit_logger.js` that generates tamper-evident logs  
- [ ] **Build Central Fraud Simulation Suite**  
      - [ ] Create `security_test_suite.js` with:  
            - [ ] Round number fraud scenarios  
            - [ ] Night owl attack scenarios  
            - [ ] OTP coercion scenarios  
            - [ ] Legitimate urgent withdrawal scenarios  
- [ ] **Configure Docker Setup**  
      - [ ] Create `Dockerfile.security` for containerized security services  
- [ ] **Output:** Configured Docker setup for demo environment

**ParallelGroup Work:**

* **Both prepare for backend integration**  
* **Collaboration Point: Ensure audit logger receives same context data used by risk calculator** 

## **APRIL 19 SHOWCASE REQUIREMENTS**

### **Vishwas Shows:**

* Validated threshold document (`behavioral_thresholds.md`)  
* Working risk scoring engine with test cases  
* Central Decision Engine with fast-track override  
* Risk matrix design with weight justification  
* API contract documentation

### **Aayat Shows:**

* Intent & Context Engine processing real signals  
* Device fingerprint \+ SIM binding mock flow  
* Audit logger generating tamper-evident logs  
* Central fraud simulation suite

### **Joint Demo:**

1. **Simulated Transaction Flow:**  
   * User attempts ₹50,000 transfer at 2 AM  
   * System detects: Round Number \+ Night Owl  
   * Risk Score \= 85 (High)  
   * Output: "Paused: You usually don’t send round amounts at 2 AM"  
   * **Demo Script:** "This demonstrates our intent-aware security that prevents fraud without blocking legitimate needs."  
2. **Resilience Demonstration:**  
   * Simulate AI service failure  
   * Show fallback to rule-based security  
   * **Demo Script:** "Our system maintains security even when AI services fail."  
3. **Audit Verification:**  
   * Show judge the immutable audit log  
   * Demonstrate tamper-evident properties  
   * **Demo Script:** "This log is tamper-evident—any modification would be immediately detectable."

## 

## **CROSS-ZONE COLLABORATIONS**

| Date | Collaboration | With Whom | Deliverable |
| ----- | ----- | ----- | ----- |
| Apr 17 | Validate behavioral thresholds | Ayush (AI-ML) | Shared fraud pattern dataset |
| Apr 18 | Align signal data formats | Mahak (FSD) | API contract for security middleware |
| Apr 19 | Test audit log integration | Mahak (FSD) | PostgreSQL schema confirmation |
| Apr 19 | Validate decision engine | Archit (AI-ML) | Phishing detection integration |

## **📁 FINAL FILE STRUCTURE EXPECTED BY APRIL 19**

security/

├── device-trust/

│   ├── fingerprint\_service.js

│   └── sim\_validator.js

├── behavioral-biometrics/

│   ├── intent\_engine.js

│   ├── session\_tracker.js

│   └── session\_tracker.test.js

├── risk-scoring/

│   ├── risk\_calculator.js

│   └── risk\_scoring.test.js

├── decision-engine/

│   └── central\_decision.js

├── crypto-agility/

│   └── encryption\_interface.js

├── utils/

│   ├── device\_fingerprint.js

│   ├── sim\_binding.js

│   └── audit\_logger.js

├── middleware/

│   └── security\_interceptor.js

├── tests/

│   ├── security\_test\_suite.js

│   └── security\_test\_scenarios.js

├── docker/

│   └── Dockerfile.security

└── docs/

    ├── behavioral\_thresholds.md

    ├── risk\_matrix\_design.md

    └── compliance\_mapping.md

    └── api\_contract.md

By April 19, the Security Zone delivers a **self-contained, tested module** that:

* Implements intent-aware security with tamper-evident audit logging  
* Provides clear decision logic (Allow/Warn/Block) based on risk score  
* Integrates seamlessly with AI/ML and FSD zones  
* Meets all RBI compliance requirements

This directly addresses the Banking Vulnerabilities PDF's core message:

*"Trust is the Real Product."*

# Tab 21

Flowchart for sim device trust validation:  
![][image2]

# AI-ML Zone

# **AI-ML Zone – Task List (Ayush & Archit)**

**Branches:**

* **Ayush:** `feature/ayush-ai`  
* **Archit:** `feature/archit-genai`

**Folder:** `securewealth-twin/ai-ml/`  
**Deadline for Completion:** April 19, 2026  
**Key Showcase Dates:** April 17, 18, 19

## **PHASE 1: RESEARCH & DATA PREP (April 16–17)**

### **Ayush – Wealth Brain Engineer**

**Files to Create:**

* `ai-ml/data/raw/fraud_patterns.csv`  
* `ai-ml/notebooks/fraud_research.ipynb`  
* `ai-ml/docs/anomaly_methodology.md`  
* `ai-ml/docs/unified_signal_schema.md` 

**Tasks:**

- [x] ~~**Research Real Fraud Patterns from Banking Vulnerabilities PDF**~~  
      - [x] ~~Extract key insights:~~  
            - [x] ~~*"Round numbers for easy liquidation"*~~  
            - [x] ~~*"Small test transaction → large transfer"*~~  
            - [x] ~~*"Night-time activity \= higher risk"*~~  
      - [x] ~~**Output:** Document behavioral baselines per user type~~  
- [x] ~~**Generate Synthetic Fraud Dataset**~~  
      - [x] ~~Create `fraud_patterns.csv` with columns:~~  
            ~~Csv~~  
            ~~*User\_id,timestamp,amount,is\_round\_number,recipient\_type,otp\_entry\_time\_sec,liquidity\_ratio*~~  
            ~~*'user\_id', 'timestamp', 'amount', 'is\_round\_number', 'recipient\_type', 'otp\_entry\_time\_sec', 'is\_new\_device', 'liquidity\_ratio', 'is\_fraud', 'fraud\_scenario'*~~  
      - [x] ~~Include scenarios:~~  
            - [x] ~~Legitimate urgent withdrawal (high liquidity, round number, daytime)~~  
            - [x] ~~Fraudulent round transfer (low liquidity, round number, 2 AM)~~  
- [x] ~~**Select Anomaly Detection Algorithm**~~  
      - [x] ~~Compare **Isolation Forest** vs **Z-Score** for financial data~~  
      - [x] ~~**Output:** Justification in `anomaly_methodology.md`~~  
- [x] **Define Unified Signal Schema**
- [x] Create unified\_signal\_schema.md with standardized naming:  
      - [x] round\_number (not round\_amount)  
      - [x] night\_owl (not late\_night\_activity)  
      - [x] otp\_distress (not fast\_otp)  
- [x] **Output:** Cross-reference with Vishwas/Aayat's security signals  
- [x] **Prepare April 17 Showcase**  
      - [x] Present: Dataset sample, methodology choice, fraud pattern validation  
      - [x] Bring: Doubts about signal reliability or data gaps

### **Archit – Gen AI Engineer**

**Files to Create:**

* `ai-ml/data/raw/phishing_samples.txt`  
* `ai-ml/notebooks/phishing_nlp.ipynb`  
* `ai-ml/docs/explainability_prompts.md`  
* `ai-ml/docs/explanation_coverage.md`

**Tasks:**

- [ ] **Compile Phishing Message Samples**  
      - [ ] Gather examples from Banking Vulnerabilities PDF:  
            - [ ] *"Urgent e-challan payment required"*  
            - [ ] *"Click here to verify your account"*  
            - [ ] *"Your card is blocked – act now\!"*  
      - [ ] **Output:** `phishing_samples.txt` with 50+ mock messages  
- [ ] **Design NLP Model for Phishing Detection**  
      - [ ] Plan lightweight keyword \+ pattern matching (no heavy LLM needed)  
      - [ ] **Output:** Feature list (e.g., urgency words, URL presence, amount mentions)  
- [ ] **Draft Intent-Based Explanation Prompts**  
      - [ ] Create templates like:  
            - [ ] *"Paused: You usually don’t send {amount} at {time}"*  
            - [ ] *"Verified: Fast-track auth confirmed your identity"*  
      - [ ] **Output:** `explainability_prompts.md` with 10+ templates  
- [ ] **Define Explanation Coverage Requirements**  
      - [ ] Create `explanation_coverage.md` ensuring explanations for:  
            - [ ] Blocked decisions (High risk)  
            - [ ] Warned decisions (Medium risk)  
            - [ ] **Allowed decisions (Low risk)** – *"Transaction approved: Amount aligns with your typical pattern"*  
      - [ ] **Output:** Complete explanation coverage matrix  
- [ ] **Prepare April 17 Showcase**  
      - [ ] Present: Phishing samples, prompt templates, NLP approach  
      - [ ] Bring: Questions about integration with security signals

**ParallelGroup Work:** Both work independently on research. No dependencies.

## 

## **PHASE 2: MODEL DEVELOPMENT (April 17–18)**

### **Ayush – Wealth Brain Engineer**

**Files to Create:**

* `ai-ml/anomaly-detection/fraud_detector.py`  
* `ai-ml/wealth-brain/recommendation_engine.py`  
* `ai-ml/models/user_baseline.pkl`  
* `ai-ml/mongodb/behavioral_storage.py`

**Tasks:**

- [x] **Implement Anomaly Detection Model**  
      - [x] Code **Isolation Forest** using synthetic dataset  
      - [x] Output: Risk flag (`is_anomalous: true/false`) \+ anomaly type (`round_number`, `night_owl`, etc.)  
- [x] **Build Wealth Recommendation Engine**  
      - [x] Create logic that **suppresses investment advice** if security risk \> Medium  
      - [x] Include disclaimers: *"Simulation Only – Not Financial Advice"*  
- [x] **Train User Baseline Models**  
      - [x] Generate `.pkl` files storing per-user behavioral patterns (spending rhythm, typical amounts)  
- [x] **Implement MongoDB Behavioral Storage**  
      - [x] Create `behavioral_storage.py` to persist:  
            - [x] User behavioral baselines  
            - [x] Session clickstream data  
            - [x] Device history beyond in-memory simulation  
      - [x] **Output:** MongoDB schema for behavioral analytics

### **Archit – Gen AI Engineer**

**Files to Create:**

* `ai-ml/phishing-detection/phishing_scanner.py`  
* `ai-ml/gen-ai/explanation_generator.py`  
* `ai-ml/gen-ai/safety_nudges.py`  
* `ai-ml/resilience/fallback_explanations.py`

**Tasks:**

- [ ] **Code Phishing Scanner**  
      - [ ] Implement rule-based NLP detector using keyword lists  
      - [ ] Output: `phishing_score: 0.0–1.0` \+ detected keywords  
- [ ] **Build Explanation Generator**  
      - [ ] Create function that merges security signals into plain-language text:  
             Python  
            generate\_explanation(anomaly="round\_number", time="02:00", baseline="non\_round\_7am\_10pm")  
            \# Returns: "Paused: You usually don’t send round amounts at 2 AM"  
- [ ] **Implement Safety Nudges**  
      - [ ] Generate real-time tips:  
            - [ ] *"Avoid round numbers—they’re easier for fraudsters to liquidate"*  
            - [ ] *"Double-check recipient details for first-time transfers"*  
- [ ] **Create Fallback Explanations**  
      - [ ] Build `fallback_explanations.py` for when AI services fail:  
            - [ ] Rule-based explanations using security thresholds  
            - [ ] **Output:** Resilient explanation system that works even during AI downtime

**ParallelGroup Work:**

* Ayush focuses on anomaly detection & wealth logic  
* Archit focuses on NLP & explainability  
  **Collaboration Point:** Align on anomaly type names (e.g., `round_number` vs `round_amount`)

## **PHASE 3: INTEGRATION PREP (April 18–19)**

### **Ayush – Wealth Brain Engineer**

**Files to Create:**

* `ai-ml/services/wealth_service.py`  
* `ai-ml/tests/anomaly_tests.py`  
* `ai-ml/docker/Dockerfile.ai`

**Tasks:**

- [ ] **Create Wealth Service API**  
      - [ ] Define endpoints:  
            - [ ] `POST /detect-anomaly` → returns risk flags  
            - [ ] `GET /recommendations?user_id=123` → returns suppressed advice if risky  
      - [ ] Ensure **no PII** in model inputs  
- [ ] **Write Unit Tests**  
      - [ ] Test cases:  
            - [ ] Round number at night → high risk  
            - [ ] High liquidity withdrawal → low risk  
            - [ ] Small test transaction → medium risk  
            - [ ] **Edge cases**: False positives, legitimate urgency  
- [ ] **Configure Docker Setup**  
      - [ ] Create `Dockerfile.ai` for containerized AI services  
      - [ ] **Output:** Configured Docker setup for demo environment

### **Archit – Gen AI Engineer**

**Files to Create:**

* `ai-ml/services/explainability_service.py`  
* `ai-ml/tests/explanation_tests.py`  
* `ai-ml/demo/fraud_scenarios.py`

**Tasks:**

- [ ] **Build Explainability Service API**  
      - [ ] Define endpoint:  
            - [ ] `POST /generate-explanation` → returns intent-based text  
      - [ ] Enforce **responsible AI guardrails**:  
            - [ ] Block prompts requesting financial advice  
            - [ ] Auto-append disclaimers  
- [ ] **Test Explanation Accuracy**  
      - [ ] Validate outputs match security signals:  
            - [ ] Input: `{anomaly: "otp_distress", time: "14:30"}`  
            - [ ] Expected: *"We noticed rushed OTP entry. Verify it’s you?"*  
      - [ ] **Include allowed decisions**:  
            - [ ] Input: `{risk_score: 25, anomaly: "legitimate_urgent_withdrawal"}`  
            - [ ] Expected: *"Approved: Transaction aligns with your urgent needs pattern"*  
- [ ] **Create Predefined Fraud Scenarios**  
      - [ ] Build `fraud_scenarios.py` with structured demo scenarios:  
            - [ ] Round Number Fraud  
            - [ ] Night Owl Attack  
            - [ ] OTP Coercion  
            - [ ] Legitimate Urgent Withdrawal  
      - [ ] **Output:** Ready-to-use demo script for judges

**ParallelGroup Work:** Both prepare service APIs for backend integration

**Collaboration Point:** Ensure anomaly types from Ayush match explanation triggers in Archit’s service

## **APRIL 19 SHOWCASE REQUIREMENTS**

### **Ayush Shows:**

* Working anomaly detector with fraud dataset  
* Wealth recommendations that suppress during high-risk scenarios  
* User baseline models showing personalized patterns  
* MongoDB behavioral storage implementation  
* Edge case testing results (false positives, legitimate urgency)

### **Archit Shows:**

* Phishing scanner detecting mock e-challan messages  
* Explanation generator producing intent-based text  
* Safety nudges relevant to current risk context  
* Fallback explanations for AI service failures  
* Complete explanation coverage (including "allowed" decisions)

### **Joint Demo:**

1. **Simulated User Journey:**  
   * User receives phishing message: *"Pay ₹50k e-challan now\!"*  
   * Phishing scanner flags urgency \+ amount keywords  
   * User attempts transfer → anomaly detector flags round number \+ night time  
   * System shows: *"Paused: You usually don’t send ₹50,000 at 2 AM"*  
2. **Resilience Demonstration:**  
   * Simulate AI service failure  
   * Show fallback to rule-based explanations  
   * **Demo Script:** *"Our system maintains explainability even when AI services fail."*  
3. **Explanation Coverage:**  
   * Show explanations for blocked, warned, and **allowed** decisions  
   * **Demo Script:** *"Every decision is explainable—whether we block, warn, or approve."*

## **🤝 CROSS-ZONE COLLABORATIONS**

| Date | Collaboration | With Whom | Deliverable |
| ----- | ----- | ----- | ----- |
| **Apr 17** | **Validate fraud patterns** | **Vishwas (CyberSec)** | **Shared behavioral thresholds document** |
| **Apr 18** | **Align anomaly type names** | **Aayat (CyberSec)** | **Unified signal taxonomy** |
| **Apr 19** | **Test service API contracts** | **Mahak (FSD)** | **Postman collection for AI services** |
| **Apr 19** | **Validate phishing integration** | **Vishwas (CyberSec)** | **Phishing detection merged with risk scoring** |

## 

## **📁 FINAL FILE STRUCTURE EXPECTED BY APRIL 19**

ai-ml/  
├── wealth-brain/  
│   ├── recommendation\_engine.py  
│   └── wealth\_service.py  
├── gen-ai/  
│   ├── explanation\_generator.py  
│   ├── safety\_nudges.py  
│   ├── fallback\_explanations.py  
│   └── explainability\_service.py  
├── anomaly-detection/  
│   ├── fraud\_detector.py  
│   └── anomaly\_tests.py  
├── phishing-detection/  
│   ├── phishing\_scanner.py  
│   └── phishing\_samples.txt  
├── mongodb/  
│   └── behavioral\_storage.py  
├── resilience/  
│   └── fallback\_explanations.py  
├── demo/  
│   └── fraud\_scenarios.py  
├── data/  
│   ├── raw/  
│   │   ├── fraud\_patterns.csv  
│   │   └── phishing\_samples.txt  
│   └── processed/  
│       └── user\_baselines.csv  
├── models/  
│   └── user\_baseline.pkl  
├── notebooks/  
│   ├── fraud\_research.ipynb  
│   └── phishing\_nlp.ipynb  
├── services/  
│   ├── wealth\_service.py  
│   └── explainability\_service.py  
├── tests/  
│   ├── anomaly\_tests.py  
│   └── explanation\_tests.py  
├── docker/  
│   └── Dockerfile.ai  
└── docs/  
    ├── anomaly\_methodology.md  
    ├── explainability\_prompts.md  
    ├── unified\_signal\_schema.md  
    └── explanation\_coverage.md

## **SUCCESS METRIC**

By April 19, the AI-ML Zone delivers **two independent, tested services** (Anomaly Detection \+ Explainability) that:

* Store behavioral data in MongoDB for real-time analytics  
* Provide complete explanation coverage for all decision types  
* Integrate seamlessly with CyberSec and FSD zones  
* Maintain resilience during AI service failures

This directly addresses the Banking Vulnerabilities PDF’s call for:  
*"Responsible AI" and "Explainable Decisions."*

# FSD-Integ Zone

# **FSD & Integration Zone – Task List (Swayam & Mahak)**

**Branches:**

* **Swayam:** `feature/swayam-frontend`  
* **Mahak:** `feature/mahak-backend`

**Folders:**

* **Frontend:** `securewealth-twin/frontend/`  
* **Backend:** `securewealth-twin/backend/`

**Deadline for Completion:** April 21, 2026  
**Key Showcase Dates:** April 17, 18, 19, 21

## **PHASE 1: FOUNDATION & CONTRACTS (April 16–17)**

### **Swayam – Frontend Lead**

**Files to Create:**

* `frontend/src/services/api.js`  
* `frontend/src/utils/constants.js`  
* `frontend/src/docs/system_architecture.md`

**Tasks:**

- [ ] **Define API Service Layer**  
      - [ ] Create `api.js` with axios instances for all services:  
            - [ ] Wealth (`/api/wealth`)  
            - [ ] Security (`/api/security`)  
            - [ ] AI (`/api/ai`)  
      - [ ] Implement error handling and loading states  
- [ ] **Set Up Constants**  
      - [ ] Define risk score thresholds in `constants.js`:  
             js  
            export const RISK\_LEVELS \= {  
            LOW: { min: 0, max: 30, color: 'security.low' },  
            MEDIUM: { min: 31, max: 70, color: 'security.medium' },  
              HIGH: { min: 71, max: 100, color: 'security.high' }  
            };  
- [ ] **Create System Architecture Document**  
      - [ ] Document end-to-end transaction flow:  
            - [ ] User action → Intent Engine → Security Shield → Audit Log → Response  
      - [ ] Include data flow diagrams for MongoDB ↔ PostgreSQL  
- [ ] **Prepare April 17 Showcase**  
      - [ ] Present: Basic folder structure, API service design, constants setup  
      - [ ] Bring: Questions about expected response formats from backend

### **Mahak – Backend Lead**

**Files to Create:**

* `backend/src/config/database.js`  
* `backend/mock-apis/cbs-mock.js`  
* `backend/docs/api_contract.md`  
* `backend/src/config/supabase.js`  
- [ ] **Tasks:**  
- [ ] **Design Immutable Audit Log Schema**  
      - [ ] Create PostgreSQL table with write-once constraints:  
             sql  
            CREATE TABLE audit\_log (  
              id UUID PRIMARY KEY,  
              timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),  
              user\_action TEXT NOT NULL,  
              detected\_anomaly TEXT,  
              risk\_score INTEGER CHECK (risk\_score BETWEEN 0 AND 100),  
              historical\_baseline TEXT,  
              decision TEXT NOT NULL \-- 'allow', 'warn', 'block');  
            \-- Disable UPDATE/DELETE  
            REVOKE UPDATE, DELETE ON audit\_log FROM PUBLIC;  
- [ ] **Implement Supabase Configuration**  
      - [ ] Set up Supabase project for PostgreSQL  
      - [ ] Configure Row-Level Security (RLS) policies:  
            - [ ] `INSERT ONLY` for audit logs  
            - [ ] Trigger to prevent modifications  
      - [ ] **Output:** `supabase.js` with connection configuration  
- [ ] **Build Mock CBS/AA APIs**  
      - [ ] Simulate core banking responses in `cbs-mock.js`:  
            - [ ] Account balance  
            - [ ] Transaction history  
            - [ ] Beneficiary list  
- [ ] **Draft API Contract Document**  
      - [ ] Define endpoints for all zones:  
            - [ ] Security: `POST /api/security/assess` → `{ risk_score, explanation }`  
            - [ ] AI: `POST /api/ai/explain` → `{ plain_text }`  
            - [ ] Wealth: `GET /api/wealth/recommendations` → `{ suggestions }`  
      - [ ] Include rate limiting and authentication requirements  
- [ ] **Prepare April 17 Showcase**  
      - [ ] Present: Database schema, mock API samples, API contract draft  
      - [ ] Bring: Doubts about integration points with Security/AI zones

**ParallelGroup Work:** Both establish foundational contracts. No dependencies.

### **Swayam – Frontend Lead**

**Files to Create:**

* `frontend/src/components/security/AdaptiveInterventionModal.jsx`  
* `frontend/src/pages/security/JudgeAuditDashboard.jsx`  
* `frontend/src/components/onboarding/InteractiveTutorial.jsx`  
* `frontend/src/demo/demo_script.md`

**Tasks:**

* **Build Adaptive Intervention Components** *(Critical Path)*  
  * **One-Tap Call Button**: Triggers mock helpline call  
  * **Pause Transaction Button**: Sends silent alarm to backend  
  * **Fast-Track Auth Flow**: Biometric auth simulation  
* **Implement Judge Audit Dashboard**  
  * Hidden admin view showing real-time audit trail  
  * Filter by anomaly type (Round Number, Night Owl, OTP Distress)  
  * Export compliance report as CSV  
* **Create Interactive Tutorial**  
  * Skip-able slideshow explaining Intent-Aware Security  
  * Slides: Round Numbers, Night Activity, OTP Distress, Panic Mode  
* **Develop Structured Demo Script**  
  * Create `demo_script.md` with step-by-step judge demonstration:  
    * Scenario 1: Round Number Fraud  
    * Scenario 2: Legitimate Urgent Withdrawal  
    * Scenario 3: Resilience During AI Failure  
* **Add Multi-lingual Support**  
  * Set up i18n with English/Hindi toggle  
  * Translate all security messages

### **Mahak – Backend Lead**

**Files to Create:**

* `backend/src/middleware/intentSecurityMiddleware.js`  
* `backend/src/routes/securityRoutes.js`  
* `backend/src/services/auditService.js`  
* `backend/src/resilience/circuitBreaker.js`

**Tasks:**

- [ ] **Implement Intent Security Middleware**  
      - [ ] Intercept all wealth actions:  
             js  
            // Flow: Request → Intent Engine → Security Shield → Audit Log → Response  
            const intentSecurityMiddleware \= async (req, res, next) \=\> {  
              const intentContext \= await intentEngine.analyze(req.body);  
              const securityDecision \= await securityShield.assess(intentContext);  
              await auditService.log(securityDecision); // Immutable log  
              if (securityDecision.action \=== 'block') {  
                return res.status(403).json({   
                  message: securityDecision.explanation,  
                  risk\_score: securityDecision.risk\_score    });  
            }  
              req.securityContext \= securityDecision;  
              next();  
            };  
- [ ] **Build Security Routes**  
      - [ ] Expose endpoints for frontend:  
            - [ ] `POST /api/security/assess`  
            - [ ] `GET /api/security/audit-trail` (Judge Dashboard)  
- [ ] **Implement Circuit Breaker Logic**  
      - [ ] Create `circuitBreaker.js` to ensure Security Shield stays active if Wealth Engine fails  
      - [ ] **Output:** Resilient middleware that maintains security during service downtime  
- [ ] **Integrate Zero Trust Principles**  
      - [ ] Implement 15-minute JWT expiry  
      - [ ] Add role-based access control for all APIs

**ParallelGroup Work:**

* Swayam builds UI components  
* Mahak builds backend middleware  
  **Collaboration Point:** Validate API contracts on April 18

## **PHASE 3: INTEGRATION (April 18–21)**

### **Swayam – Frontend Lead**

## **Files to Create:**

* ## `frontend/src/pages/dashboard/MainDashboard.jsx`

* ## `frontend/src/components/security/RiskBadge.jsx`

* ## `frontend/src/docker/Dockerfile.frontend`

## **Tasks:**

- [ ] ## **Integrate Security Responses**

      - [ ] ## Display real-time risk scores from backend

      - [ ] ## Show intent-based explanations in tooltips

- [ ] ## **Connect Adaptive Interventions**

      - [ ] ## Link **Pause Button** to `/api/security/pause-transaction`

      - [ ] ## Link **One-Tap Call** to mock helpline endpoint

- [ ] ## **Implement Demo Mode**

      - [ ] ## Secret key combo (`Ctrl+Shift+S`) to enable judge controls

      - [ ] ## Fraud scenario selector dropdown

- [ ] ## **Configure Docker Setup**

      - [ ] ## Create `Dockerfile.frontend` for containerized frontend

      - [ ] ## **Output:** Configured Docker setup for demo environment

### **Mahak – Backend Lead**

## **Files to Create:**

* ## `backend/src/controllers/securityController.js`

* ## `backend/src/utils/jwtUtils.js`

* ## `backend/src/tests/integration_tests.js`

## **Tasks:**

- [ ] ## **Connect to CyberSec Zone**

      - [ ] ## Integrate Vishwas/Aayat’s modules:              js             // In [securityController.js](http://securityController.js)             import { assessRisk } from '../../security/risk-scoring/risk\_calculator.js';             import { logImmutable } from '../../security/utils/audit\_logger.js';

- [ ] ## **Connect to AI-ML Zone**

      - [ ] ## Integrate Ayush/Archit’s services:              js             // In wealthController.js

      - [ ] ## import { detectAnomaly } from '../../ai-ml/services/wealth\_service.py';

      - [ ] ## import { generateExplanation } from '../../ai-ml/services/explainability\_service.py';

- [ ] ## **Implement Explicit Wealth Suppression**

      - [ ] ## Ensure backend enforces wealth advice suppression when risk \> Medium

      - [ ] ## **Output:** Verified integration with AI-ML zone

- [ ] ## **Create Integration Tests**

      - [ ] ## Build `integration_tests.js` covering:

            - [ ] ## End-to-end transaction flow

            - [ ] ## Cross-zone signal passing

            - [ ] ## Failure scenarios (AI downtime, DB failure)

## **ParallelGroup Work:**

* ## Daily integration syncs (April 18–21)   **Critical Date:** April 21 – Full system integration complete

## **SHOWCASE REQUIREMENTS**

### **April 17:**

* **Swayam**: API service design, component structure, system architecture document  
* **Mahak**: Database schema, Supabase configuration, mock API samples, API contract draft

### **April 19:**

* **Swayam**: Adaptive Intervention UI prototypes, structured demo script  
* **Mahak**: Security middleware flow diagram, circuit breaker implementation

### **April 21:**

* **Joint Demo**:  
  1. User attempts ₹50,000 transfer at 2 AM  
  2. System detects Round Number \+ Night Owl  
  3. Shows: *"Paused: You usually don’t send round amounts at 2 AM"*  
  4. **Judge Dashboard** displays immutable audit log entry in real-time  
  5. **Resilience Test**: Simulate AI failure → show fallback to rule-based security

## **CROSS-ZONE COLLABORATIONS**

| Date | Collaboration | With Whom | Deliverable |
| ----- | ----- | ----- | ----- |
| Apr 17 | Finalize API contracts | Vishwas, Ayush | Signed `api_contract.md` |
| Apr 18 | Test security middleware | Aayat, Archit | Postman collection validation |
| Apr 20 | Validate audit log format | Vishwas | Supabase schema confirmation |
| Apr 21 | Full system integration | All Zones | Working end-to-end demo |

## **FINAL FILE STRUCTURE EXPECTED BY APRIL 21**

### **Frontend (`frontend/`)**

src/  
├── components/  
│   ├── security/  
│   │   ├── AdaptiveInterventionModal.jsx  
│   │   ├── RiskBadge.jsx  
│   │   └── JudgeAuditDashboard.jsx  
│   └── onboarding/  
│       └── InteractiveTutorial.jsx  
├── pages/  
│   ├── dashboard/  
│   │   └── MainDashboard.jsx  
│   └── security/  
│       └── SecuritySettings.jsx  
├── services/  
│   └── api.js  
├── utils/  
│   └── constants.js  
├── docs/  
│   └── system\_architecture.md  
├── demo/  
│   └── demo\_script.md  
└── docker/  
    └── Dockerfile.frontend

### **Backend (`backend/`)**

src/  
├── middleware/  
│   └── intentSecurityMiddleware.js  
├── routes/  
│   └── securityRoutes.js  
├── controllers/  
│   └── securityController.js  
├── services/  
│   └── auditService.js  
├── config/  
│   ├── database.js  
│   └── supabase.js  
├── resilience/  
│   └── circuitBreaker.js  
├── utils/  
│   └── jwtUtils.js  
├── tests/  
│   └── integration\_tests.js  
└── mock-apis/  
    └── cbs-mock.js  
docs/  
└── api\_contract.md  
docker/  
└── Dockerfile.backend

## **SUCCESS METRIC**

By April 21, the FSD & Integration Zone delivers a **fully connected system** where:

* Frontend displays intent-aware security messages with Supabase-backed audit trails  
* Backend enforces immutable auditing and zero third-party trust with circuit breakers  
* Judges can validate transparency via the hidden Audit Dashboard using the structured demo script  
* System maintains resilience during AI service failures

This directly addresses the Banking Vulnerabilities PDF’s core message:  
**"Trust is the Real Product."**

# DB Schemas

# **4 CATEGORIES:**

PostgreSQL:  
\- users (1)  
\- accounts (1)  
\- transactions (1)  
\- beneficiaries (1)  
\- consents (2)  
\- consent\_logs (2)  
\- audit\_logs (3)

MongoDB:  
\- user\_behavior (4)  
\- transaction\_events (4)

# **CATEGORY 1: Core Banking (CBS)**

---

## **1\. users**

id (PK)

customer\_id (UNIQUE)

password\_hash

name

email (UNIQUE)

phone (UNIQUE)

kyc\_status

failed\_login\_attempts

account\_status

last\_login

created\_at

---

## **2\. accounts**

id (PK)

user\_id (FK → users.id)

account\_number (UNIQUE)

account\_type

ifsc\_code

branch\_name

balance

available\_balance

status

created\_at

---

## **3\. transactions**

id (PK)

account\_id (FK → accounts.id)

amount

type (debit / credit)

mode (UPI / NEFT / IMPS)

status (pending / success / failed / blocked)

reference\_id (UNIQUE)

description

balance\_after\_txn

created\_at

---

## **4\. beneficiaries**

id (PK)

user\_id (FK → users.id)

name

account\_number

ifsc\_code

bank\_name

nickname

created\_at

---

# 

# **CATEGORY 2: Account Aggregator (Consent)**

---

## **5\. Consents (auditable, but logs everytime for histo)**

id (PK)

user\_id (FK → users.id)

status (active / revoked / expired)

purpose

data\_types (JSON)

expiry\_date

created\_at

---

## **6\. consent\_logs**

id (PK)

consent\_id (FK → consents.id)

action (created / revoked / accessed)

metadata (JSON)

created\_at

---

# 

# **CATEGORY 3: Audit & Security**

---

## **7\. Audit\_logs (insert only, rule applied: no update/delete)**

id (PK)

user\_id (FK → users.id)

action

amount

risk\_score

decision (allowed / blocked)

reason

anomaly\_flags (JSON)

created\_at

---

# 

# **CATEGORY 4: Behavioral Data (MongoDB)**

---

## **Collection: user\_behavior**

user\_id

avg\_transaction\_amount

common\_range

active\_hours

round\_number\_frequency

avg\_otp\_time

last\_updated

---

## **Collection: transaction\_events**

user\_id

amount

time

otp\_speed

device\_id

created\_at

# Authentication Notes

[image1]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARAAAAGYCAYAAACK6b2gAABDXUlEQVR4Xu2dh7sUVbb27z/yjZgTjhkUlSDmgBiuATOGcVAYAXUUEcUwioo6qNdrwICMER0TJlQUr4oYwBxgwDTqqGBCxQD18e7DW65etXd1nz7dcJrzruf5Pbv23qt27e7T9Z4Kq1b9V7c//L9MCCHq4b98gxBC1IoERAhRNxIQIUTdSECEEHXzX3/4wx8yy7rbHRPw7UII4SkIyFan/xjw7UII4ZGACCHqRgIihKgbCYgQom6SAvK///u/mUzWbHvllVcKP0rROpQKiO8TotFIQFobCYhYpUhAWhsJiFilSEBam4KAbDp4RuCll14qOAvRaL777rtCm2gdCgJCHnnkkUKbEI3m448/LrSJ1iEpIK10CnPvvfdWlH379s0++eSTbK211so222yz0G59uOzZaKON8v511103GzZsWGi/5ZZb8nZy2mmnFca98847K+bk++225syZkw0fPrzC97rrrivMya83cuTI7H/+538q+vA511577YptbrvttqEcPXp0YczOhE5hWpvVQkBgsRLiseuuu5b6el599dVQbrnlllHfq666KpSPPvpoYdz11lsv9/3tt98K/U888UTFeLfddlsoJ02aVOHr1/N1tqVKcMghh4TyxhtvDALjx+0sSEBam9VaQEBHBATn59j5rG+ZgNjSCwj8vQ+pV0AOO+yw7L333ouOSwEBBx54YGHczoIEpLVZLQXk+++/D8trrLFGEJBvvvkmQB/Y7NmzC+MAKyDWn/1WQGLjXnDBBXn9q6++ysaNGxdOh2LzJDCMw7F9n63Pnz+/4lTJ9nMcAAGh+TE7ExKQ1ma1FBAwcODAsLPFjkBw7WHRokWFcUB7BMSPO2HChADq9ghk8uTJoZ3j2PFAe45A3njjjQp/ztf7QkD22WefwvqdDQlIa7NaCgiOPFDiFCQmILb0eAHB+ta3TEBsaQWEbZwL69jBUdYqIBQn8OKLL4ayTEC4zGstnREJSGuzWgjIwQcfHHae008/PdSXLFmS70x9+vQJy7AePXrk7dtvv30uNIT9sD/+8Y95O9cBF198cShxh4OG+o8/tj2AeNddd4U7Hza+wa7POyiwF154IV+G+esmto/mx3z22WejvhQnv/3OhgSktVktBES0LhKQ1iYpIIpEFSsDKyDrrLNOoV90bpICoiMQ0WwYSEfWX3/9go/o3DREQE499dR8GdcGJk6cWPCphQ022KDQBmw0po/MBKlzfFyvQBQpllHGAqpwp8a3+WsTvr+92AjRo48+utAfm1cZqTml5tuvX79Q4rMiYtX377vvvoW29mK3G5tDjMWLF1dch5KAtB4NERD7g8GdAoSS//LLLwW/aqR+eAsXLiz1ibXxIiL7YN27dy/4xQTEEhs7xUEHHVRoq2Ucf0enI/jtTJ8+vaLd94NGC0h7WLZsWb4sAWk9miIgbFtzzTVDiYAqtC1dujQbO3Zs7g+7/fbbQ3nFFVfkpR//oosuynbbbbfQz3VxxwKGH51d388J9sADD2TXXnttEBAYjkZs/6xZs7Ju3bqFOp5HmTlzZmEcLk+bNi379NNPC3P0vh4/ji0xHubPZ3hefvnlgv+8efPCMubHPnyfNr7Ebye2LVviOhcMAoK7RryTNGrUqIrvCPN76623KsTo9ddfz5566qnwj8LOwc7vySefDMus//zzz8m/E5CAtB4NFxBa7969w852xBFHhPgHHkbbuAq7XqxOdt555xB9Sdtjjz2yXXbZJTv++OODOMTGs20wKyC+H6WNAo0JCLaJmAsfF0LGjx8f2lH6PjuOXWZpj0DY9sMPP+RtCIpLjbX55ptHxwZbbLFFtmDBgor2WGmPQHAh0/uA3XffPdpe1gYB6dWrV/gnUc0XSEBaj4YLCI9A8B/siy++KPjhHJzxDna9WN33IXjqp59+ys4444xCny3xQ+T1FNhRRx2VFBCch6O0O3FMQLBNf9HPQ98Yts/PISYgM2bMKIzhfWDYsWNBa6nlWGkFJCbw/I58e7U2CAjKyy67rKovkIC0Hk0TENhNN92UXXjhhQU/X26zzTaFcTywwYMHZw8//HD4r7vhhhsmx8VpgO9LCQhL+9h7TECwTZ6KbbLJJnm/hb4xbJ/fNoLPUn0xvI/1rbYcKyEgeF6HwXO//vprhc/ll18eTq/8un4c3yYBWf1piIBMmTIlX8b1CpT8r/j+++/nPxLspLAPP/ww1CEcMP4HhijYH5Tlgw8+CCUP5xltirwXNG7bjsFl7AQ4KkEEKmzQoEGhfe7cuQV/GD8TcoSwH4/Gw2J3gqpht3HiiSeGi4fcUQHqaMddCdjdd99dGIPjwHD9w3+fAGHrMCwjCpftSG0AwxGLnQ8MRx24BsI2tvM7guHojxc8rR+Eh2bnB3vwwQdD23nnnZf72yjht99+O9t6663zPglI69EQAelstPe26OpIZ/wO7rnnnlyEfR+QgLQeSQFRJKpoNDj6Q1Il3J1jm32WRwLSeiQFpJWPQETroGdhWhsJiFilSEBaGwmIWKVIQFobCYhYpUhAWhsJiFilSEBam6SAHHfccdnUqVPD3RiUtYAALt9G/Dh4lsL7pHjnnXcKbSnwfIZvS1Hmy/nCfJ/Hf7ay+frvqGwO/jsq8y3bpsfPtww/37Jx/HzLfDlfZngTrUlSQEQbqZgFIYQEpCoSECHSSECqIAERIo0EpAoSECHSSECqIAERIo0EpAoSECHSSECqIAERIo0EpAoSECHSSECqIAERIo0EpAoSECHSSECqIAERIo0EpAoSECHSSECqIAERIo0EpAoSECHSSECEEHUjARFC1I0EJMFWW22VffTRRzm+XwghASnFmu8TQpQIyMiRI0O+yvnz54eyFvB6RN9G/DhIled9Unz++eeFthRvvvlmoS1FNV/aL7/8Uuiz+M9WNl//HZXNwX9HZb5l2/T4+ZbB+e60006F34gQSQFRUuU/ZEOHDtXRxwoOO+ywQpsQEpAqSEDakICIGBKQKth3t3ZlJCAihgRE1IQERMRICsjs2bMLbaLrMm7cuEKbEEkBueaaawptouuiIxARY6UKyK+//prdd999WZYtC/UbbrghlLBly3nuuedDSX9/AXPTTTcNbzjD8tKlS7Ovvvqqws/6cxsejP/8c88F30MOOSRbtOjrivUWLFiQzwFHYTAejcHmzJ6T13/++ZfskUceKfiutdZaoQT//d//nZ00dGj26KOPhv7Jkyfn22NpwXe0aNHCgg/Lzz77PPv222/zNm7Hj3fCCSdk77//fkVbR5CAiBhJAWnGNRD/Y7YCwr658+ZlO++8c1h+/PHHsyuuuKKw/mGHHx4dlzv+wQcfnLd5KCxLf/stCMiVV14Z6tjm7bffEZb79u1bGNsvP7pCOGJje5Yta2u///77KwSE860co7KNPmw/fPlnv/zyy6O+tg4BQbnddttlPXr0KGynvUhARIyVKiA4aliyZEm2zTbbhDoFBDsJbMcdd8x3gl122SWUrMPo31Zflh155JF5H4310047rbB9bovrQ0CmTJmSLZg/P1tjjTWyn376Kffbe++9V/gvM9tsO1Jqs9/bbb9vs+0IxoKAHHvccdlJJ50U9cd3hI3wO2rb0u/bg3hedtlleR/72+q/z4kCAm666abCdtqLBETESAvINY0XEIDTjuIpDHaB33dNtM2ZM2dFX1v9669xqtG2Hrj++utD39prr537+HKjjTYqbJ+2cOFXQUDarG3c35YfldAPpx7Bf9nvOznH9e2EO7KH6/Xp0ycICF5cTvO+4LFHH8v7fIkd+fcjkLZ5++2AP/3pT/nynXfeWdhGe5GAiBhJAWnGNRDy/PPPh/KOO9pOGWhY/mHx4qxXr16hjje4I4yc601bfkqD6wusYye/9dZb8x2JOzDX/eabbwrbtjs+BGTChAnZlltuGbY5ffpTob179+6/+68Y044P3p87tzi26Y+1X3fddbmA4LQmJTiA31H+mVacBlUKSOX69AE8AllvvfWyAQMGFMZvL4ceemihTYikgDTjFMaarZ9zzjl5m23H8rbbbls5xvI9auutt25zWCEG9IXdfffd2bBhf1lRXxadA5cpIH4M68Md2Pax3y77sWknn3xytsUWW+T1cApz7LEF/3w9bHCF+Xm1lcsqPjeN9bbVlwUBsX0dRUcgIsZKFRDw+KgzQvnSmNHhusNTZ50Z6vf9ZWjWf/mOtvfyc/+7TvxzaLtzRfmS8UEJnyHLd/6B2/XKfe46cUgoXx6zwndYm2972X777bM111yz0B4DfgMHDiy0x9hnn30KbSkgbL5tVSMBETHSAtKEU5iRe++VzTlnTFiefc5ZeTl4p/7Z7LPHhD5yCnzHtvnm6yz3Gdy/f5vPWPidFUr4cjz0BZ+xbeP6OYj6kICIGEkBYXyDEGD48OGFNiGSAtKeU5hu3boV2trDoEGDCm2rG+uvv37FBeCVDU4XeWG2HnQEImI0REB4oe7MM8/MXnvttYq2WmCglQdJcnxbe9lss83CXFLP9uy6666FtkaAyFNbx7WS/v3bf0rVnu+xGh0ZSwIiYjRcQGCIIGUbzS77OgTk0ksvjfb5ut2mNbQxtN3z6quvFtZDzAeCzez6fjv4PIgeZX3q1KkV/bFl3AWy9VNOOSWvH3TQQWEZp4cwBothLjA/b67n62xjefbZZ4eSoeuYp/WlX0dSE0hARIyGC8i8efMqfrTgoosuqvBjuWjRolBCQBg+jhR666yzTli2RyDPPPNMKBE5asfALVE/rscLiC3tEcioUaPCtrFj47SMgujXRfg70g1iedKkSdFx/RHI8ccfnwsIfRB1ihLRueeee264nW3Xsb4WzBH4bcZKfBbeNsY2/Fi1IgERMRouICghArB+/fqFcvHixRV+LJEyECUEpC0grM0Yxh47hfFjgL///e+h/Pnnnwv+oFYBwY6McHaAHQaf54ADDiisy2X6xsatRUBYjhgxIpT4Duw6fpus4/vEd7ThhhtWPDAHi82JXHXVVYXxa0UCImI0RUDYNnfu3HDhMPZcC8rzzjsvlBAQtuHwnv72lIQBZZ9++mnFGARP+abiJ2oVkBdeeKFiPXwezsWu45dj4zZDQIYMaYt1AfY7nTVrVliGAKbWBW+//XZh/FqRgIgYDREQPIKO0gvI4MGDQ8mLpPxB25L9fBweZncOmF3mHR+22+35eYHevXvn6/ptx9a1vl5Avv/++7wf4e7Wl/bll1+G+g477BDquAay77775v14YJBHaAhph281AaEhcI3GedmjrvAg3grjun4sP36tSEBEjIYISGcAD9v5tpVJR3bOjlDrdiG8Z5zRFgVcDxIQEWO1EBAYL7yuKmrdkRsJzJ+2NAsJiIiRFBBFogqLIlFFjKSAtNIRiGg+OgIRMSQgoiYkICKGBETUhARExJCAiJqQgIgYEhBRExIQEUMCImpCAiJiSEBETUhARAwJiKgJCYiIkRQQvkJSCFAmIKsiCld0DpICokhUYcErMn0bkYB0XZIC0ohTmEsuuSS79957Q94K35fiwAMPLLRVA9sgbFsZP2o8op+ar89/WuZbDftZ7Oe85ZZbKkr/PfjvhG0o+VIv1EePHl3hg3fZ+HFsOkbmdyEr47sWnZOmCsh7770Xymb/wJo9fj34fCAdgZnLQOzl2r6M+RLvC3v66acrfPxYyNuCPCz23cRMx+h9RdeiIQLy2WefFdoABWS33XYLJf6L0VBnPgzWYUy6w7rtg8Ve+kQf8sUXX+Rte+21V74u6m+99VZF3ecjpT311FP5MvOctr3Xt83oa5MEwZj5nBbLiUrz9fHjx1d8DoK8rFy2ovDcc8+F7xBz5Th2vZiA8BWV9IXVIiC+DUeXMV/RtWiIgMD+8Y9/FNopIABvpochEQ4v0PKHN3369NyPOxXzpZIjjjgiZA+L/Vhh2LltBjP6QUBs3ZZ77LFHyFaGcR944IGKfu+L0idtLssy5o9Aynzx6kskRk4JiD31saKAbcCuvfbafDy8D5jvBPYCYh/9t3OoR0B++OGHqK/oWjRMQOwhLbECwmxasZyd9hqJ38kI1+O6Fu9r28oE5MILLwwlxpw5c2ZhLL9OswQEQMRSAsIdGFQTELueFxDbb+fw8MMPF7ZpfWMCwiTXvl10LRoiICkoINzx/A8Nr39Aej/bxp3sjTfeqGjHzo5yo402qmiPjWvbygRk8803L4iCHcuv433LROGuu+6q2Xfs2LHhqCwlIAsXLsyXvYCgrEVA8AqLa8zrSu0crrvuurDcs2fPQj+AgOA0zuaM3W+//aK+omvRVAHB6QGM1zoAzdZR7rnnnnkfLxrSsMzs46effnphO/Tx24Dx7gHvHOBICYffXOfGG28My0zabF9yRePR1Ycffpj32fky/6mfC8Y68cQTk77MJYvPhlcunH/++fm6FjsmDcu8S2Ivqtp+v2zHhGjA8DJx7zt58uSKOsxmdPfJmeknuh5NFZDOCN+RUsuPvhafRoH/7ngNhm8HPPrqCI38LO+++25FvZFji9YiKSCrayTqkUceGb1oGOPmm28utDWD2267LcRe+PZWQQLSdUkKyOp6BCKEaBxNFxBEPL7yyithGRfiGOGIW6i8aMdISgv9+MpLUO0/ne2v5hvDRm1eccUVhX6YvRYQiy5NbddH46b8hGglmiogN910U3bZZZdVtHHH4XtnsWPFdia2xfpStMc3BuMnAIPfPNVeD5maQ6pdiFamIQKSikTFXZj999+/oo07EgUEt3JjOxfbbGn9vv3227yOuwK2vz2RqJZhw4aFkk+e0mzUpRUQGG/Nxt4K55dZxwueuFzNV4jOTEMEBBaLRGWf3Rm4DAHB0Ynvt3649RpbF/Tq1Su7/fbbs/XXXz9vj/mWxYH4bQLcpbG3cn30qz+FoYAgJN6Ou8Yaa4Tb1/xe/PZsHadBOBKbN29e3u79heiMNERA8M5Y32bBzsE3x3HH4Ht099lnn+jOwjY+S2LbCAQIYeBst/1cbq+A0Li89tprV/imBOTNN9+sGBdHVngil2kR7BixOuBRTKpfiM5GQwQkBS8wbrLJJnkbdwz/Im6/Ltts9KP3a7aA/PjjjwXfTz75JF8uiy7FkREuytYiIAgEO/jgg8Nn9eMI0ZlpqoAccsghYUfgzsAnX2H2VYnst9DuvPPOijqMPgixhjj57VirFonqgfGoh6dQ1nf27Nmh7qNL77vvvrzOcRA1O2XKlFBHuLrto6GOZ3F4CsTTJ59zQ4jOSFMFpDMCQxi3zbEhhKiPpIAoElU0Ax51idWDpICsrkcgnRV7Src64T+XBGT1oqkCgsf5YZ9//nmhLwUvSrYH/ihr+XHOmjWrws9GuvKCawpE1dKefPLJQn8KXKPxbR4+yk/7+OOPCz4xYKk2mu/3fgBpFXDHCcszZswo+NaK3x6fOE71i9am6QKCstk/Go5f63asH+I8uFxNQLgeHn5rpIDsvvvu+XJHPgvAbXE7tyeeeKKwTgxcF2qGgPjv1PeL1qYhAgLr0aNHod1mJAPvvPNOHjyG+oMPPpivjxI/Yh6B4G4JYiuY7hA2YcKEbMyYMYXtwPAfnON4Xyyzz24PRx+4S8LnXvBjRzi79SWbbrppNmfOnLyOnRQ7mt2m/WysT5s2LReQ2LjA7rB2fZb4XnCXB3XcseGtZMwbZp/b8duggMAuuOCCvB93sKyvF5D/+7//y/uRSAlHKAh0Y2Y5JlfCxWh/hwnpJ238TnueZxKtRcMEJBaJujJzotodH2Z9kXnMrmeXY0cgMTE8+uijK7KM8b88omE5Jj4bx7bP1UBAcJuWuUg8fm6wn3/+uaIPttVWW+V+SFTk143V7RFInz59KvrtshcQ228zsUEQ+bdg/hL7XdPsHGyiJN8nWpuGCEgqEpUC8sc//jGU/scDs/+dgA/MqgX6svzoo4/yPly3wCkC4yz82DEBiYGo0i+//DKvU0D4sKDdJmD8CoCA4L90LJ8rsE8B+89iy0GDBuV+OKqy/QDBaxtssEHF2FYMcBRl/e1yrQKC54zs+DAbrQvzt8i7d+8e3aZofRoiICkgIHxoDnUEcPXu3Tu7+OKLQ33IkCEVPyik18OhL55zGTx4cNjp+F8bAoB8qLHby/bHy5K++I/Jox/6v/jii3maRQgDw9PLBITj8r+tFxAYPhtPL2A4YrCnMKngMOz03bp1y9dDiVSLrCPd4ty5c0Mdn+nWW2+t8KcIcl2AUzOkTGAbbLPNNsvr+K5hTGmISFgIBcQAAoIHC+lrBQQpGPC34HUbGOZHX1/ahNB+jqL1aaqArOycqIziPOCAAyp8YTafqV0H/PLLL6G0b1+LgVMbGELOef2GOwi3+dprr4U6khjDRowYES5scoyJEycWxgW45oDSzgtvjOOOzjYa6wMGDMjrtp3z4R0wvK/GrmuN60D8MFcka8Z3edFFF4V2/93xb8E52nFSJfF10do0VUDEysW/TrMzIgFZvUgKyOw5swttQnQUCcjqRVJA7DtEhBAiRlMF5Mor2+IvUv91ao22JNmy+DjVQPYy3wYY0+DHtSkE2oO/VmCxj/63B2u+L0atfkI0guYKyIQJ4Q5ELEEx+Njd+mwW1113faENQEBmzXox3C3hS6c7Qiq1Y0eQIIjOTEMEBBYLvrpywpXZvffek/28pC0o6vdI1GX5egjEwtOxl156abg9uWzFDsMdh7EXeH0j+wBiKjL3FjkGeuEuDsbCHQrUr7++7dWNHgjIV18tDPPCMrdj35OLOsbDbVHkAkGAF+aPW9B33HFnPk+IJO5cUCxhr73++nL/tjs8uMvCIxAkm8bn5rqwe+65pzA/9iHKdty4caGO7+Cbr78Oy3hZNt5ry+/FR5fCvl7hCyc+y+O3IUS9JAWkPXdhYIztsCDYCUcgCKFGXMbvtiz0My4Ct1Hz04nlhjgQ/Ng5tt0OSt4Wxdh/+9vfCtvFzghjMFeZgLw4a1a2z4B9goCxnQLC28KYLxMD/fWvf10xS+y2bcb17EODth3EspdZ36OOOqqiLTUOQSIl9lmfmH+bb3G+QnSUhghIKhKVAoJlhDP7Hy+vgeCnjZ0VQWR///vfs5133jkESiExsV2Hy4zI3HfffbMJy/39dun38Ip0gnx5tIcCgmUEubGdAmLDySkgiOtos2WF8ayA4DPZvjIBOeKIIwttJNVuUznabS2LzKvNt9guREcpEZDaT2FSQEBwKjF33rxwisNIVB6OM/ybdsIJJ4SdAc+UsH3LLbcMyz5yEhGZMEZkWmCTbrklHN6jjijLccuPkBiqTSAg/1m+09+7/IiFz/JgfLwmYuONN863D/MCgkhRCBkiZu127dzttnB6ccqpp4ZlBJvhKOq3pW3h9RCXL7/4Iuvbt/huXHwfeCjQP0QIUVi6bGk4cuK2tttuu7DM78j6Yhxc53nssccK2xCiXkoEpPYjkDL23mabrP/yH/De2/TM7jzxz9nAgQOz2WPPDn0vj2lLrHzfsJNCecoRRwRfLMPX+rw8ZnQo/7ncFz6Ddtop970r923zeXB423tm6cs5+LnVAq+jxMDDacC314J9cdWOO+4YBMv71AKCx7xYpcBcWyHYTLQOTReQOeeMWc5Z2ewV5ci99wpt7Bu8U//QxxJt8Jk9dkx2Ssz37DafwNm/+1hf+ATfsWcFH47r59bq4FoPjpxqFRAhGk1SQHDHwbfVw4AV//1R5kcVZ7UdVbx0VtsRw31/GVrhi2X60udl48sjGu9rfVD+8y88AvndVwjROJIC0qgjkM4IHnv3bR0FF4BtEp1q4LqMbxOi1VilAkJLRXCm2tuLP8THRUvvUw3caub1Az8e4EVd357C+jLbmBCtxioVEMAdCY/eI38FX7mAux4w3v1AnIkNfUf7yy+/HN7qhv/8H3zwQUUyHTyajghTpjPkOMhjMWnSpNzv1FNPzZ555pmwjMxluFuCuzB+nkh8xBB3zhl3U3CXiT5WFG655ZZ8mwDLeAw+NgcEezF/B9dB7g4/ByE6G51GQJCgh4Z6LLLT5jmFIW8FDbkruC5eSQlfJPM544wzQjvHwW3W5557rmL7TAJUlhOVvgiIe+utt0IkKgLVrK9fhjHtH45gbr755nwO1vfTTz8N84NIsZ3v2hWiM9NUAbGG5EK+nz4omeELOz7fpesjO2l2PYCjl1RfrM5TGMRiIHANy4hoZUYyhrV7YMgMhtgTa7Ht8HQHIfcIXY+NxWUIIZcheLGgOyE6I00VkFrgjmJTBCLwCcs2lZ6/8BnbcX3p+wkFBHERfH4GpzLVUhriyCO1Dd+GNH8ocXRxySWXlPpaAWEf3l/j1xGis7FKBQSnIzDs0DEBgTHfp8+JandAGDKFsw2G10LgFMaPgyhNXOdgtCaMOUarCQhC57kNRKIistNHojJ0Hy9UQgLioUOHhrFxvcbOAcY54DOPHDkyW3fddfNxfHJkITojq1RA2ktZVOiGG25YUd9vv/0KPikgNr6tFnAE47PKE5wGrbfeenkd4mBzo5bBHK1CdHZaSkC6AjA8pu/bheiMJAXEvoVNCCFiJAWkMx6BKHqzY/gL0UJ0lFUqIHynCi9MVsO+KrPWdToCDM8Epbbl2+1t53qBIQubH9v2+7YU3hdPQnsfITpCpxIQpPmzkZ24i8E6IjcZvYm7JTBGbfpIVLQzspPr2u3iJdG8wIkArlQuU86L5UMPPZTn0/CRsr6OyNnHH388HwtzxJ0YzNFGpXr8NgFvZ/vPDfDuW9yCZh1BcYjO9b4++hVZ3xhxWxaBK0QZq1RArOGHj1MU/MjxSkumO8T7XK1/bJlxHbYtBX1smbpl6n0RHLbOOuuYVIfpIxC8MBx3d/KcpCt8cRrB5Vi2ePZB5Gzdl1zGfPyLuJke0foC+wyQHQ9igztK5557boW/ENVoqoBYi0Wi2iMQa/hPffXVV4fTB6Q1tOPFln0kahn0YUmhYvSr94XxDff/+te/Qr0WAbGGun35NtsQKxLbJkqGslvz2yzri9WtgNjPUC0CV4gUTRWQangB8f2pnKip5dgYHu/LB/QYvBbzBXj2xT6H4/tBWeTsIyvys5atH+vzPrZe1herlx2BWD8haqXTCEj37t1DCWNUKY0+tm5fUeD72Mb8HDS8EPu7774Ly3yBd60CYrPGs90u+zqNR17tERDY1KlTQ33+/Pl5G+r2c5911lkVfUgLYOup7wgpFGlvvPGGBETUzSoVEA9Cvm1k5957713wSeEjUctoT5SqBUmLfVsZ7Zl/GWU7OITXPvqPz1brqUjZuELUQqcSECFEa5EUEHvILYQQMZIC0upHILVGreIJW9+2uuIv7ArRUVapgNgMXO0FF0HtXQ9PrVGrNk0iYepC3GZFgFrZ+rWAfB/PP/98zeO0169Wf0WiikazSgXkxRdfDDsWls8555zsz3/+c3bbbbeFOiIokcDnzDPbXgFhOfzwwwttFiTwYdSlz4nKsXmXAwLiI1FTO6bNn4r5IiqV80UsCse26wAmDELEJ0pGzrIf73bhw4s+ohWkhBKGNAGcp40uBYjE5WfzkaiM1uV2EHtjt4k5YrupIDshwCoVEP7wcfcFYoJQcSQMwjtk2cfSAzvyyCPD8tlnnx2iPpmwx69nl5GYCDsWA8dgdifp2bNnfvRi12NMChI14+gH80WbT3Bk1yEUENwyRcl4DAZzMZiN2DGqjYv8r9dee23UFzlb7WdLZaOHMCLKFiHwbOMYOu0RZTRVQKzxSMP34wgBYdvYIdGG99fiPzsMdaQcxMu2rXF97HjI+EVLnbakloGPA0n5HnfccUGo2G7ni5Iv58b35ueLHR0v+D722GPz9ZE0CMY6l/12YcirCthGmFSaAoKE0H59wM+WEhB71ILbwiht4mkhUjRVQKqxaNGi7J133gk/eOyQeO4FsRMIY+dO8NRTTxXWIwceeGB42A6GxMV2x6llGdQqIDZ/KowCwlgPXF/AEZQdm8RynvrxcUrDjGWpOXg4buoIhFQTkNh7aXQXTtTCKhMQnK9zGYYdksY2W7dsvfXWFX2xkoa6/W+PHd72WQHBKYlNb8jXNtCXhqMRP1+7fU9MQOy6dhnY+fpI1Ni4VkBgPFUi+GzWEInqt2uXgQRE1MIqExAP/6MT+2NeWfCaRC34+TLU3fsJsTojAamT2HyRpd37CbE6kxQQHcIKIaqRFJBGHIEgQc29994b4jt8nwcXEFNHHXhrHMYhbMdFVO9bDT8GSG031U4WLFiQ5wppL9XGFqIVaKqA4O1qM2fOrHlnST1RixdVMzcpSrb379+/4FsNGBMDsc3e/vW+vo0gXSEe1U8FeVUjtU0hWomGCIiP5CQQEAQo8QgEOzwNdVrv3r1DPSUghOtxGQFndhz2I98oLPZYO31syWVf92VsHHLMMccU1rU++C5guAvEF36zD8FtrI8aNaqwrhCdlYYICOyiiy4qtGOnwZvombqPOwVzePIF1Lz70R4BARQQBHHBmICZfsxH6sfYf//9K8ayy8gxatsRAIdXavpxEJ8CYzQsDJ+H+UgR8o7IToaHcxuM7LTbxIukcLqH8Hi2234hOisNE5DY6yEhIAcccEDFTmGjKmE25sEKiDXbZsengPC/O5+bgaWiN2HDhw8PQWyxcWl+OQXD0FN+bPeRndZ/xIgRoWRQnO8XorPSEAFJwVMYZMzC2+r9TsFnL3x7Cu9XJiAoY0cO7LNj+XER1Wrb/bMqAJnjUfLIi758QTY+G1IK8Mlef1fLblMCIlqVlSIgWMZpjM/haY3rwPiAmsf70byA4GE3WCwTPAzl5MmTC+PYvKfWl6Ufh4a6z0dKw4OCqPucqDTUrYDgmRnbJ0RnpqkCItoPrhmhlICIViApIKmjANFctt9++3CLOHYHSYjORlJA/Dm7EEJ4kgLSqFOYHj161P3SaXtLtRo+ujRF7PqCrVe7lUwQ3GbLGMhANn78+EJ7bA5CtCJNFxAYL1i2l/YIT3t2SO+bSkRUBv3K/FMCUm09IVqFhghIKhIVb5674YYbKtruv//+fOfhrVAYnm5FQJndMWm27rcBcJsY22LGL0Z2cuf169m6HRefw9YXLlxY8PdjMOERsoHBzj///IpxMYcnn3wytF122WWF9a2vrnuIVqMhAgJDYmDf/vrrr4f4D9v29NNPV6yHEin1ICDIVXrCCSdk48aNC+32CIQPziH9IR68GzlyZA7TCXI8Rr7W+t/f1mPL3p9tMOYc9b44+rjgggtqEhC8yhP5XG2bEK1AwwQkFomKFID+iVlEptr1UCLBsc+JiuXYKQwMGdW9Mfs6fHgHqaMCYvOcxsaAUUBi+UiRBrEWAWHUbCxyVojOTEMEJAWCyOyOAhjnAHC0wX4ICE5pJk6cGLKEo81mCGPUKiM7LRzDlgjgSgkIXrAdW98vx+q+PXUEMnjw4PCoP+bAa0Dff/99YX1w4YUXhjIWOStEZ6apAgIQHWp3lh122KGin30QkBkzZuQP2oEHHngg78d/ZzuOhXdChgwZEkpkT8d7Tvz1CPveE45FQ/Qq6gMGDKgQLvp56MPQdVyDgVFQMB7mhXaOg2TRXB8P4XFsPj3Md8sI0So0XUDKwOP9fGLWpwjsCLhGglvA/fr1K/S1B+U5FaKcpICsjEhU+x/5tNNOK/TXy+jRowt3f+qBD9WJP2T77bdfoU2IpICsjCMQ0TocdthhhTYhJCCiJiQgIoYERNSEBETEkICImpCAiBgSEFETEhARIykgeP8rIj5xNwZlLXzyySeFNuLHQZi790mBF3D7thR4NsW3pSjz5Xxhvs/jP1vZfP13VDYH/x2V+ZZt0+PnWwbn23tF5nwhLEkBEW0oDkSINBKQKkhAhEgjAamCBESINBKQKkhAhEgjAalCNQFBLg/f1orgorlvE6IaEpAqlAkI0g7gyV8sIycrsevaBEoEPkhbYNtiaQo4hm+rFf/kcxkd2Y7oukhAqlC2Y/k+X08B69u3b3itp+/z1DpmDL63txaQ9CiWFEqIMiQgVSjbgX2frV9xxRWB2KkB/VjibXQzZ84My8jihjgN+/5gnCadcsop0XFovg9YAYEhPwlsjTXWyNv5ak6kYES+Wj+GEGVIQKqQ2jljfb6egmaDsyggCNzC0Yn39WMAiArxfcALiC2RbhFJo//zn//kPkzhKEStSECqkNp5Y32+noJ+9p0yFBBw22235T4wZkvzIHsb8X2gTEDmzJkTllnfaaedGpJDRXQtJCBV4A4Ww/aNGTMm1FF6Pw/XY4nXWSIzPcrFixdnPXv2LPiwbA+4WIv5IFkTbOedd64Y79JLL83rOBrhi9CFqBUJSBXKdlzkWN1///1zP5r389AH76/B9Qhr06ZNCyWOQqwvy/ZAW7JkSRAn2KBBg/I+bHv+/Pl1jy+EBKQK2rGESCMBqYIERIg0EhAhRN1IQIQQdSMBEULUjQSkBGu+TwhRIiB46/0rr7wSbvOhrAW8c9a3ET8OIi69Twq8ZNu3pXjzzTcLbSmq+dLwzIrvs/jPVjZf/x2VzcF/R2W+Zdv0+PmWwfki0Mz/RoRICgiSKtebPzOGH8fn+yyjPfk+y/KGeqr5zps3LwgIHjLzfRb/2crm67+jsjn476jMt2ybHj/fMjhfJVUWMUoFxLd1RXT60oYERMSQgFTh2WefLbR1RSQgIoYERNSEBETESAoIntb0baLrMm7cuEKbEEkB0RGIsOgIRMRoqoDYC5DevA8eLff5K2jrr79+wd9vx9o333wTbfeWGi82LuoLFiwIy8i/8eijj+Z9W265ZcU2UX7xxRdh+d13363w9duw2/n2229zH2wLJW6fwpjzg2a3RV9rfhsdRQIiYqwUAUGeCTy67n/YL774Yvb888+HZS8gdv1qbbadZttssh6/vq972N+jR4+KHKYQBS5DQPw2kV8j5htj0qRJ+TJs9OjRFaJgfQ8//PDs8ssvr8m3kUhARIymC8huu+0WfuTTp08P9fHjxwfYjyQ3WK4mIFwvtZOwHTZhwoSKNi8gfg5+rNi4yB2KxDxshyhwHAgItjl8+PDc334W6+vHB++//37oO+igg0JiIVhKFKyAxHzLttMRJCAiRlMFBKn4cAi/bNmy7NBDDy3sDKxfc801VQWkrM22s0QQFpe9gMTWS8H+f/7zn9nBBx8c6jB/BEJf+u+44455f3uOQCAKONKxonDSSSfl43oB8b5+7EYhARExmiogN998c8VO5X/gixYtChGUsEYLCA3LjRAQZB778MMP87aYgDzwwAO5PwSM/e0VEG4jVnoBifk0AwmIiNFUAcGPnYY6DDk6mTcUafbYDgGxOTzZ7seMtdl8pOzHe0647AXEzoF1bpN9u+66ayHPKQxHFjCIAn0pIHZ+sAEDBuQXUe02PXjGBX1nnnlmVBQgXqwjjSKuHWE55lu2nY4gARExmiogqyP77LNPoS3FAQccUGirh/Zss1lIQEQMCYioCQmIiJEUEEWiCosiUUWMpIDoCERYdAQiYkhARE1IQEQMCYioCQmIiCEBETUhARExJCCiJiQgIoYERNSEBETEkICImpCAiBgSEFETEhARQwIiakICImIkBeSRRx4ptImuC3Kd+DYhkgKiI5DVD5sasr3oCETEaLqA3Hfffdmnn35aaO8ofIQ9RbX+RlDvNmbPnh3Wveeeewp9oN5xPX6cgQMHFnxqRQIiYjRdQGisI7UhXq3IOhLvMJEQTpsuu+yysHzbbbeFcuLEiaHcc889sy+//DIs77XXXmFM5Mbw2wPMHMY6Xs/IcTbccMPsq6++ypP4XH311SEFIJP0PPHEE9njjz8elpHPBO+Rpe9DDz2UPfbYY2EZ27Zz6NWrV0iOxG2iHQLBsTx2fvhszO3hxwWYL5dfffXVkF6R9bvuuit8Pizjs+A9tlj239Huu+9ekbgI8+U2N9988+y8887L6zEkICJGQwQEZn/Uvo87C45GkGDZ9qG88sorw05w4IEHZv/5z3+yHXbYIe9juWTJklCec845Fe0xYEwQhHSJ1t+X2Dnx7ttjjz02GzVqVLbOOuuEerdu3Qq+mDv6kaLRz8H7ssRnsXPz/gCf7dxzz41+Njvepptumm277bbZX//610I/gCj4dew2jz/++MJ6MIhNnz59whysv0UCImI0TECw0/n2rbfeOvT9+OOPuZ9fzy8jExiOFlhnOWLEiFDeeuuthXU9MCQ5PvHEE/NM6n48lva/O3bkn376KYAdhkdKdp3FixcXxgD+tQ62L4btL/tsMM4p9ki99/3hhx/yNtsHrIDY+UJA/LgeCYiI0RABSYG3ySPjOA7t8d+b7zYh/sePcuTIkdmpp55a+C9ftpN5YNgm3rOCQ37r70srIC+88ELFOFb4hgwZUpHa0JaxNtsXw/aXfTa7jFMqlGussUa0n6d4bLN9oOwIxPrFkICIGE0VEPsD/uijj/I2tn///fd5HYfftu+mm26qqPud7I477sj7LHfffXc2bNiwiu3bcfjCJ9atgHhfa2uuuWZFPeX7xhtvVGw7Bo1Jmv1nw1ET18c1GJrfpt+ONdTtd2SNeV1hmK8ERNRLUwWkMwFDiWsdtl4Gc5HW4rsy4ZHIykQCImJ0CQGBMUUjjRcsy6DFru+sKmi+vdlIQESMpIAoElVYtttuu0KbEEkB6SxHIPZlU4jv8P3NoG/fvoW2VgcXp0855ZRCe4qORK2KrkNTBQQvVoLZwLH2Yg/X33vvvUJ/GXjvLuaAF12357D/lltuKbRVA8YIU9/Hflu3sRwdwY9bRnt8OxK1KroODRGQzz77rNAGcAsVb1Vj3Rrqv/32W1jGS6XxJjncdmUfXshtfe0ysL5vvfVWoZ+3gXkb188BYoQgs+OOO67CD8Y32dGef/75ijrH9uP60i/7+r///e+KOu70pNbFd+S3yX58fuvr5+vnCCCqtq3Ml7bffvsVti+6Ng0REFgsEhV3MWAXXHBB7mdLCAjrEJA777wz+/zzz6O+frlWX86BF0IZC8F+BGihRDg317UCwhJRoBAtHDnUIiAA3wmibH07sEcgCO/H/L7++uuCL5exbbs+2GWXXcJta79tuz4iZ4Fv9770IbGYERtFLARomICU3amYMWNG7ocSz2+wzihLCAja8CzMFltskfuy9MvVfP1dFutDYx3vprW+MQFBFOigQYNCPSUg1113XUUdUau8GM2xiBUQfgcUM+vLZb8+wDwQcet9bIk5QGj8GIhYPfroo/O/M439VkAY3brBBhsU5iC6Ng0RkBR4tgXlJptsEkr+QH/99ddQMogL/Y0UED5cZueAZ2ysD0s87ObHjQlIz549w1PFiMFICYit4yIkXhaeEhArNhdeeGEoN9poo4KvnYNd37bh5d3ed+jQoWEZF4QpIN999110fYLgPS5bAQF4CHHBggUVbUI0VUDwRC0NdWu+7gXk2Wefzfu8L8enr48utT7V5rDeeuvly7b/wQcfzNttCatFQOhnBcT6wCh0NB9277ed2iYesPO+NnKWAnLooYfmPtbf+qK+77775nUbtQoR9XMQXZumCogH5tsagY0uxbUMPJLvfRrBxhtvHI5A7r///kJfqwHROP/88wvtQrSHpIB05NZriptvvrnQ1ggQK4LTBd/eaJBv4+KLLy60tyL2dKUWdAdGxEgKiCJRhUWh7CJGUkAadQqD8+65c+cW2j283erbCY4wOnIEkxob4zbq6MXfCq2VardH2zO/1OfsKBIQEaPpAgKr9WgGV/p9G8EdANxJ8bdnayW1YyF61N+dqBfGpbQX3kVJkZp7jPZG69aKBETEaIiApCJRkctip512yuu8C2ADyGC9e/cO9TIBOeSQQ0Jp71TAsHzjjTdW1JHECBaL7IzBfKjMI0pf5ghl3UbO+nGt4cEzGsWJZpf9OLFnVTbbbLOQr5R1mp0Xr2fwblTMFyIOY97WM888s6K/GhIQEaMhAgL7xz/+EW1Hif+KW265ZV5HYBJ9kOyX7VZA8PAXQR2xIzBkBkN93XXXDQmEt9pqq3x9u12kRoT5mI4YVkBQ9ujRo2Id2B577BHEi+NiXv7Ug0cg9slVGm6l+ihYlmVHIPyucGuVgsNTJStOdntcvv322wvtLCEgfltlSEBEjIYJSCwSlfESCJrq169f/uO1gU82+5YVEGuo8wiEdRp2TNyOhDHzOoyRnUyjyPVieAGxc0B5xRVXhGAvOy77mewZlAmIX8+WZQICQ7TpvHnzCo8L4Onka6+9Nh/Hjmm3HdumBEQ0goYISIqjjjoqe/fdd8OyFRCW3HFZL8MKCKMscUoBAbGnKrZEZCcywVfbRkpAcHTE5MOIL7GRs/Sx41IwvYDwlM2vw5Kh/TGsL9MM4DUQtn/s2LEFf0JRtuOglICIRtBUAQEPP/xw/qNFMmAYHgBDHbZ06dKKyE4kMn766acL48AWLVpUUce1Abw2AadIMDzbgb4DDjgg1E8//fTcl9nZPTQs9+/fP9rPZV5rwV0RnI7AcGTA/gceeCC04bTKr0+zbQzpB/gOkEXebvuII47IUwvYdW1IOdvtNthml7fffvuwzOd5Tj755IptVUMCImI0XUDE6oEERMRICkgzIlFF61L20inRdUkKSK2xG6JrMHz48EKbEEkBacQpDM/fcb3A3/L04CIpb9nGKFuf0aTtidisFbwL94Ybbii0t4dqUbZln62zoFMYEaOpAgLDTg3r3r17od9STUDKbnWCsh20XmCIN+Fdn45QNr9qn60zIAERMRoiIKlIVGsQENxxgaFEP26LYl0YBQSBU8iHijsiNDtWLFqT/Vz2UZaxZR8N68fzY1pfxrzMmjUr1Pfee++wTTzmz3Vo/haz7eu9IgKXxs8Goy8jSLlNmwt2ZSIBETEaIiCwVCQqbsvize88AmEkJ5YhIMz+DQHB7Vub2wMxHryYW+2/tN2pbIzDtGnT8nF8LAoiO3FrNvUQnB0Tt2b57lw7ht2mvf2MW7D2s1pfYCNwyz6bXx+vAEW5sl+7IAERMRoiIHjHrW8DMO6cEBDY2muvnf/3t++lhYCg7qM1SdlO5v2tgOD5kJgfDEc6xxxzTGEs7wsQP4G8qLbdXmjGNpn5K4Ydy84BZdln874Emdi8bzORgIgYDRGQFPZHTwGx7V5AcArjfQiiNZERzG8jti0rID5xjh0fkZ14ubSN7Iz5IqIVQogExba9TEB8nlP7xK+dA8paI1FtuwREdAZWmoAgozff9cK30rMEuFNxwgknVKxHow92Qh+tGduWj7K04/gSIlaWLBjGd6jgYTquB6ZMmZIvY5uIimWdTwQzGhbgdA4l3tviI3AZiYpTLhraGUFq5wRsOP3KQAIiYjRVQMTqgwRExEgKiCJRhUWRqCJGUkB0BCIsOgIRMZoqIMimVWuEaLVoTVCtP+Xn62VgrpgLl1PzZ3vsCd7ORHs+exkSEBGjqQKCOIhJkyYV2lOUpTRsD36nsW+BqwYtNZZvT/WvbkhARIyGCAiMaQAtEBDcjRg/fnyof/DBB7k/S2T7ev3110PdCgjuUiBRDn0hAnZnpXEZ2bps/frrr89D0P07a/Fibvp6kLjZ9qX82G5LvCnP13FXZdSoUeG5INtHQ/IhvJUPiZdgyFmKLPYw+iI1IYPU8DY73r3Bd2TfjYvvkqBuvzOYnwOuc7GO5XvuuafwOYkERMRomIDEIlEZicmsXvR96KGH8mVb+iMQG8lp/QAiMrFjMSLTRnaytCkV7RiI17BjWSA6ti/lZy02rv/MKLljUyxgPnsZzEbgwlj6nKgAmdLoE8OuX1Yy21kKCYiI0RABSUWixk5hYHyugzsZf8Q+J6qNWrV+JPVybV96AbFjWM4444zQb31S/mxn+dFHH1X04yjH+yIxMko+QwOLCUhqO4ij8X0QTp8y0fvUUvIdwn59IgERMRoiICkgIG+++WY2ZsyYIAZeMGB4xsRGaU6fPj1/ZgUvjaYvA6pQ0tcKCJ49oS8ML4XG4T3qSD6MV1JiDjC8XgKP6fv5cn2ABM2YNwxlyhfZ5jnP3r17V7wwG58NpzDYOXfeeed8nTIBwcOEV111Vf4KTa7DcvLkyblYwfDaDPYBBKkxIpbfGY7WYHYOtuzWrVt4cfaXX36Zj+ORgIgYTRUQPERHwzUS/mixg6DEjsA2wpyoPmrVGn2RExURmYzsZJ/3YxvuruCUB4anWv187Tp8jQStzBfRrMzD+tprr4W20047LdRHjBiR+/OpZXw+Wnvzp8IYOeu/IwAxtuvC8N34nKjWh7lqbY5WjwRExGiqgFSjWW9RE41HAiJiJAVkzpw5hTbRdeGTyEJYkgKyMo5AROugIxARQwIiakICImJIQERNSEBEDAmIqAkJiIhRKiCvvPJKNn/+/FDWAm4h+jbix0G8hPdJgZdW+7YUiDvxbSnKfP18y/C+ZfP131HZHPx3VOZbtk2Pn28ZnK8ERMRICshxxx2XTZ06NYRUo6wF/OB9G/Hj4PkX75MCz4f4thRPPfVUoS1FmS/nC/N9Hv/Zyubrv6OyOfjvqMy3bJseP98yOF8EyfnfiBBJARFtMOBKCFFEAlIFCYgQaSQgVZCACJFGAlIFCYgQaSQgVZCACJFGAlIFCYgQaSQgVZCACJFGAlIFCYgQaSQgVZCACJFGAlIFCYgQaSQgVZCACJFGAlIFCYgQaSQgVZCACJFGAlIFCYgQaSQgQoi6kYAIIepGApIAL3zCi6+I7xdCSEBKseb7hBAlAjJy5Mi682fG8OP4fJ9ltCffZ1neUE81X9ovv/xS6LP4z1Y2X/8dlc3Bf0dlvmXb9Pj5lsH54h28/jciRFJAlJX9D9nQoUN19LECJVUWMSQgVZCAtCEBETEkIFV49tlnC21dEQmIiCEBETUhARExkgIyZ86cQpvouowbN67QJkRSQHQEIiw6AhExOq2AwGbPnh1A/bXXXgvl119/Hcr33nsv9B199NHZo48+mk2fPj374Ycf8nVRog6fZcuWhXLmzJmh5Nj0/eabbyrWAxtuuGF0Tr5+2mmnhWVsw/r8+OOPYRuPPfZYaPvXv/5VWL+VkICIGJ1aQHz91FNPzeubb755qS9KCgqEI9a/zTbbhPgJLA8bNiy0jx49OtRrEZDvv/8+++mnnyr6WJ80aVJhvXnz5hXGbBUkICJGpxYQGuo+JoPWs2fPinb2oawmIH/729+yM888MyzjvbM01GsRkF69euVteHes7afdcccdodx///0r+lsNCYiI0akFxNdtWyOOQEaNGpWdd955Yfm+++4L7djhsbNUE5DJkydnEyZMqGizy/4IZPjw4RX9rYYERMRoKQHp379/1r1791CvRUB4epISkAEDBuTXVs4///y8HVZNQGDvvPNO9u9//zva7wUE5eLFiwtjtgoSEBGjUwsI7Zprrqlot/333ntvtu++++Z120cRsAJizdb92CkBscZ2HF3Y9ct8ceTix20FJCAiRqcVENG5kICIGBIQURMSEBEjKSCPPPJIoU10XXiaJoQlKSDtOQLp1q1boW1lc/DBBxfaOhPrr79+ttZaaxXaVyaYg28j9jpNDB2BiBgNERD++HbbbbdCpGez8D94RKZ6n1qgHXPMMYW+RjJw4MBwF8m3dxT/PZSBOfg2wkjaFBIQEaOhAhKr0xCotXTp0rCM0vYddNBBFXUse9+vvvoq1KdNmxbCx63vGWeckS8DhKazvtdee1X4ethuSxjmy3Fwixd9U6dOzfv9fBG6DpsxY0ahj3X/OX19/PjxhfnZucWAvfXWWxV+tuSy/46sob7ffvtll1xySWF8IgERMVaKgKDEf7+TTz65oo3lt99+GwK6Lr744ny9lC9SLfpt+DqXp0yZEgSkT58+BX/rO2TIkPxWL/0wXy778sorrwzpBrHMeA/2YVsofczH8ccfXyEYKPG5Ud5www0hzL29ArLLLrtkd999d2F+sE033TRE6Z5zzjm5P+bgx7C8/fbbhTYiARExVpqAAOwwOFRm28cff1zhA1uyZEnUd+LEiclt+Lp9OA4C4vv9emPHjq06ju+D4bkXPvvCU7dDDjkk77f+MQGx/bvuumtUQBYuXBj8UPo+fD82GtaWF110UcG/TEDWXXfd7Jlnnim0EwmIiLFSBcT+wFF6AYn5+HKLLbYorOPrXH7hhRdqEpBUncu+xEN4v/32W2Esv/5NN90UHtLDcpmAQMBeeumlqID4MWPteBrZj9u3b9+wvOeee+b+XkA23njjfPnqq68OpzF+G0QCImI0REB+/fXXirr9wftlGupWQPiflH3WbB3XQFDnQ2plvrg71FEBgb3xxhuhjqdvaQipp1nfG2+8saKOZRspu+OOO+bttoSlBCR1S53rb7vtthXjsD22DMMcYv1+fIsERMRoiICIjoOjpX79+hXaVxZ4dYNvs0hARAwJSCfAHgl0ViQgIkZSQFKHzaJrokhUESMpIDoCERYdgYgYEhBRExIQEUMCImpCAiJiSEBETUhARIxSAZHJaBIQESMpIEIIUQ0JiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6kYAIIepGAiKEqBsJiBCibiQgQoi6+f8W0134EkzjugAAAABJRU5ErkJggg==>

[image2]: <data:image/png;base64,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b/bdpqmqqKhw77NixQrn9DPOcE459VTnxJNOSo9fvXp1g9tv2bLFicViLXqMxsp03m6ddtpp7nWZpnf81q1bffdpSREOWi+TYPDmm2/62qReeuklX1tjNXzECF/bG2+84f54kG6XWrhwobudrl271jdO10svv+xra6weevjhBtdle7T7kOwL+vbekv1Gt7W0CAiIDMJB27U2HJx2+unp67bjHjhwoFNlOt2DO3Z0ry948UX34HrNtdemb7t23br0ZRsO7rvvPmf69OnOEUce6R4wvY/1+uuvpy/bDn3lypXp6/LhNTm42l/Q27FjhzuNI486qsF0li5d6g7lILtx40b3Nh0OPtidxoUXXZQOBwsWLHDaee6XaREOWieTYCBlw4Gs3/UbNji3jRzpXHfdde56nDNnjjvuiSefdEpLS93L5eXlzvbt252uXbva9dNg2zr+hBPS26lM0/tYcl/vNitVVlbmjBs3Lj1eQmu//v0d+Ulnme4jjzzijpv/wgvp/cEO5fZPmnmT2/Xq1Ss9Tb2t39i3b3q7POTQQ50N5nnOnDnTOfa449K3veTSS51du3Y55513nnv92eeeazI4NVYT+SVFRAHhoO1aGw7klb90uIcedliDV/VnmA5fDqTLly93zjr7bPdA571vly5dnF2mg77cDG04kIOndNLz5893+vbr5xx2+OHp219wwQXugfFac7AefeedTrv27Z2dO3e6424ZNswdyjTW1YcO6RBkqN+/tp3DBRdemL4+0BzYT60/kyDhQObbG3paUoSD1sn0mwnecCBD6ZxlaLc9Wd/SocplCY92/UtHWr9+GkxPftVy2rRp7jYl299ll1+eHqdva4Pj9d26ufez07Tb4Zo1a9zhnWZa9j5LlixxbrjhBscbfqY9+miD6crjyD60aNEi9/qMxx5zh8uWLXPvJ/uB/T8JO52hN93kDmV/ue2229z5kes2/DZXEojMsumk1wMQKoSDtmttOGjszIF9ZW9Pgcr1pl4ZyoHRhgO5vUxz27Zt7jg56Onb24O97STs0B7I7cGxqXAg4+VV29FHH93gflIy/9IBnHTyya0+fUs4aL0bunf3LU9dOhzY63bbk/UpwdHe3q5/6fjteO/0bND0TtOW3McbWuw0rrjySueYY49NhwN7PxsOnjav8r3T6Wxe3XvfvmosHHive8PBuZ06uePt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>