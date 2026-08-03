import React from 'react';
import { motion } from 'framer-motion';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  keepVisible?: boolean;
}

export const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  as = 'div',
  className = "",
  id,
  style,
  keepVisible = as === 'h1' || as === 'h2' || as === 'nav'
}) => {
  // Dynamically wrap the tag using motion.create
  const MotionComponent = motion.create(as as any);

  return (
    <MotionComponent
      id={id}
      className={className}
      style={style}
      initial={{ opacity: keepVisible ? 1 : 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "50px", amount: 0 }}
      transition={{
        delay,
        duration,
        ease: [0.25, 0.1, 0.25, 1]
      }}
    >
      {children}
    </MotionComponent>
  );
};

