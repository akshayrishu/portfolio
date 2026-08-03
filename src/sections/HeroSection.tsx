import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FadeIn } from '../components/FadeIn';
import { ContactButton } from '../components/ContactButton';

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

export const HeroSection: React.FC<HeroSectionProps> = ({
  onContactClick,
  onScrollToSection
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const navLinks = [
    { label: 'Home', target: '#hero' },
    { label: 'About', target: '#about' },
    { label: 'Education', target: '#education' },
    { label: 'Skills', target: '#services' },
    { label: 'Projects', target: '#projects' },
    { label: 'Certificates', target: '#certifications' },
    { label: 'Contact', target: '#contact' },
  ];

  const handleNav = (link: { label: string; target: string }) => {
    setMenuOpen(false);
    setTimeout(() => {
      if (link.label === 'Home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (link.label === 'Contact' && onContactClick) {
        onContactClick();
      } else if (onScrollToSection) {
        onScrollToSection(link.target);
      }
    }, 300);
  };

  return (
    <section id="hero" className="relative min-h-screen w-full flex flex-col bg-darkBg text-accentText select-none" style={{ overflow: 'hidden', minHeight: '100svh' }}>

      {/* ── Navbar ── */}
      <FadeIn
        as="nav"
        delay={0}
        y={-20}
        className={`fixed top-0 left-0 w-full z-[100] transition-all duration-300 ${scrolled ? 'backdrop-blur-xl bg-darkBg/80 border-b border-white/10 shadow-lg' : 'bg-transparent'
          }`}
      >
        <div className="flex items-center justify-between px-5 md:px-10 py-4 md:py-5">
          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6 lg:gap-10 w-full justify-between">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.target}
                onClick={(e) => { e.preventDefault(); handleNav(link); }}
                className="font-kanit font-medium uppercase tracking-wider text-sm lg:text-base transition-opacity duration-200 hover:opacity-70"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Mobile: logo-like name + hamburger */}
          <span className="md:hidden font-kanit font-black uppercase text-lg tracking-tight">Akshay</span>
          <button
            className="md:hidden flex flex-col gap-[5px] p-2 z-[110]"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <span className={`block w-6 h-0.5 bg-white transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
            <span className={`block w-6 h-0.5 bg-white transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-6 h-0.5 bg-white transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
          </button>
        </div>
      </FadeIn>

      {/* ── Mobile full-screen menu ── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[99] flex flex-col items-center justify-center gap-8"
            style={{ background: 'rgba(9,9,11,0.97)', backdropFilter: 'blur(20px)' }}
          >
            {navLinks.map((link, i) => (
              <motion.a
                key={link.label}
                href={link.target}
                onClick={(e) => { e.preventDefault(); handleNav(link); }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
                className="font-kanit font-black uppercase tracking-widest text-3xl text-white/80 hover:text-white transition-colors duration-200"
              >
                {link.label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Hero Heading ── */}
      <div className="w-full pt-[72px] sm:pt-[80px] md:pt-20 z-30 relative">
        <FadeIn
          as="h1"
          delay={0}
          y={0}
          className="hero-heading font-kanit font-black uppercase tracking-tight leading-none text-center w-full px-2"
          style={{ fontSize: 'clamp(1.8rem, 8.5vw, 9vw)' }}
        >
          Hi, i&apos;m akshay thakur
        </FadeIn>
      </div>

      {/* ── Portrait Video Blend Styles ── */}
      <style>{`
        /* ── Shared reset ── */
        .portrait-wrap {
          position: relative;
          width: 100%;
          height: 100%;
        }
        .portrait-video {
          display: block;
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 0 30px rgba(123, 47, 190, 0.2)) drop-shadow(0 0 50px rgba(0, 120, 212, 0.12));
          will-change: transform;
          background-color: transparent;
        }

        /* ── Desktop mask: face-centered smooth gradient blend ── */
        .portrait-desktop .portrait-video {
          object-fit: cover;
          object-position: 35% 20%;
          transform: scale(1.18);
          -webkit-mask-image: 
            radial-gradient(circle at 100% 100%, transparent 0%, transparent 12%, black 15%),
            radial-gradient(
              ellipse 85% 85% at 50% 42%,
              black 40%,
              rgba(0,0,0,0.92) 55%,
              rgba(0,0,0,0.6) 70%,
              rgba(0,0,0,0.2) 85%,
              transparent 95%
            );
          mask-image: 
            radial-gradient(circle at 100% 100%, transparent 0%, transparent 12%, black 15%),
            radial-gradient(
              ellipse 85% 85% at 50% 42%,
              black 40%,
              rgba(0,0,0,0.92) 55%,
              rgba(0,0,0,0.6) 70%,
              rgba(0,0,0,0.2) 85%,
              transparent 95%
            );
          -webkit-mask-composite: source-in;
          mask-composite: intersect;
          -webkit-mask-size: 100% 100%, 100% 100%;
          mask-size: 100% 100%, 100% 100%;
          -webkit-mask-repeat: no-repeat;
          mask-repeat: no-repeat;
        }

        /* ── Mobile mask ── */
        .portrait-mobile .portrait-video {
          object-fit: cover;
          object-position: 35% 20%;
          transform: scale(1.18) translateY(8%);
          -webkit-mask-image:
            radial-gradient(circle at 100% 100%, transparent 0%, transparent 12%, black 15%),
            radial-gradient(
              ellipse 85% 85% at 50% 40%,
              black 35%,
              rgba(0,0,0,0.88) 50%,
              rgba(0,0,0,0.55) 70%,
              rgba(0,0,0,0.18) 85%,
              transparent 95%
            ),
            linear-gradient(
              to bottom,
              black 50%,
              rgba(0,0,0,0.7) 70%,
              rgba(0,0,0,0.2) 85%,
              transparent 100%
            );
          mask-image:
            radial-gradient(circle at 100% 100%, transparent 0%, transparent 12%, black 15%),
            radial-gradient(
              ellipse 85% 85% at 50% 40%,
              black 35%,
              rgba(0,0,0,0.88) 50%,
              rgba(0,0,0,0.55) 70%,
              rgba(0,0,0,0.18) 85%,
              transparent 95%
            ),
            linear-gradient(
              to bottom,
              black 50%,
              rgba(0,0,0,0.7) 70%,
              rgba(0,0,0,0.2) 85%,
              transparent 100%
            );
          -webkit-mask-composite: source-in;
          mask-composite: intersect;
          -webkit-mask-size: 100% 100%, 100% 100%, 100% 100%;
          mask-size: 100% 100%, 100% 100%, 100% 100%;
          -webkit-mask-repeat: no-repeat;
          mask-repeat: no-repeat;
        }
      `}</style>

      {/* ── Mobile Video — in-flow, below heading ── */}
      <div
        className="md:hidden mx-auto z-10 pointer-events-none flex justify-center items-center"
        style={{
          width: '100vw',
          maxWidth: '440px',
          height: '50vh',
          overflow: 'hidden',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.25, 0.1, 0.25, 1] }}
          className="portrait-wrap portrait-mobile pointer-events-auto w-full h-full"
        >
          <motion.div
            animate={shouldReduceMotion ? {} : { y: [-6, 6, -6] }}
            transition={{ duration: 6, ease: 'easeInOut', repeat: Infinity }}
            className="w-full h-full flex items-center justify-center"
          >
            <HeroVideo className="pointer-events-none portrait-video" />
          </motion.div>
        </motion.div>
      </div>

      {/* ── Desktop Video — absolute, centered ── */}
      <div
        className="hidden md:flex absolute inset-0 z-10 pointer-events-none justify-center items-center"
        style={{ paddingTop: '150px' }} // Start below the heading
      >
        <div style={{ width: 'clamp(380px, 48vw, 680px)', height: '100%', maxHeight: 'calc(100vh - 200px)' }}>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.25, 0.1, 0.25, 1] }}
            className="portrait-wrap portrait-desktop pointer-events-auto w-full h-full flex justify-center items-center"
          >
            <motion.div
              animate={shouldReduceMotion ? {} : { y: [-6, 6, -6] }}
              transition={{ duration: 6, ease: 'easeInOut', repeat: Infinity }}
              className="w-full h-full flex items-center justify-center"
            >
              <HeroVideo className="pointer-events-none portrait-video" />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="mt-auto w-full flex flex-row justify-between items-end gap-2 pb-5 sm:pb-8 md:pb-10 px-5 md:px-10 z-20 relative pt-4 md:pt-0">
        <FadeIn delay={0.35} y={20} className="max-w-[160px] sm:max-w-[220px] md:max-w-[260px]">
          <p className="font-kanit font-light uppercase tracking-wide leading-snug text-[#D7E2EA] text-left text-[clamp(0.6rem,1.8vw,1.5rem)]">
            AI/ML ENGINEER PASSIONATE ABOUT EXPLORING NEW TECHNOLOGIES
          </p>
        </FadeIn>
        <FadeIn delay={0.5} y={20}>
          <ContactButton onClick={onContactClick} />
        </FadeIn>
      </div>

    </section>
  );
};
export default HeroSection;
