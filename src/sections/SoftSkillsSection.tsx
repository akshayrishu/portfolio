import React, { useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
  type Variants,
} from 'framer-motion';

const FRAMES = [
  { id: 'title', label: 'SOFT SKILLS', isTitle: true },
  { id: '01', label: 'STRATEGIC THINKING', isTitle: false },
  { id: '02', label: 'TEAM COLLABORATION', isTitle: false },
  { id: '03', label: 'TIME MANAGEMENT', isTitle: false },
  { id: '04', label: 'ADAPTABILITY', isTitle: false },
] as const;

// Direction-aware smooth transition between solo frames
const frameVariants: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    y: direction >= 0 ? 32 : -32,
  }),
  center: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction: number) => ({
    opacity: 0,
    y: direction >= 0 ? -32 : 32,
    transition: {
      duration: 0.35,
      ease: [0.4, 0, 0.2, 1],
    },
  }),
};

// Scroll range for the 5 solo frames before the short final fade-out beat
const FRAMES_END = 0.9;

export const SoftSkillsSection: React.FC = () => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const prevIndexRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // 0.00–0.90: SOFT SKILLS -> Strategic Thinking -> Team Collaboration -> Time Management -> Adaptability (one at a time)
  // 0.90–0.97: Adaptability fades out cleanly while shifting slightly upward
  // 0.97–1.00: very brief blank beat before TECHNICAL SKILLS enters below
  const exitOpacity = useTransform(scrollYProgress, [0, FRAMES_END, 0.97, 1], [1, 1, 0, 0]);
  const exitY = useTransform(scrollYProgress, [0, FRAMES_END, 0.97, 1], [0, 0, -36, -36]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const normalized = Math.max(0, Math.min(0.9999, latest / FRAMES_END));
    const nextIdx = Math.floor(normalized * FRAMES.length);
    if (nextIdx !== prevIndexRef.current) {
      setDirection(nextIdx > prevIndexRef.current ? 1 : -1);
      prevIndexRef.current = nextIdx;
      setActiveIndex(nextIdx);
    }
  });

  const activeFrame = FRAMES[activeIndex];

  return (
    <section
      id="soft-skills"
      className="relative w-full bg-[#000000] text-[#D7E2EA]"
      // Override global overflow-x: hidden so position: sticky pins properly
      style={{ overflowX: 'clip' }}
    >
      <style>{`
        /* Single shared typography specification for all 4 soft skill titles */
        #soft-skills .pinned-skill-label {
          font-family: 'Clash Display', 'Kanit', sans-serif;
          font-size: clamp(1.35rem, 3.2vw, 2.75rem);
          font-weight: 600;
          line-height: 1.15;
          letter-spacing: 0.02em;
          color: #FFFFFF;
          text-transform: uppercase;
          text-align: center;
          padding: clamp(0.65rem, 1.8vw, 1.1rem) clamp(1.25rem, 3.2vw, 2.25rem);
          border-radius: 18px;
          border: 1px solid rgba(255, 255, 255, 0.24);
          background: rgba(255, 255, 255, 0.045);
          box-shadow:
            0 0 0 1px rgba(255, 255, 255, 0.10),
            0 0 42px 4px rgba(255, 255, 255, 0.22),
            0 0 84px 10px rgba(255, 255, 255, 0.10),
            0 12px 32px rgba(0, 0, 0, 0.65);
          transition: color 260ms ease, border-color 260ms ease, box-shadow 260ms ease;
          cursor: default;
        }

        #soft-skills .pinned-skill-label:hover {
          color: #E99543;
          border-color: rgba(255, 255, 255, 0.36);
          box-shadow:
            0 0 0 1px rgba(255, 255, 255, 0.16),
            0 0 54px 6px rgba(255, 255, 255, 0.30),
            0 0 104px 14px rgba(255, 255, 255, 0.14),
            0 14px 36px rgba(0, 0, 0, 0.72);
        }
      `}</style>

      {/* Pinned scroll-driven viewport: guarantees only ONE frame is ever visible */}
      <div
        ref={trackRef}
        className={`relative w-full ${shouldReduceMotion ? 'py-16 sm:py-20' : 'h-[300vh]'}`}
      >
        <div
          className={`${
            shouldReduceMotion
              ? 'relative w-full'
              : 'sticky top-0 w-full h-[100svh] pb-[10vh]'
          } flex flex-col items-center justify-center px-5 sm:px-8 md:px-12 overflow-hidden`}
        >
          <motion.div
            style={shouldReduceMotion ? undefined : { opacity: exitOpacity, y: exitY }}
            className="relative w-full max-w-5xl min-h-[5.5rem] flex items-center justify-center will-change-transform"
            aria-live="polite"
          >
            <AnimatePresence mode="wait" custom={direction}>
              {activeFrame.isTitle ? (
                <motion.h2
                  key={activeFrame.id}
                  custom={direction}
                  variants={shouldReduceMotion ? undefined : frameVariants}
                  initial={shouldReduceMotion ? false : 'enter'}
                  animate="center"
                  exit={shouldReduceMotion ? undefined : 'exit'}
                  className="section-title font-kanit uppercase text-center select-text"
                >
                  {activeFrame.label}
                </motion.h2>
              ) : (
                <motion.h3
                  key={activeFrame.id}
                  custom={direction}
                  variants={shouldReduceMotion ? undefined : frameVariants}
                  initial={shouldReduceMotion ? false : 'enter'}
                  animate="center"
                  exit={shouldReduceMotion ? undefined : 'exit'}
                  className="pinned-skill-label select-text"
                >
                  {activeFrame.label}
                </motion.h3>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default SoftSkillsSection;
