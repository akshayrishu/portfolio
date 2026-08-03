import React, { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';

interface AnimatedTextProps {
  text: string;
  className?: string;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({ text, className = "" }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.8", "end 0.2"]
  });

  const words = text.split(" ");
  let charCount = 0;

  // Calculate total number of letters to divide the scroll range evenly
  const wordLists = words.map(w => w.split(""));
  const totalChars = wordLists.reduce((sum, chars) => sum + chars.length, 0);

  return (
    <p ref={ref} className={className}>
      {words.map((word, wordIndex) => {
        const wordChars = word.split("");
        return (
          <span key={wordIndex} className="inline-block whitespace-nowrap mr-[0.25em]">
            {wordChars.map((char, charIndex) => {
              const overallIndex = charCount;
              charCount++;

              // Calculate scroll progress start/end window for this specific character
              const start = overallIndex / totalChars;
              // A slight duration of 0.1 ensures letters fade in sequentially with overlap
              const end = Math.min(1, start + 0.1);

              return (
                <Character
                  key={charIndex}
                  char={char}
                  scrollYProgress={scrollYProgress}
                  start={start}
                  end={end}
                />
              );
            })}
          </span>
        );
      })}
    </p>
  );
};

interface CharacterProps {
  char: string;
  scrollYProgress: MotionValue<number>;
  start: number;
  end: number;
}

const Character: React.FC<CharacterProps> = ({ char, scrollYProgress, start, end }) => {
  const opacity = useTransform(scrollYProgress, [start, end], [0.2, 1]);

  return (
    <span className="relative inline-block">
      <span className="invisible">{char}</span>
      <motion.span style={{ opacity }} className="absolute inset-0">
        {char}
      </motion.span>
    </span>
  );
};
export default AnimatedText;
