import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FadeIn } from '../components/FadeIn';
import { AnimatedText } from '../components/AnimatedText';

interface AboutSectionProps {
  onContactClick?: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] });

  // Parallax for decorative orb
  const orbY = useTransform(scrollYProgress, [0, 1], [-60, 60]);

  const paragraphText =
    "I'm Akshay Thakur, a Computer Science Engineering – AI & Machine Learning student passionate about building intelligent applications and solving real-world problems through technology. I specialize in Machine Learning, Deep Learning, Computer Vision, Python, and Full-Stack Web Development, with an interest in developing scalable and practical software solutions.I'm also skilled at leveraging AI tools and prompt engineering to build, automate, and deliver user-ready applications more efficiently. I enjoy exploring emerging technologies, experimenting with innovative ideas, and transforming concepts into meaningful real-world solutions. Always eager to learn, adapt, and strengthen my technical skills while building impactful technology.";

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative w-full flex flex-col items-center justify-center text-center bg-darkBg text-accentText px-5 sm:px-8 md:px-10 py-14 sm:py-16 md:py-20 overflow-hidden"
    >
      {/* ─── Animated background orb ─── */}
      <motion.div
        style={{ y: orbY }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center z-0"
      >
        <div
          className="w-[500px] h-[500px] rounded-full opacity-10 blur-[120px]"
          style={{
            background: 'radial-gradient(circle, #6C63FF 0%, #00B4D8 50%, transparent 80%)',
          }}
        />
      </motion.div>

      {/* ─── Main content ─── */}
      <div className="flex flex-col items-center z-20 max-w-4xl w-full">

        {/* Heading */}
        <FadeIn delay={0} y={40}>
          <h2 className="section-title font-kanit uppercase">
            About me
          </h2>
        </FadeIn>

        <div className="h-5 sm:h-7 md:h-8" />

        {/* Scroll-revealing animated text */}
        <AnimatedText
          text={paragraphText}
          className="font-kanit font-medium text-center leading-relaxed text-[#D7E2EA] max-w-[620px] text-[clamp(1rem,2vw,1.25rem)]"
        />
      </div>
    </section>
  );
};

export default AboutSection;
