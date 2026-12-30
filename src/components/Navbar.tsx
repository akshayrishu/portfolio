import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  Cpu,
  FileText,
  FolderGit2,
  GraduationCap,
  Home,
  Mail,
  Menu,
  Sparkles,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';

interface NavItem {
  label: string;
  target: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', target: '#hero', icon: Home },
  { label: 'About', target: '#about', icon: UserRound },
  { label: 'Technical Skills', target: '#services', icon: Cpu },
  { label: 'Projects', target: '#projects', icon: FolderGit2 },
  { label: 'Education', target: '#education', icon: GraduationCap },
  { label: 'Certificates', target: '#certifications', icon: Award },
  { label: 'Soft Skills', target: '#soft-skills', icon: Sparkles },
  { label: 'Contact', target: '#contact', icon: Mail },
];

const SLOT_PERCENT = 100 / NAV_ITEMS.length;
const NAVBAR_OFFSET = 86;

interface NavbarProps {
  onResumeClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [travelSkew, setTravelSkew] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const clickLockRef = useRef<number | null>(null);
  const skewTimerRef = useRef<number | null>(null);
  const prevIndexRef = useRef(0);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Lock background scrolling & allow Escape to close when the mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 640) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen]);

  // Subtle tilt/stretch pulse whenever the spotlight travels to a new slot
  useEffect(() => {
    const delta = activeIndex - prevIndexRef.current;
    prevIndexRef.current = activeIndex;
    if (shouldReduceMotion || delta === 0) return;

    const direction = delta > 0 ? -1 : 1;
    const mag = Math.min(7, Math.abs(delta) * 2.2);
    setTravelSkew(direction * mag);

    if (skewTimerRef.current !== null) window.clearTimeout(skewTimerRef.current);
    skewTimerRef.current = window.setTimeout(() => {
      setTravelSkew(0);
      skewTimerRef.current = null;
    }, 240);
  }, [activeIndex, shouldReduceMotion]);

  // Dynamic rAF-throttled scroll-spy (handles React.lazy() sections & tall pinned sections)
  useEffect(() => {
    let rafId: number | null = null;

    const updateFromScroll = () => {
      rafId = null;
      if (clickLockRef.current !== null) return;

      const y = window.scrollY;
      if (y < 80) {
        setActiveIndex((prev) => (prev === 0 ? prev : 0));
        return;
      }

      const docHeight = document.documentElement.scrollHeight;
      if (window.innerHeight + y >= docHeight - 100) {
        const last = NAV_ITEMS.length - 1;
        setActiveIndex((prev) => (prev === last ? prev : last));
        return;
      }

      const probeY = y + Math.min(window.innerHeight * 0.35, 280);
      let currentIdx = 0;

      for (let i = 0; i < NAV_ITEMS.length; i++) {
        const el = document.querySelector(NAV_ITEMS[i].target);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + y;
        if (top <= probeY) {
          currentIdx = i;
        }
      }

      setActiveIndex((prev) => (prev === currentIdx ? prev : currentIdx));
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (clickLockRef.current !== null) window.clearTimeout(clickLockRef.current);
      if (skewTimerRef.current !== null) window.clearTimeout(skewTimerRef.current);
    };
  }, []);

  const navigateTo = useCallback(
    (index: number) => {
      const item = NAV_ITEMS[index];
      if (!item) return;

      setActiveIndex(index);
      setMobileMenuOpen(false);

      if (clickLockRef.current !== null) window.clearTimeout(clickLockRef.current);
      clickLockRef.current = window.setTimeout(() => {
        clickLockRef.current = null;
      }, 750);

      const behavior: ScrollBehavior = shouldReduceMotion ? 'auto' : 'smooth';

      if (item.target === '#hero') {
        window.scrollTo({ top: 0, behavior });
        return;
      }

      const targetEl = document.querySelector(item.target);
      if (targetEl) {
        const top = targetEl.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
        window.scrollTo({ top: Math.max(0, top), behavior });
      }
    },
    [shouldReduceMotion]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, index: number) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = (index + 1) % NAV_ITEMS.length;
        navigateTo(next);
        buttonRefs.current[next]?.focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = (index - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
        navigateTo(prev);
        buttonRefs.current[prev]?.focus();
      }
    },
    [navigateTo]
  );

  return (
    <header className="psn-header">
      <style>{`
        .psn-header {
          position: fixed;
          top: 14px;
          left: 0;
          right: 0;
          z-index: 100;
          display: flex;
          justify-content: center;
          padding: 0 8px;
          pointer-events: none;
        }

        .psn-dock {
          pointer-events: auto;
          position: relative;
          display: flex;
          align-items: center;
          width: min(610px, calc(100vw - 16px));
          height: 68px;
          border-radius: 22px;
          background: rgba(10, 10, 10, 0.42);
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow:
            0 18px 46px rgba(0, 0, 0, 0.62),
            0 0 28px rgba(233, 149, 67, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.12),
            inset 0 -1px 0 rgba(233, 149, 67, 0.08);
          backdrop-filter: blur(16px) saturate(140%);
          -webkit-backdrop-filter: blur(16px) saturate(140%);
          overflow: visible;
        }

        .psn-track {
          position: relative;
          flex: 1 1 auto;
          display: grid;
          grid-template-columns: repeat(${NAV_ITEMS.length}, minmax(0, 1fr));
          height: 100%;
          border-radius: 22px 0 0 22px;
          overflow: hidden;
        }

        /* Exactly ONE moving overhead spotlight cone + orange top indicator bar */
        .psn-spotlight-slot {
          position: absolute;
          top: 0;
          bottom: 0;
          width: ${SLOT_PERCENT}%;
          pointer-events: none;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          will-change: left, transform;
        }

        .psn-indicator {
          width: min(46px, 72%);
          height: 5px;
          border-radius: 0 0 6px 6px;
          background: #E99543;
          box-shadow:
            0 0 12px rgba(233, 149, 67, 0.9),
            0 2px 20px rgba(233, 149, 67, 0.45);
          flex-shrink: 0;
        }

        .psn-cone {
          position: relative;
          width: 100%;
          flex: 1 1 auto;
          margin-top: -1px;
          background: linear-gradient(
            180deg,
            rgba(233, 149, 67, 0.30) 0%,
            rgba(233, 149, 67, 0.11) 48%,
            rgba(233, 149, 67, 0.015) 100%
          );
          clip-path: polygon(26% 0%, 74% 0%, 100% 100%, 0% 100%);
        }

        .psn-cone::after {
          content: '';
          position: absolute;
          left: 12%;
          right: 12%;
          bottom: -8px;
          height: 22px;
          border-radius: 50%;
          background: rgba(233, 149, 67, 0.22);
          filter: blur(10px);
          pointer-events: none;
        }

        .psn-btn {
          position: relative;
          z-index: 2;
          appearance: none;
          background: transparent;
          border: 0;
          padding: 0;
          margin: 0;
          min-width: 0;
          min-height: 0;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #707070;
          transition: color 220ms ease;
          -webkit-tap-highlight-color: transparent;
          outline: none;
        }

        .psn-btn:hover {
          color: #E99543;
        }

        .psn-btn[aria-current="page"] {
          color: #FFFFFF;
        }

        .psn-btn:focus-visible {
          box-shadow: inset 0 0 0 2px rgba(233, 149, 67, 0.55);
          border-radius: 14px;
        }

        .psn-divider {
          width: 1px;
          height: 30px;
          background: rgba(255, 255, 255, 0.10);
          flex-shrink: 0;
        }

        .psn-resume {
          position: relative;
          z-index: 2;
          min-width: 0;
          min-height: 0;
          height: 100%;
          padding: 0 15px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: #E99543;
          font-family: 'Kanit', sans-serif;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          text-decoration: none;
          white-space: nowrap;
          border-radius: 0 22px 22px 0;
          transition: color 220ms ease, background-color 220ms ease;
          -webkit-tap-highlight-color: transparent;
        }

        .psn-resume:hover {
          color: #FFFFFF;
          background: rgba(233, 149, 67, 0.12);
        }

        .psn-resume:focus-visible {
          outline: 2px solid rgba(233, 149, 67, 0.6);
          outline-offset: -3px;
        }

        .psn-tooltip-layer {
          position: absolute;
          inset: 0;
          display: grid;
          grid-template-columns: repeat(${NAV_ITEMS.length}, minmax(0, 1fr));
          margin-right: 1px;
          pointer-events: none;
        }

        .psn-tooltip-cell {
          position: relative;
          height: 100%;
        }

        .psn-tooltip {
          position: absolute;
          top: calc(100% + 10px);
          left: 50%;
          transform: translateX(-50%);
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(10, 10, 10, 0.62);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(233, 149, 67, 0.30);
          color: #FFFFFF;
          font-family: 'Kanit', sans-serif;
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          white-space: nowrap;
          pointer-events: none;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.75);
          z-index: 20;
        }

        .psn-mobile-bar,
        .psn-mobile-backdrop,
        .psn-mobile-drawer {
          display: none;
        }

        @media (max-width: 640px) {
          .psn-header {
            top: 10px;
            padding: 0 10px;
          }
          .psn-dock {
            display: none;
          }
          .psn-mobile-bar {
            pointer-events: auto;
            width: 100%;
            max-width: 440px;
            height: 52px;
            padding: 0 6px 0 12px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            border-radius: 18px;
            background: rgba(10, 10, 10, 0.56);
            border: 1px solid rgba(255, 255, 255, 0.14);
            box-shadow:
              0 14px 36px rgba(0, 0, 0, 0.65),
              0 0 22px rgba(233, 149, 67, 0.08),
              inset 0 1px 0 rgba(255, 255, 255, 0.12);
            backdrop-filter: blur(16px) saturate(140%);
            -webkit-backdrop-filter: blur(16px) saturate(140%);
          }
          .psn-mobile-current {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            min-width: 0;
            color: #FFFFFF;
            font-family: 'Kanit', sans-serif;
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .psn-mobile-actions {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            flex-shrink: 0;
          }
          .psn-mobile-resume {
            min-width: 44px;
            min-height: 44px;
            padding: 0 10px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
            border-radius: 12px;
            color: #E99543;
            font-family: 'Kanit', sans-serif;
            font-size: 11px;
            font-weight: 500;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            text-decoration: none;
            transition: background-color 200ms ease, color 200ms ease;
            -webkit-tap-highlight-color: transparent;
          }
          .psn-mobile-resume:hover {
            color: #FFFFFF;
            background: rgba(233, 149, 67, 0.14);
          }
          .psn-mobile-toggle {
            appearance: none;
            min-width: 44px;
            min-height: 44px;
            border: 0;
            border-radius: 12px;
            background: rgba(255, 255, 255, 0.06);
            color: #FFFFFF;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: background-color 200ms ease, color 200ms ease;
            -webkit-tap-highlight-color: transparent;
          }
          .psn-mobile-toggle:hover {
            background: rgba(233, 149, 67, 0.16);
            color: #E99543;
          }
          .psn-mobile-backdrop {
            display: block;
            pointer-events: auto;
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.62);
            backdrop-filter: blur(4px);
            -webkit-backdrop-filter: blur(4px);
            z-index: 95;
          }
          .psn-mobile-drawer {
            display: flex;
            flex-direction: column;
            gap: 4px;
            pointer-events: auto;
            position: fixed;
            top: 70px;
            left: 10px;
            right: 10px;
            max-width: 440px;
            max-height: calc(100dvh - 88px);
            overflow-y: auto;
            margin: 0 auto;
            padding: 10px;
            border-radius: 20px;
            background: rgba(8, 8, 10, 0.90);
            border: 1px solid rgba(255, 255, 255, 0.14);
            box-shadow:
              0 20px 50px rgba(0, 0, 0, 0.85),
              0 0 28px rgba(233, 149, 67, 0.10);
            backdrop-filter: blur(18px) saturate(140%);
            -webkit-backdrop-filter: blur(18px) saturate(140%);
            z-index: 105;
          }
          .psn-mobile-item {
            appearance: none;
            width: 100%;
            min-height: 46px;
            padding: 0 14px;
            border: 1px solid transparent;
            border-radius: 13px;
            background: transparent;
            color: #D7E2EA;
            font-family: 'Kanit', sans-serif;
            font-size: 13px;
            font-weight: 500;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            display: flex;
            align-items: center;
            justify-content: flex-start;
            gap: 12px;
            cursor: pointer;
            transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease;
            -webkit-tap-highlight-color: transparent;
          }
          .psn-mobile-item[aria-current="page"] {
            background: rgba(233, 149, 67, 0.14);
            border-color: rgba(233, 149, 67, 0.36);
            color: #FFFFFF;
          }
          .psn-mobile-item:active {
            background: rgba(233, 149, 67, 0.22);
          }
          .psn-mobile-item-resume {
            margin-top: 4px;
            border-top: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 0 0 13px 13px;
            color: #E99543;
            text-decoration: none;
          }
        }
      `}</style>

      <nav className="psn-dock" aria-label="Primary navigation">
        <div className="psn-track-wrap" style={{ position: 'relative', flex: '1 1 auto', height: '100%' }}>
          <div className="psn-track">
            {/* Single moving spotlight cone + orange top indicator */}
            <motion.div
              className="psn-spotlight-slot"
              aria-hidden="true"
              initial={false}
              animate={{
                left: `${activeIndex * SLOT_PERCENT}%`,
                skewX: travelSkew,
                scaleX: travelSkew !== 0 ? 1.08 : 1,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      left: { type: 'spring', stiffness: 160, damping: 22, mass: 0.95 },
                      skewX: { type: 'spring', stiffness: 220, damping: 20 },
                      scaleX: { type: 'spring', stiffness: 220, damping: 20 },
                    }
              }
            >
              <span className="psn-indicator" />
              <span className="psn-cone" />
            </motion.div>

            {/* Navigation Icon Buttons */}
            {NAV_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.label}
                  ref={(el) => {
                    buttonRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigateTo(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="psn-btn"
                >
                  <motion.span
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : {
                            y: isActive ? -2 : 0,
                            scale: isActive ? 1.12 : 1,
                          }
                    }
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.88 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Icon
                      size={22}
                      strokeWidth={isActive ? 2.1 : 1.75}
                      style={{ width: 'clamp(17px, 2.2vw, 22px)', height: 'clamp(17px, 2.2vw, 22px)' }}
                      aria-hidden="true"
                    />
                  </motion.span>
                </button>
              );
            })}
          </div>

          {hoveredIndex !== null && (
            <div className="psn-tooltip-layer" aria-hidden="true">
              {NAV_ITEMS.map((item, idx) => (
                <div key={item.label} className="psn-tooltip-cell">
                  {hoveredIndex === idx && (
                    <span className="psn-tooltip">{item.label}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <span className="psn-divider" aria-hidden="true" />

        {/* Direct Resume PDF Link */}
        <a
          href="/resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Resume PDF"
          title="Open Resume PDF"
          className="psn-resume"
        >
          <FileText size={16} strokeWidth={1.9} aria-hidden="true" />
          <span className="psn-resume-label">Resume</span>
        </a>
      </nav>

      {/* Mobile Floating Translucent Bar + Hamburger Drawer (<= 640px only) */}
      <div className="psn-mobile-bar" role="navigation" aria-label="Mobile navigation">
        <span className="psn-mobile-current">
          {(() => {
            const ActiveIcon = NAV_ITEMS[activeIndex]?.icon ?? Home;
            return (
              <ActiveIcon
                size={16}
                strokeWidth={2}
                style={{ color: '#E99543', flexShrink: 0 }}
                aria-hidden="true"
              />
            );
          })()}
          <span>{NAV_ITEMS[activeIndex]?.label ?? 'Home'}</span>
        </span>

        <div className="psn-mobile-actions">
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Resume PDF"
            className="psn-mobile-resume"
          >
            <FileText size={15} strokeWidth={1.9} aria-hidden="true" />
            <span>CV</span>
          </a>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="psn-mobile-drawer"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="psn-mobile-toggle"
          >
            {mobileMenuOpen ? (
              <X size={20} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <>
          <div
            className="psn-mobile-backdrop"
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
          />
          <motion.nav
            id="psn-mobile-drawer"
            aria-label="Mobile navigation menu"
            className="psn-mobile-drawer"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {NAV_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.label}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigateTo(idx)}
                  className="psn-mobile-item"
                >
                  <Icon
                    size={18}
                    strokeWidth={isActive ? 2.1 : 1.75}
                    style={{ color: isActive ? '#E99543' : '#9E9E9E', flexShrink: 0 }}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="psn-mobile-item psn-mobile-item-resume"
            >
              <FileText size={18} strokeWidth={1.9} aria-hidden="true" />
              <span>Resume (PDF)</span>
            </a>
          </motion.nav>
        </>
      )}
    </header>
  );
};

export default Navbar;
