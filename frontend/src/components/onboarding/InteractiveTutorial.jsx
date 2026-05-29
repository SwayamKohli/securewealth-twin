import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Eye,
  Hand,
  Zap,
  ArrowLeft,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';

// ─── Slide definitions ────────────────────────────────────────────────────────
const SLIDES = [
  {
    icon: ShieldCheck,
    iconBg:    '#fff5f5',
    iconColor: '#9b1c1c',
    title: 'Welcome to SecureWealth Twin',
    body: "We don't just secure your account — we understand what you're trying to do. Our system detects unusual patterns like round-number transfers, late-night activity, or rushed actions, so you're protected without friction.",
  },
  {
    icon: Eye,
    iconBg:    '#fffbeb',
    iconColor: '#b45309',
    title: 'How We Protect You',
    bullets: [
      { label: 'Round Numbers',     detail: 'Fraudsters love ₹50,000 — not ₹47,892. We flag unusual round amounts.' },
      { label: 'Night Owl Activity',detail: 'Transfers at 2 AM? We check if that pattern is normal for you.'       },
      { label: 'OTP Distress',      detail: 'OTP entered in under 2 seconds may indicate a rushed or coerced action.' },
    ],
  },
  {
    icon: Hand,
    iconBg:    '#f0fdf4',
    iconColor: '#15803d',
    title: 'You Are in Control',
    body: "If something feels off — tap Pause Transaction to hold it for 10 minutes, or use One-Tap Call to reach our security team instantly. No judgment. Just safety.",
    bullets: [
      { label: 'Pause Transaction', detail: 'Holds the transaction for 10 minutes while you decide.' },
      { label: 'One-Tap Call',      detail: 'Reaches our security team instantly.'                    },
    ],
  },
  {
    icon: Zap,
    iconBg:    '#fef9ec',
    iconColor: '#c8a21a',
    title: 'Urgent Needs? We Get It.',
    body: "Need to liquidate funds quickly? Use Fast-Track Verification — biometric authentication — to skip cooling periods. Security should protect real life, not block it.",
  },
];

// ─── Slide content ────────────────────────────────────────────────────────────
const SlideContent = ({ slide }) => {
  const Icon = slide.icon;
  return (
    <div className="space-y-5">
      {/* Icon */}
      <div
        className="h-12 w-12 rounded-2xl flex items-center justify-center"
        style={{ backgroundColor: slide.iconBg }}
      >
        <Icon size={22} strokeWidth={1.8} style={{ color: slide.iconColor }} />
      </div>

      {/* Title */}
      <h3
        className="text-base font-semibold leading-snug"
        style={{ color: '#1c1917', letterSpacing: '-0.01em' }}
      >
        {slide.title}
      </h3>

      {/* Body text */}
      {slide.body && (
        <p className="text-sm leading-relaxed" style={{ color: '#4b5563' }}>
          {slide.body}
        </p>
      )}

      {/* Bullet list */}
      {slide.bullets && (
        <ul className="space-y-2.5">
          {slide.bullets.map(({ label, detail }) => (
            <li key={label} className="flex items-start gap-3">
              <span
                className="mt-1 h-1.5 w-1.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: slide.iconColor }}
              />
              <span className="text-sm leading-snug" style={{ color: '#374151' }}>
                <span className="font-semibold" style={{ color: '#1c1917' }}>{label}:</span>
                {' '}{detail}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// ─── InteractiveTutorial ──────────────────────────────────────────────────────
const InteractiveTutorial = ({ onComplete, isOpen }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction,    setDirection]    = useState(1); // 1 = forward, -1 = back

  const goToNext = () => {
    if (currentSlide < SLIDES.length - 1) {
      setDirection(1);
      setCurrentSlide((s) => s + 1);
    } else {
      onComplete();
    }
  };

  const goToPrev = () => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide((s) => s - 1);
    }
  };

  const isLast = currentSlide === SLIDES.length - 1;

  const slideVariants = {
    enter:   (d) => ({ opacity: 0, x: d > 0 ? 24 : -24 }),
    center:              { opacity: 1, x: 0 },
    exit:    (d) => ({ opacity: 0, x: d > 0 ? -24 :  24 }),
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ── Backdrop ── */}
          <motion.div
            key="tutorial-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50"
            style={{ backgroundColor: 'rgba(28, 25, 23, 0.55)' }}
            onClick={onComplete}
          />

          {/* ── Modal ── */}
          <motion.div
            key="tutorial-modal"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{ opacity: 0,    scale: 0.96, y: 16 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden pointer-events-auto"
              style={{ backgroundColor: '#ffffff', borderColor: '#ede9e3' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Progress bar */}
              <div className="h-0.5 w-full" style={{ backgroundColor: '#f0ede8' }}>
                <motion.div
                  className="h-full"
                  style={{ backgroundColor: '#c8a21a' }}
                  animate={{ width: `${((currentSlide + 1) / SLIDES.length) * 100}%` }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </div>

              {/* Header */}
              <div
                className="flex items-center justify-between px-6 py-3 border-b"
                style={{ borderColor: '#f0ede8', backgroundColor: '#faf9f7' }}
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck size={13} strokeWidth={2} style={{ color: '#c4b89a' }} />
                  <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#a8977a' }}>
                    PSB Suraksha — Getting Started
                  </span>
                </div>
                <button
                  onClick={onComplete}
                  className="flex items-center justify-center h-6 w-6 rounded-md transition-colors"
                  style={{ color: '#a8977a' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f0ede8')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  aria-label="Close tutorial"
                >
                  <X size={13} strokeWidth={2.5} />
                </button>
              </div>

              {/* Slide content */}
              <div className="px-6 py-6 min-h-[280px] overflow-hidden">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={currentSlide}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.22, ease: 'easeInOut' }}
                  >
                    <SlideContent slide={SLIDES[currentSlide]} />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Footer nav */}
              <div
                className="flex items-center justify-between px-6 py-4 border-t"
                style={{ borderColor: '#f0ede8', backgroundColor: '#faf9f7' }}
              >
                {/* Dot indicators */}
                <div className="flex items-center gap-1.5">
                  {SLIDES.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => { setDirection(i > currentSlide ? 1 : -1); setCurrentSlide(i); }}
                      className="rounded-full transition-all duration-200"
                      style={{
                        width:           i === currentSlide ? '16px' : '6px',
                        height:          '6px',
                        backgroundColor: i === currentSlide ? '#c8a21a' : '#e2ddd8',
                      }}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>

                {/* Buttons */}
                <div className="flex items-center gap-2">
                  {currentSlide > 0 && (
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={goToPrev}
                      className="flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: '#ffffff',
                        borderColor:     '#e2ddd8',
                        color:           '#4b5563',
                      }}
                    >
                      <ArrowLeft size={13} strokeWidth={2} />
                      Back
                    </motion.button>
                  )}

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={goToNext}
                    className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white"
                    style={{ backgroundColor: '#9b1c1c' }}
                  >
                    {isLast ? (
                      <><Check size={13} strokeWidth={2.5} /> Got It</>
                    ) : (
                      <>Next <ArrowRight size={13} strokeWidth={2} /></>
                    )}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default InteractiveTutorial;