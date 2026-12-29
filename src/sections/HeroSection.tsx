import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FadeIn } from '../components/FadeIn';
import { Navbar } from '../components/Navbar';

interface HeroSectionProps {
  onContactClick?: () => void;
  onScrollToSection?: (selector: string) => void;
}

const HeroVideo: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Fallback if browser requires user interaction for autoplay
      });
    }
  }, []);

  return (
    <video
      ref={videoRef}
      src="/my_portfolio_video.mp4"
      autoPlay
      muted
      loop
      playsInline
      aria-hidden="true"
      controls={false}
      controlsList="nodownload nofullscreen noremoteplayback"
      disablePictureInPicture
      disableRemotePlayback
      preload="auto"
      className={className}
      style={style}
    />
  );
};

const HeroNetworkBackground: React.FC = () => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 h-full w-full z-0"
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    fill="none"
  >
    {/* Top-left sparse geometric network */}
    <line x1="92" y1="54" x2="268" y2="186" stroke="#C8792C" strokeWidth="0.9" strokeOpacity="0.26" />
    <line x1="268" y1="186" x2="232" y2="294" stroke="#C8792C" strokeWidth="0.85" strokeOpacity="0.22" />
    <circle cx="92" cy="54" r="2" fill="#E99543" fillOpacity="0.55" />
    <circle cx="268" cy="186" r="2.8" fill="#E99543" fillOpacity="0.62" />
    <circle cx="232" cy="294" r="1.8" fill="#E99543" fillOpacity="0.45" />

    {/* Bottom-left sparse geometric network */}
    <line x1="132" y1="854" x2="342" y2="778" stroke="#C8792C" strokeWidth="0.9" strokeOpacity="0.26" />
    <line x1="342" y1="778" x2="458" y2="846" stroke="#C8792C" strokeWidth="0.85" strokeOpacity="0.22" />
    <circle cx="132" cy="854" r="2" fill="#E99543" fillOpacity="0.55" />
    <circle cx="342" cy="778" r="2.8" fill="#E99543" fillOpacity="0.62" />
    <circle cx="458" cy="846" r="1.8" fill="#E99543" fillOpacity="0.45" />

    {/* Minimal subtle static particles */}
    <circle cx="82" cy="252" r="1.2" fill="#E99543" fillOpacity="0.32" />
    <circle cx="485" cy="285" r="1.1" fill="#E99543" fillOpacity="0.28" />
    <circle cx="515" cy="595" r="1.2" fill="#E99543" fillOpacity="0.3" />
    <circle cx="185" cy="735" r="1.1" fill="#E99543" fillOpacity="0.26" />
    <circle cx="620" cy="165" r="1" fill="#E99543" fillOpacity="0.25" />
  </svg>
);

export const HeroSection: React.FC<HeroSectionProps> = ({
  onContactClick,
  onScrollToSection
}) => {
  const shouldReduceMotion = useReducedMotion();

  const handleResumeClick = () => {
    if (onContactClick) {
      onContactClick();
    } else if (onScrollToSection) {
      onScrollToSection('#contact');
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full flex flex-col bg-[#000000] text-[#F5F5F5] select-none overflow-hidden"
      style={{ minHeight: '100svh' }}
    >
      {/* ── Hero-only Sparse Orange Network & Static Particles ── */}
      <HeroNetworkBackground />

      {/* ── Scroll-Responsive Floating Pill Navbar ── */}
      <Navbar onResumeClick={handleResumeClick} />

      {/* ── Main Two-Column Hero Content ── */}
      <div className="relative z-10 flex-1 w-full max-w-[1920px] 2xl:max-w-[2200px] mx-auto px-4 sm:px-10 md:px-14 pt-20 sm:pt-24 pb-6 sm:pb-8 lg:pt-24 lg:pb-12 flex flex-col lg:flex-row lg:items-center justify-center lg:justify-between gap-6 sm:gap-8">
        {/* Left Column: Heading, Role, Description */}
        <div className="relative z-20 flex flex-col items-start text-left lg:max-w-[48%] xl:max-w-[56%]">
          <FadeIn delay={0.05} y={16}>
            <h1
              className="font-clash font-semibold uppercase not-italic tracking-[0.015em] leading-[1.02] break-words"
              style={{ fontSize: 'clamp(2rem, 5.2vw, 5.5rem)' }}
            >
              <span className="block text-[#F5F5F5]">HI, I&apos;M</span>
              <span className="block sm:whitespace-nowrap">
                <span className="text-[#F4A34F]">AKSHAY</span>{' '}
                <span className="text-[#FFFFFF]">THAKUR</span>
              </span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.18} y={16} className="mt-6 sm:mt-7">
            <p className="font-kanit font-medium uppercase tracking-[0.14em] text-[#F5F5F5]/95 text-xs sm:text-sm leading-relaxed">
          PASSIONATE ABOUT EXPLORING NEW TECHNOLOGIES
            </p>
          </FadeIn>

          <FadeIn delay={0.28} y={16} className="mt-3.5 max-w-[620px]">
            <p className="font-kanit font-medium text-[#D7E2EA] text-[clamp(1rem,2vw,1.25rem)] leading-relaxed">
              Developing intelligent architectures, deep learning models, and computer vision solutions that bridge human intuition and autonomous technology.
            </p>
          </FadeIn>
        </div>

        {/* Right Column: Existing Continuously Looping Video (Preserved Completely) */}
        <div className="relative z-10 lg:absolute lg:right-0 lg:bottom-0 lg:top-[72px] lg:translate-x-[10%] xl:translate-x-[15%] flex justify-center lg:justify-end items-end lg:items-center w-full lg:w-auto pointer-events-none">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative w-full max-w-[340px] sm:max-w-[520px] md:max-w-[580px] lg:max-w-none lg:w-[clamp(520px,54vw,760px)] xl:w-[clamp(860px,74vw,1600px)]"
          >
            <HeroVideo className="w-full h-auto block pointer-events-none" />
            {/* Hide bottom-right clideo.com watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 w-[30%] h-[21%] bg-[#000000]"
              style={{
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 4%, black 100%), linear-gradient(to bottom, transparent 0%, black 15%, black 100%)',
                WebkitMaskComposite: 'source-in',
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 4%, black 100%), linear-gradient(to bottom, transparent 0%, black 15%, black 100%)',
                maskComposite: 'intersect',
              }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
