import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, X } from 'lucide-react';
import { safetyNudgeService } from '../../services/api';

// ─── SafetyNudgeBanner ────────────────────────────────────────────────────────
const SafetyNudgeBanner = ({ transactionContext, isVisible = true }) => {
  const [nudge, setNudge]         = useState('');
  const [dismissed, setDismissed] = useState(false);

  // ── Fetch logic (unchanged) ─────────────────────────────────────────────
  useEffect(() => {
    if (!isVisible || dismissed || !transactionContext) return;

    const fetchNudge = async () => {
      try {
        const response = await safetyNudgeService.getSafetyNudge(transactionContext);
        if (response.data?.nudge) {
          setNudge(response.data.nudge);
        }
      } catch (error) {
        console.warn('Safety nudge failed', error);
      }
    };

    fetchNudge();
  }, [transactionContext, isVisible, dismissed]);

  const shouldShow = isVisible && !dismissed && !!nudge;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.99 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="flex items-start gap-3 rounded-xl border px-4 py-3"
          style={{
            backgroundColor: '#fef9ec',
            borderColor: '#fde68a',
          }}
        >
          {/* Icon */}
          <div
            className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: '#fef3c7' }}
          >
            <Lightbulb size={14} strokeWidth={2} style={{ color: '#b45309' }} />
          </div>

          {/* Message */}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: '#92400e' }}>
              Heads up
            </p>
            <p className="text-sm leading-snug" style={{ color: '#78350f' }}>
              {nudge}
            </p>
          </div>

          {/* Dismiss */}
          <button
            onClick={() => setDismissed(true)}
            className="flex-shrink-0 flex items-center justify-center h-6 w-6 rounded-md transition-colors"
            style={{ color: '#b45309' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fde68a')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            aria-label="Dismiss"
          >
            <X size={13} strokeWidth={2.5} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SafetyNudgeBanner;