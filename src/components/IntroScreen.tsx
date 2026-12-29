import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { Variants } from 'framer-motion';

interface IntroScreenProps {
  onExitStart?: () => void;
  onComplete: () => void;
}

const GREETINGS = [
  'Hello',
  'Bonjour',
  'Hola',
  'こんにちは',
  '안녕하세요',
  'Ciao',
  'Olá',
  'नमस्ते',
];

// Single source of truth for timing — GPU-only (opacity + transform, zero blur shaders)
const STEP_INTERVAL_MS = 260;
const LAST_HOLD_MS = 320;
const EXIT_PULL_S = 0.85;

const greetingVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.16,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.12,
      ease: [0.4, 0, 1, 1],
    },
  },
};

export const IntroScreen: React.FC<IntroScreenProps> = ({ onExitStart, onComplete }) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onExitStartRef = useRef(onExitStart);
  onCompleteRef.current = onComplete;
  onExitStartRef.current = onExitStart;

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  };

  // Skip immediately if reduced motion is preferred
  useEffect(() => {
    if (shouldReduceMotion) finish();
  }, [shouldReduceMotion]);

  // Single clean step timer (no nested setTimeout drift)
  useEffect(() => {
    if (shouldReduceMotion || exiting) return;

    const isLast = currentIndex === GREETINGS.length - 1;
    const delay = isLast ? LAST_HOLD_MS : STEP_INTERVAL_MS;

    const timer = window.setTimeout(() => {
      if (isLast) {
        setExiting(true);
        onExitStartRef.current?.();
      } else {
        setCurrentIndex((i) => i + 1);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [currentIndex, shouldReduceMotion, exiting]);

  // Guarantee completion after pull-up curtain finishes
  useEffect(() => {
    if (!exiting) return;
    const timer = window.setTimeout(() => {
      finish();
    }, EXIT_PULL_S * 1000 + 40);
    return () => window.clearTimeout(timer);
  }, [exiting]);

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#000000]"
      initial={{ y: '0%', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
      animate={
        exiting
          ? { y: '-100%', borderBottomLeftRadius: 48, borderBottomRightRadius: 48 }
          : { y: '0%', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }
      }
      transition={{ duration: EXIT_PULL_S, ease: [0.76, 0, 0.24, 1] }}
      style={{
        contain: 'strict',
        transform: 'translateZ(0)',
        willChange: 'transform',
        pointerEvents: exiting ? 'none' : 'auto',
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={currentIndex}
          variants={greetingVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{
            color: '#FFFFFF',
            fontWeight: 400,
            letterSpacing: '-0.02em',
            lineHeight: 1.15,
            fontFamily:
              "'SF Pro Display', 'Inter', 'Helvetica Neue', system-ui, sans-serif",
            fontSize: 'clamp(22px, 3.8vw, 44px)',
            userSelect: 'none',
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            willChange: 'transform, opacity',
          }}
          aria-live="polite"
          aria-label={`Greeting: ${GREETINGS[currentIndex]}`}
        >
          {GREETINGS[currentIndex]}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
};

export default IntroScreen;
