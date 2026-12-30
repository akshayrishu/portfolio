import React, { Suspense, lazy, useState, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import HeroSection from './sections/HeroSection';
import { IntroScreen } from './components/IntroScreen';
import { Navbar } from './components/Navbar';
import { StarfieldOverlay } from './components/StarfieldOverlay';

// Lazy load below-the-fold sections
const AboutSection = lazy(() => import('./sections/AboutSection'));
const SoftSkillsSection = lazy(() => import('./sections/SoftSkillsSection'));
const ServicesSection = lazy(() => import('./sections/ServicesSection'));
const ProjectsSection = lazy(() => import('./sections/ProjectsSection'));
const CertificationsSection = lazy(() => import('./sections/CertificationsSection'));
const EducationSection = lazy(() => import('./sections/EducationSection'));
const ContactSection = lazy(() => import('./sections/ContactSection'));
const Footer = lazy(() => import('./components/Footer'));

// Fallback skeleton placeholder to prevent layout shifts
const SectionFallback = () => <div className="w-full min-h-[300px] bg-darkBg" />;

// Determine whether the intro should be shown this session
function shouldShowIntro(): boolean {
  // Skip if already played this session
  if (sessionStorage.getItem('introPlayed') === 'true') return false;
  return true;
}

export const App: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  React.useEffect(() => {
    // Prevent the browser from automatically restoring the scroll position on refresh
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    // Always start at the top of the page
    window.scrollTo(0, 0);
  }, []);

  // Skip intro if reduced motion is preferred OR already played
  const [showIntro, setShowIntro] = useState<boolean>(
    () => !shouldReduceMotion && shouldShowIntro()
  );
  const [portfolioVisible, setPortfolioVisible] = useState<boolean>(
    () => shouldReduceMotion || !shouldShowIntro()
  );
  const [heroReveal, setHeroReveal] = useState<boolean>(
    () => shouldReduceMotion || !shouldShowIntro()
  );

  const handleIntroExitStart = useCallback(() => {
    setHeroReveal(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    sessionStorage.setItem('introPlayed', 'true');
    window.scrollTo(0, 0);
    setShowIntro(false);
    setHeroReveal(true);
    setPortfolioVisible(true);
  }, []);

  const handleScrollToSection = useCallback((selector: string) => {
    const targetElement = document.querySelector(selector);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleContactClick = useCallback(() => {
    handleScrollToSection('#contact');
  }, [handleScrollToSection]);

  return (
    <>
      {/* ── Intro Animation Overlay (curved black curtain pull-up) ── */}
      {showIntro && (
        <IntroScreen
          onExitStart={handleIntroExitStart}
          onComplete={handleIntroComplete}
        />
      )}

      {/* ── Fixed Floating Spotlight Navbar (mounted at root so transforms never trap position: fixed) ── */}
      <Navbar onResumeClick={handleContactClick} />

      {/* ── Persistent Minimal Deep-Space Starfield Overlay ── */}
      <StarfieldOverlay />

      {/* ── Portfolio ── */}
      <div className="w-full min-h-screen bg-darkBg text-accentText flex flex-col font-kanit overflow-x-clip select-none">
        {/* 1. Hero Section (cinematic pull-out reveal as intro curtain lifts) */}
        <motion.div
          initial={heroReveal ? false : { opacity: 0.72, scale: 1.08, y: 28 }}
          animate={
            heroReveal
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 0.72, scale: 1.08, y: 28 }
          }
          transition={{
            duration: shouldReduceMotion ? 0 : 0.95,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ willChange: 'transform, opacity', transformOrigin: 'center center' }}
        >
          <HeroSection
            onContactClick={handleContactClick}
            onScrollToSection={handleScrollToSection}
          />
        </motion.div>

        {/* Defer below-the-fold lazy chunk downloads/mounting until after the intro finishes
            so the greeting animation runs at a smooth 60 FPS with zero main-thread contention */}
        {portfolioVisible && (
          <Suspense fallback={<SectionFallback />}>
            {/* 2. About Section */}
            <AboutSection onContactClick={handleContactClick} />

            {/* 3. Technical Skills (Skill Sphere & Skill Stack) */}
            <ServicesSection />

            {/* 4. Projects Section */}
            <ProjectsSection />

            {/* 5. Education Section */}
            <EducationSection />

            {/* 6. Certifications Section */}
            <CertificationsSection />

            {/* 7. Soft Skills Section */}
            <SoftSkillsSection />

            {/* 8. Contact Section */}
            <ContactSection />

            {/* Footer */}
            <Footer />
          </Suspense>
        )}
      </div>
    </>
  );
};

export default App;
