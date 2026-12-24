import React, { Suspense, lazy, useState, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import HeroSection from './sections/HeroSection';
import { IntroScreen } from './components/IntroScreen';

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

  const handleIntroComplete = useCallback(() => {
    sessionStorage.setItem('introPlayed', 'true');
    window.scrollTo(0, 0);
    setShowIntro(false);
    setPortfolioVisible(true);
  }, []);

  const handleScrollToSection = (selector: string) => {
    const targetElement = document.querySelector(selector);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleContactClick = () => {
    handleScrollToSection('#contact');
  };

  return (
    <>
      {/* ── Intro Animation Overlay ── */}
      {showIntro && <IntroScreen onComplete={handleIntroComplete} />}

      {/* ── Portfolio (zoom + fade in after intro) ── */}
      <motion.div
        className="w-full min-h-screen bg-darkBg text-accentText flex flex-col font-kanit overflow-x-clip select-none"
        initial={portfolioVisible ? false : { opacity: 0, scale: 0.98 }}
        animate={portfolioVisible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.98 }}
        transition={{
          duration: 0.85,
          ease: [0.4, 0, 0.2, 1],
        }}
      >
        {/* 1. Hero Section (Eagerly loaded - above fold / critical LCP) */}
        <HeroSection
          onContactClick={handleContactClick}
          onScrollToSection={handleScrollToSection}
        />

        <Suspense fallback={<SectionFallback />}>
          {/* 2. About Section */}
          <AboutSection onContactClick={handleContactClick} />

          {/* 3. Soft Skills Section (Pinned Sequential Text Replacement) */}
          <SoftSkillsSection />

          {/* 4. Technical Skills (Skill Sphere & Skill Stack) */}
          <ServicesSection />

          {/* 5. Projects Section */}
          <ProjectsSection />

          {/* 6. Education Section */}
          <EducationSection />

          {/* 7. Certifications Section */}
          <CertificationsSection />

          {/* 8. Contact Section */}
          <ContactSection />

          {/* Footer */}
          <Footer />
        </Suspense>
      </motion.div>
    </>
  );
};

export default App;
