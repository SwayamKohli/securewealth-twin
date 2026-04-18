## 1. The Problem

Standard fraud detection fails in one of two directions. Static rules miss sophisticated attacks.
Black-box ML blocks legitimate transfers and can't explain why. Neither works for a wealth
management context where a ₹2L business transfer and a midnight drainer look similar on paper.

The goal here was to build something that could tell the difference — not just flag anomalies,
but understand intent.

---

## 2. Data Synthesis

We generated 10,000 synthetic transactions across three user personas (Student, Salaried, Business)
with a 10% fraud rate. Three attack types were modelled:

- **Midnight Drainer** — high-value round-number transfers between 11pm and 5am from a new device
- **Coerced OTP** — victim on a call with the fraudster, OTP entered in under 2 seconds
- **Account Takeover** — early-morning access from an unrecognized device

### Behavioral baselines used

**Night Owl Window (11pm–6am):** UPI fraud in India disproportionately hits this window.
Unattended devices, no branch support, slower dispute resolution.

**OTP entry latency < 2.5s:** A 6-digit OTP entered in under 2.5 seconds is either a script
or someone being rushed. Normal users take 4–8 seconds.

**Round number transactions:** Real consumer spending has noise — ₹1,847, ₹3,299. Fraud
"account pulls" move in clean blocks: ₹10,000, ₹50,000. The rounding is a tell.

---

## 3. Baseline Evaluation (Sandbox)

Before building the hybrid, we ran standard unsupervised algorithms to understand where each
one breaks down.

| Algorithm | Precision | Recall | Verdict |
|---|---|---|---|
| Z-Score (1D) | 0.63 | 0.21 | Blind to context. Misses most fraud. |
| One-Class SVM | 0.56 | 0.84 | Too many false positives to be usable. |
| Isolation Forest | 0.59 | 0.88 | Strong signal, but no explainability. |
| Sandbox Hybrid | 0.98 | 0.78 | Good baseline, but trained and tested on same data. |

Z-Score only sees amount — a business owner wiring ₹1.5L looks like fraud even if everything
else is normal. OCSVM draws a rigid boundary around "normal" spending, but financial behavior
is noisy enough that it ends up flagging too much. IF is the most promising but tells you
nothing about *why* something is suspicious.

The sandbox hybrid looked good at 0.98 precision but the 0.78 recall was a problem — and
the whole evaluation was contaminated by data leakage anyway.

### Two engineering problems we found

**Data leakage:** The model was evaluated on the same data it trained on. Every anomaly it
was asked to catch, it had already seen. The numbers were meaningless.

**Masking effect:** Training an anomaly detector on data that's already 10% fraud stretches
its idea of "normal." Subtle attacks start blending in. The fix is to train only on clean data.

---

## 4. The Production Pipeline

Three changes to make the evaluation honest:

1. **80/20 train/test split** — test set locked away until final eval, never used in training
2. **Z-score sanitization on the training set** — strip obvious 1D outliers before IF sees the data
3. **Novelty detection with `contamination='auto'`** — since we've already cleaned the training set,
   we don't tell IF to expect a fixed fraud rate. It learns what clean looks like and flags deviation.

---

## 5. The SURAKSHA Hybrid Engine

The IF anomaly score doesn't run parallel to the rule engine — it feeds into it as a weighted input.
Hard rules catch the obvious patterns. IF catches what slips through.

**Risk weight breakdown:**
- Behavioral signals (night window + OTP speed): up to 50 points
- Device trust (new device): 30 points
- Amount deviation (z-score > 2.5): 15 points
- IF anomaly score: up to 30 points

**Action thresholds:**
- ≤ 35: ALLOW
- 36–75: CHALLENGE (FaceID / 2FA)
- > 75: BLOCK

Every flag comes with a reason string. No black box — every decision can be shown to the user
and logged for compliance.

---

## 6. Results (Unseen Test Data)

Final evaluation on 2,000 transactions the model had never seen:

| Metric | Score |
|---|---|
| Recall (fraud) | 1.00 |
| Precision (fraud) | 0.85 |
| Overall accuracy | 0.98 |
| Macro F1 | 0.92 |

**Recall of 1.00** — every fraudulent transaction in the test set was caught. The combination
of hard behavioral rules and IF as a safety net created no gaps.

**Precision of 0.85** — 15% of flags are false positives. In practice this means a legitimate
user occasionally gets a biometric challenge on a suspicious-looking transfer. Annoying but
acceptable; missing fraud isn't.

**0.92 Macro F1** — the sanitization step, not the model choice, drove this. Clean training
data matters more than algorithm selection when the features are well-designed.

---

## 7. Honest Caveats

The 1.00 recall is real but it's on synthetic data where each fraud type has a clean, loud signal
by design. Real fraud is messier. A coerced victim might take 3.5 seconds on OTP. A midnight
drainer might use a known device after SIM swap.

The architecture handles this in two ways. First, the IF component catches multi-dimensional
weirdness even when individual rule signals are absent. Second, the plan for Phase 2 is to
replace fixed thresholds (the 2.5s OTP cutoff, the 11pm window) with per-user adaptive baselines
trained on individual transaction history. Someone who always transacts at 1am shouldn't be
flagged for it.

Monthly retraining on fresh sanitized data keeps the detection threshold calibrated as patterns
evolve.

---

## 8. What's Next (Phase 2)

- Per-user behavioral baselines replacing global thresholds
- Velocity features: multiple transactions in a short window, even if each looks clean individually
- Graph signals: is the recipient new to the entire network, or just new to this user?
- FastAPI integration for <200ms inference latency
- Feedback loop: confirmed fraud cases feed back into retraining