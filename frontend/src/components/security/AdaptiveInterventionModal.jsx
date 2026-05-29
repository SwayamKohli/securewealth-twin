import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert,
  Phone,
  PauseCircle,
  ArrowRight,
  X,
  Info,
  Clock,
  Banknote,
} from 'lucide-react';
import { securityService } from '../../services/api';
import SafetyNudgeBanner from './SafetyNudgeBanner';

// ─── Anomaly label map — human readable, no technical strings ─────────────────
const ANOMALY_LABELS = {
  round_number_night_owl:      'Unusual timing and round amount detected',
  otp_distress:                'OTP entry was unusually fast',
  new_beneficiary_high_amount: 'First-time recipient with a high transfer amount',
  legitimate_urgent_withdrawal:'Urgent withdrawal pattern — fast-track available',
  unusual_activity:            'Activity differs slightly from your usual pattern',
};

// ─── Action button ────────────────────────────────────────────────────────────
const ActionButton = ({ onClick, disabled, icon: Icon, label, variant }) => {
  const styles = {
    primary:   { bg: '#9b1c1c', text: '#ffffff', border: '#9b1c1c' },
    secondary: { bg: '#fffbeb', text: '#78350f', border: '#fde68a' },
    ghost:     { bg: '#f7f5f2', text: '#4b5563', border: '#e2ddd8' },
  }[variant] || {};

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-opacity disabled:opacity-40"
      style={{
        backgroundColor: styles.bg,
        color:           styles.text,
        borderColor:     styles.border,
      }}
    >
      {Icon && <Icon size={15} strokeWidth={2} />}
      {label}
    </motion.button>
  );
};

// ─── AdaptiveInterventionModal ────────────────────────────────────────────────
const AdaptiveInterventionModal = ({
  isOpen,
  onClose,
  onCallSupport,
  onPauseTransaction,
  onProceedAnyway,
  riskContext,
  transactionData,
  deviceContext,
  behavioralData,
  onDecisionUpdate,
  explanationText = '',
}) => {
  const {
    amount      = '₹0',
    time        = '--:--',
    anomalyType = 'unusual_activity',
  } = riskContext || {};

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Proceed logic (unchanged) ───────────────────────────────────────────
  const handleProceedAnyway = async () => {
    setIsSubmitting(true);
    try {
      const response = await securityService.assessTransaction({
        ...transactionData,
        fastTrackOverride: { reasonCode: 'LEGITIMATE_URGENT_WITHDRAWAL' },
      });
      onDecisionUpdate?.(response.data);
      onProceedAnyway?.(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const anomalyLabel = ANOMALY_LABELS[anomalyType] || ANOMALY_LABELS.unusual_activity;
  const explanation  = explanationText || anomalyLabel;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ── Backdrop ── */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50"
            style={{ backgroundColor: 'rgba(28, 25, 23, 0.5)' }}
            onClick={onClose}
          />

          {/* ── Modal ── */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{ opacity: 0,    y: 16,  scale: 0.97 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-md rounded-2xl border shadow-2xl pointer-events-auto overflow-hidden"
              style={{ backgroundColor: '#ffffff', borderColor: '#ede9e3' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* ── Amber top accent bar ── */}
              <div className="h-1 w-full" style={{ backgroundColor: '#f59e0b' }} />

              <div className="px-6 py-5 space-y-5">

                {/* ── Header ── */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: '#fff7ed', border: '1px solid #fed7aa' }}
                    >
                      <ShieldAlert size={18} strokeWidth={2} style={{ color: '#b45309' }} />
                    </div>
                    <div>
                      <h3
                        className="text-sm font-semibold leading-none"
                        style={{ color: '#1c1917' }}
                      >
                        This looks slightly unusual
                      </h3>
                      <p className="mt-1 text-xs" style={{ color: '#a8977a' }}>
                        Your session remains protected.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={onClose}
                    className="flex-shrink-0 flex items-center justify-center h-7 w-7 rounded-lg transition-colors"
                    style={{ color: '#a8977a' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f7f5f2')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    aria-label="Dismiss"
                  >
                    <X size={15} strokeWidth={2.5} />
                  </button>
                </div>

                {/* ── Transaction summary ── */}
                <div
                  className="rounded-xl border px-4 py-3 grid grid-cols-2 gap-3"
                  style={{ backgroundColor: '#faf9f7', borderColor: '#ede9e3' }}
                >
                  <div className="flex items-center gap-2">
                    <Banknote size={14} strokeWidth={1.8} style={{ color: '#c4b89a' }} />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: '#a8977a' }}>
                        Amount
                      </p>
                      <p className="text-sm font-semibold tabular-nums" style={{ color: '#1c1917' }}>
                        {amount}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} strokeWidth={1.8} style={{ color: '#c4b89a' }} />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: '#a8977a' }}>
                        Time
                      </p>
                      <p className="text-sm font-semibold" style={{ color: '#1c1917' }}>
                        {time}
                      </p>
                    </div>
                  </div>
                </div>

                {/* ── Explanation (AI explainability) ── */}
                <div
                  className="flex items-start gap-2.5 rounded-xl border px-4 py-3"
                  style={{ backgroundColor: '#fef9ec', borderColor: '#fde68a' }}
                >
                  <Info size={14} strokeWidth={2} style={{ color: '#b45309', flexShrink: 0, marginTop: '1px' }} />
                  <p className="text-xs leading-snug" style={{ color: '#78350f' }}>
                    {explanation}
                  </p>
                </div>

                {/* ── Safety nudge ── */}
                {transactionData?.amount && (
                  <SafetyNudgeBanner
                    transactionContext={{
                      amount:  transactionData.amount,
                      payeeId: transactionData.payeeId,
                    }}
                    isVisible={true}
                  />
                )}

                {/* ── Divider ── */}
                <div className="border-t" style={{ borderColor: '#f0ede8' }} />

                {/* ── Action row ── */}
                <div>
                  <p className="text-xs mb-3" style={{ color: '#a8977a' }}>
                    Would you like to verify quickly, or continue?
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <ActionButton
                      onClick={onCallSupport}
                      icon={Phone}
                      label="Call Support"
                      variant="primary"
                    />
                    <ActionButton
                      onClick={onPauseTransaction}
                      icon={PauseCircle}
                      label="Pause Transaction"
                      variant="secondary"
                    />
                    <ActionButton
                      onClick={handleProceedAnyway}
                      disabled={isSubmitting}
                      icon={isSubmitting ? null : ArrowRight}
                      label={isSubmitting ? 'Verifying…' : 'Proceed Anyway'}
                      variant="ghost"
                    />
                  </div>
                </div>

                {/* ── Compliance note ── */}
                <p className="text-[10px] text-center" style={{ color: '#c4b89a' }}>
                  Simulation only — Not financial advice. Proceeding is your choice.
                </p>

              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AdaptiveInterventionModal;