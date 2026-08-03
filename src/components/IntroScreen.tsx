import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { Variants } from 'framer-motion';

interface IntroScreenProps {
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

// Timing constants (ms)
const FADE_IN_DURATION = 0.15;  // seconds — framer motion
const VISIBLE_HOLD = 200;   // ms each greeting is fully visible
const FADE_OUT_DURATION = 0.041;   // seconds — framer motion
const BETWEEN_DELAY = 25;    // ms gap between out + in
const LAST_HOLD_EXTRA = 0.01;   // ms extra hold on final greeting
const EXIT_FADE_DURATION = 0.35;  // seconds — overlay fade-out

const greetingVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
    filter: 'blur(3px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: FADE_IN_DURATION,
      ease: [0.22, 1, 0.36, 1], // Smooth easeOutQuint
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    filter: 'blur(3px)',
    transition: {
      duration: FADE_OUT_DURATION,
      ease: [0.22, 1, 0.36, 1], // Smooth easeOutQuint
    },
  },
};

const overlayVariants: Variants = {
  visible: { opacity: 1 },
  hidden: {
    opacity: 0,
    transition: {
      duration: EXIT_FADE_DURATION,
      ease: [0.4, 0, 0.2, 1],
    },
  },
};

export const IntroScreen: React.FC<IntroScreenProps> = ({ onComplete }) => {
  const shouldReduceMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<'greetings' | 'exiting' | 'done'>('greetings');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // If user prefers reduced motion, skip immediately
  useEffect(() => {
    if (shouldReduceMotion) {
      onComplete();
    }
  }, [shouldReduceMotion, onComplete]);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const isLast = currentIndex === GREETINGS.length - 1;

    // Hold time: last greeting gets extra hold
    const holdTime = isLast
      ? VISIBLE_HOLD + LAST_HOLD_EXTRA
      : VISIBLE_HOLD;

    timerRef.current = setTimeout(() => {
      if (isLast) {
        // Start the overlay exit
        setPhase('exiting');
        timerRef.current = setTimeout(() => {
          setPhase('done');
          onComplete();
        }, EXIT_FADE_DURATION * 1000 + 50);
      } else {
        // Advance to next greeting after fade-out gap
        const fadeDuration = (FADE_OUT_DURATION * 1000) + BETWEEN_DELAY;
        timerRef.current = setTimeout(() => {
          setCurrentIndex((i) => i + 1);
        }, fadeDuration);
      }
    }, holdTime);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, shouldReduceMotion, onComplete]);

  if (shouldReduceMotion || phase === 'done') return null;

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ backgroundColor: '#000000' }}
      variants={overlayVariants}
      initial="visible"
      animate={phase === 'exiting' ? 'hidden' : 'visible'}
    >
      {/* Greeting text */}
      <AnimatePresence mode="wait">
        <motion.span
          key={currentIndex}
          variants={greetingVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{
            color: '#ffffff',
            fontWeight: 400,
            letterSpacing: '-0.02em',
            lineHeight: 1,
            fontFamily:
              "'SF Pro Display', 'Inter', 'Helvetica Neue', system-ui, sans-serif",
            fontSize: 'clamp(18px, 3.5vw, 42px)',
            userSelect: 'none',
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            textRendering: 'optimizeLegibility',
            willChange: 'transform, opacity, filter',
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
