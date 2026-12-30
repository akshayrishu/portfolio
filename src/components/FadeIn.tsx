import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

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

// Reuse Framer Motion's stable built-in component cache instead of calling
// motion.create(as) inside render (which created a new component type on every
// re-render, unmounting children and restarting their entrance animation).
const MOTION_TAGS: Record<string, React.ElementType> = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  header: motion.header,
  footer: motion.footer,
  main: motion.main,
  nav: motion.nav,
  aside: motion.aside,
  span: motion.span,
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  h4: motion.h4,
  ul: motion.ul,
  li: motion.li,
};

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
  const shouldReduceMotion = Boolean(useReducedMotion());
  const MotionComponent = MOTION_TAGS[as] ?? motion.div;

  if (shouldReduceMotion) {
    const StaticTag = as as React.ElementType;
    return (
      <StaticTag id={id} className={className} style={style}>
        {children}
      </StaticTag>
    );
  }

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

