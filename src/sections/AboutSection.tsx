import React, { useRef } from 'react';
import { FadeIn } from '../components/FadeIn';
import { AnimatedText } from '../components/AnimatedText';
import { GalacticStarCluster } from '../components/GalacticStarCluster';

interface AboutSectionProps {
  onContactClick?: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = () => {
  const contentRef = useRef<HTMLDivElement>(null);

  const paragraphText =
    "I'm Akshay Thakur, a Computer Science Engineering – AI & Machine Learning student focused on building intelligent systems and solving real-world problems through applied AI. My core focus is Machine Learning, Deep Learning, Computer Vision, and Python, supported by modern web engineering to turn trained models into scalable, user-ready applications. I'm also skilled at leveraging AI tools and prompt engineering to prototype, automate, and ship solutions more efficiently. Always eager to explore emerging research, strengthen my engineering fundamentals, and build impactful AI-driven technology.";

  return (
    <section
      id="about"
      className="relative w-full flex flex-col items-center justify-center text-center bg-darkBg text-accentText px-5 sm:px-8 md:px-10 py-14 sm:py-16 md:py-20 overflow-hidden"
    >
      {/* ─── 3D Galactic Star Cluster (frames About Me content cleanly) ─── */}
      <GalacticStarCluster
        excludeRef={contentRef}
        excludePadding={36}
        excludeRadius={48}
        excludeFeather={38}
      />

      {/* ─── Main content ─── */}
      <div className="flex flex-col items-center z-20 max-w-4xl w-full">
        <div ref={contentRef} className="flex flex-col items-center w-full max-w-[620px]">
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
      </div>
    </section>
  );
};

export default AboutSection;
