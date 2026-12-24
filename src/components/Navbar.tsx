import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';

interface NavLinkItem {
  label: string;
  target: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', target: '#hero' },
  { label: 'About', target: '#about' },
  { label: 'Soft Skills', target: '#soft-skills' },
  { label: 'Technical Skills', target: '#services' },
  { label: 'Projects', target: '#projects' },
  { label: 'Education', target: '#education' },
  { label: 'Certificates', target: '#certifications' },
  { label: 'Contact', target: '#contact' },
];

const NAVBAR_OFFSET = 76;

interface NavbarProps {
  onResumeClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>('Home');
  const clickLockRef = useRef<number | null>(null);

  // Track scroll position for morphing header AND accurate active-section spy.
  // Queries sections dynamically on each scroll frame so React.lazy() sections
  // mounted inside <Suspense> are ALWAYS detected, regardless of section height.
  useEffect(() => {
    let rafId: number | null = null;

    const updateFromScroll = () => {
      rafId = null;
      const y = window.scrollY;
      setScrolled(y > 60);

      if (clickLockRef.current !== null) return;

      if (y < 80) {
        setActiveNav((prev) => (prev === 'Home' ? prev : 'Home'));
        return;
      }

      const docHeight = document.documentElement.scrollHeight;
      if (window.innerHeight + y >= docHeight - 100) {
        setActiveNav((prev) => (prev === 'Contact' ? prev : 'Contact'));
        return;
      }

      const probeY = y + Math.min(window.innerHeight * 0.35, 280);
      let current = 'Home';

      for (const link of NAV_LINKS) {
        const el = document.querySelector(link.target);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + y;
        if (top <= probeY) {
          current = link.label;
        }
      }

      setActiveNav((prev) => (prev === current ? prev : current));
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  // Clean up click-lock timeout on unmount
  useEffect(() => {
    return () => {
      if (clickLockRef.current !== null) {
        window.clearTimeout(clickLockRef.current);
      }
    };
  }, []);

  // Lock body scroll & close mobile menu on Escape
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const scrollToTarget = useCallback(
    (link: NavLinkItem) => {
      setActiveNav(link.label);
      setMenuOpen(false);

      if (clickLockRef.current !== null) {
        window.clearTimeout(clickLockRef.current);
      }
      clickLockRef.current = window.setTimeout(() => {
        clickLockRef.current = null;
      }, 750);

      const behavior: ScrollBehavior = shouldReduceMotion ? 'auto' : 'smooth';

      if (link.target === '#hero') {
        window.scrollTo({ top: 0, behavior });
        return;
      }

      const targetEl = document.querySelector(link.target);
      if (targetEl) {
        const top =
          targetEl.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
        window.scrollTo({ top: Math.max(0, top), behavior });
      }
    },
    [shouldReduceMotion]
  );

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[100] pointer-events-none flex justify-center transition-[padding] duration-300 ease-out ${
        scrolled ? 'px-3 sm:px-5 pt-3 sm:pt-3.5' : 'px-4 sm:px-6 lg:px-10 pt-4 sm:pt-5'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className={`pointer-events-auto w-full flex items-center justify-end xl:grid xl:grid-cols-[1fr_auto_1fr] transition-[max-width,padding,background-color,border-color,box-shadow,border-radius] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'max-w-[1160px] px-4 sm:px-5 xl:px-6 py-2 rounded-full bg-[#0A0A0C]/88 border border-white/[0.14] shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl'
            : 'max-w-[1440px] px-2 sm:px-3 xl:px-4 py-2 rounded-full bg-transparent border border-transparent shadow-none'
        }`}
      >
        {/* Left spacer on desktop to keep links centered */}
        <div className="hidden xl:block" aria-hidden="true" />

        {/* Center: Desktop Horizontal Links (all 8 exact labels) */}
        <ul className="hidden xl:flex items-center gap-1 2xl:gap-2.5 list-none m-0 p-0">
          {NAV_LINKS.map((link) => {
            const isActive = activeNav === link.label;
            return (
              <li key={link.label} className="shrink-0">
                <a
                  href={link.target}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget(link);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`!min-h-0 !min-w-0 relative inline-flex items-center justify-center rounded-full font-kanit font-medium uppercase tracking-[0.06em] whitespace-nowrap transition-[padding,color,font-size] duration-300 ${
                    scrolled
                      ? 'px-2.5 xl:px-3 py-1.5 text-[11px] xl:text-[12px]'
                      : 'px-3 xl:px-3.5 py-1.5 text-[12px] xl:text-[12.5px]'
                  } ${isActive ? 'text-white' : 'text-white/70 hover:text-white'}`}
                >
                  <span className="relative z-10">{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-indicator"
                      aria-hidden="true"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 360, damping: 32 }
                      }
                      className="absolute left-2.5 right-2.5 bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#F7B267] to-[#E88732]"
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right: Separate Capsule Resume Button + Tablet/Mobile Toggle */}
        <div className="flex items-center justify-end gap-2 shrink-0">
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className={`!min-h-0 !min-w-0 inline-flex items-center justify-center rounded-full border font-kanit font-medium uppercase tracking-[0.1em] whitespace-nowrap transition-all duration-200 cursor-pointer ${
              scrolled
                ? 'px-4 sm:px-5 py-1.5 text-[11px] sm:text-xs bg-white/[0.06] border-white/20 text-white hover:border-[#E88732]/75 hover:bg-[#E88732]/15'
                : 'px-5 sm:px-6 py-2 text-[11px] sm:text-xs bg-[#0A0A0C]/75 border-white/15 text-white/95 hover:text-white hover:border-[#E88732]/70 backdrop-blur-md'
            }`}
          >
            Resume
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="compact-nav-menu"
            className="xl:hidden !min-h-0 !min-w-0 w-9 h-9 inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white hover:border-[#E88732]/65 transition-colors duration-200 cursor-pointer"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Tablet / Mobile Accessible Dropdown Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="compact-nav-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="xl:hidden pointer-events-auto fixed top-[72px] left-3 right-3 sm:left-5 sm:right-5 max-w-md ml-auto rounded-2xl border border-white/[0.14] bg-[#0A0A0C]/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-3 flex flex-col gap-1 z-[110]"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeNav === link.label;
              return (
                <a
                  key={link.label}
                  href={link.target}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget(link);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`!min-h-0 !min-w-0 flex items-center justify-between px-4 py-2.5 rounded-xl font-kanit font-medium uppercase tracking-[0.08em] text-xs transition-colors duration-200 ${
                    isActive
                      ? 'bg-[#E88732]/15 text-white border border-[#E88732]/40'
                      : 'text-white/75 hover:text-white hover:bg-white/[0.06] border border-transparent'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#F4A34F]"
                    />
                  )}
                </a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
