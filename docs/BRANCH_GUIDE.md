# Branch to Folder Mapping Guide

## Project Structure & Ownership

### Swayam - Frontend Lead
**Branch:** `feature/swayam-frontend`
**Folder:** `frontend/`
**Responsibilities:**
- React UI components and pages
- Interactive tutorial/onboarding flow
- Security UI (alerts, modals, panic mode)
- Multi-lingual support (i18n)
- Demo mode toggle for judges
- API integration with backend

---

### Mahak - Backend Lead
**Branch:** `feature/mahak-backend`
**Folder:** `backend/`
**Responsibilities:**
- Node.js/Express API server
- Database models (PostgreSQL + MongoDB)
- Mock APIs for CBS, Account Aggregator
- API Gateway and routing
- Circuit breaker implementation
- Docker containerization

---

### Vishwas - Security Architect
**Branch:** `feature/vishwas-security`
**Folder:** `security/`
**Responsibilities:**
- Security architecture design
- Risk scoring model and thresholds
- Crypto-agility framework design
- Compliance mapping
- Security parameter research

---

### Aayat - Security Engineer
**Branch:** `feature/aayat-security`
**Folder:** `security/`
**Responsibilities:**
- Device fingerprinting implementation
- SIM binding validation
- Device health check logic
- Security middleware/interception layer
- Audit logging implementation

---

### Ayush - Wealth Brain Engineer
**Branch:** `feature/ayush-ai`
**Folder:** `ai-ml/wealth-brain/` and `ai-ml/anomaly-detection/`
**Responsibilities:**
- Fraud data research and generation
- Anomaly detection models
- Wealth recommendation logic
- Financial health scoring
- Spending pattern analysis

---

### Archit - Gen AI Engineer
**Branch:** `feature/archit-genai`
**Folder:** `ai-ml/gen-ai/` and `ai-ml/phishing-detection/`
**Responsibilities:**
- Explainable security text generation
- Phishing detection NLP model
- Compliance guardrails for AI outputs
- Dynamic safety nudges
- Prompt engineering

---

## Workflow

1. **Checkout your branch:**
   ```bash
   git checkout feature/YOUR-NAME
    ```
2. Make changes in your assigned folder only
3. Commit and push:
    ```bash
    git add .
    git commit -m "Your descriptive commit message"
    git push origin feature/YOUR-NAME
    ```
4. Create Pull Request to merge into develop branch
5. Wait for review from Swayam or team lead
6. Merge after approval

---

##  Shared Folders (Collaborative)

    config/ - All members can contribute
    docs/ - All members can contribute
    scripts/ - All members can contribute

DO NOT modify other team members' folders directly