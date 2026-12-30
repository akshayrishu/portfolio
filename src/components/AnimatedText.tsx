import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';

interface AnimatedTextProps {
  text: string;
  className?: string;
}

/**
 * Editorial word-by-word scroll-reveal paragraph.
 * - Uses word-level spans instead of per-character spans (~6x fewer DOM nodes & listeners).
 * - Offset ["start 0.9", "end 0.55"] guarantees the entire paragraph settles cleanly
 *   at full readability while still comfortably inside the viewport.
 * - Base unread opacity is 0.32 so text stays legible mid-scroll.
 * - Respects prefers-reduced-motion by showing full-opacity text immediately.
 */
export const AnimatedText: React.FC<AnimatedTextProps> = ({ text, className = '' }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.9', 'end 0.55'],
  });

  if (shouldReduceMotion) {
    return (
      <p ref={ref} className={className}>
        {text}
      </p>
    );
  }

  const words = text.split(' ').filter(Boolean);
  const totalWords = words.length;

  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => {
        const start = (index / totalWords) * 0.85;
        const end = Math.min(1, start + 0.22);

        return (
          <Word
            key={`${index}-${word}`}
            word={word}
            scrollYProgress={scrollYProgress}
            start={start}
            end={end}
          />
        );
      })}
    </p>
  );
};

interface WordProps {
  word: string;
  scrollYProgress: MotionValue<number>;
  start: number;
  end: number;
}

const Word: React.FC<WordProps> = ({ word, scrollYProgress, start, end }) => {
  const opacity = useTransform(scrollYProgress, [start, end], [0.32, 1]);

  return (
    <motion.span
      style={{ opacity }}
      className="inline-block mr-[0.26em] will-change-[opacity]"
    >
      {word}
    </motion.span>
  );
};

export default AnimatedText;
