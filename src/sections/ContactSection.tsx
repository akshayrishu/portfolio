import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, Download, FileText, Phone } from 'lucide-react';

/* ── Verified Contact Links ─────────────────────────────────── */
const CONTACT_EMAIL = 'akshayrishu58553@gmail.com';
const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}`;
const CONTACT_PHONE_DISPLAY = '+91 7807963228';
const CONTACT_PHONE_TEL = '+917807963228';
const INSTAGRAM_URL = 'https://www.instagram.com/akshay_thakur_17_/';
const LINKEDIN_URL =
  'https://www.linkedin.com/in/akshay-thakur-948385324?utm_source=share_via&utm_content=profile&utm_medium=member_android';
const GITHUB_URL = 'https://github.com/akshayrishu';
const RESUME_PDF_URL = '/resume.pdf';

/* ── Authentic Brand SVG Icons ──────────────────────────────── */
const GmailIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      className="fill-current transition-colors duration-300 group-hover:fill-[#EA4335]"
      d="M20 4H4C2.9 4 2 4.9 2 6v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4.24-8 5-8-5V6l8 5 8-5v2.24Z"
    />
  </svg>
);

const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="ig-brand-grad" cx="30%" cy="107%" r="150%">
        <stop offset="0%" stopColor="#FDF497" />
        <stop offset="5%" stopColor="#FDF497" />
        <stop offset="45%" stopColor="#FD5949" />
        <stop offset="60%" stopColor="#D6249F" />
        <stop offset="90%" stopColor="#285AEB" />
      </radialGradient>
    </defs>
    {/* White default stroke/dot */}
    <g className="transition-opacity duration-300 group-hover:opacity-0">
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="17.35" cy="6.65" r="1.2" fill="currentColor" />
    </g>
    {/* Original Instagram brand gradient on hover */}
    <g className="opacity-0 transition-opacity duration-300 group-hover:opacity-100">
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25" stroke="url(#ig-brand-grad)" strokeWidth="2.1" />
      <circle cx="12" cy="12" r="4.2" stroke="url(#ig-brand-grad)" strokeWidth="2.1" />
      <circle cx="17.35" cy="6.65" r="1.25" fill="url(#ig-brand-grad)" />
    </g>
  </svg>
);

const LinkedInIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.34 17.34V10.04H5.91V17.34H8.34ZM7.12 9.04C7.97 9.04 8.49 8.48 8.49 7.77C8.48 7.05 7.97 6.5 7.14 6.5C6.31 6.5 5.77 7.05 5.77 7.77C5.77 8.48 6.29 9.04 7.11 9.04H7.12ZM18.09 17.34V13.15C18.09 10.9 16.89 9.86 15.29 9.86C14 9.86 13.42 10.57 13.1 11.07V10.04H10.67C10.7 10.73 10.67 17.34 10.67 17.34H13.1V13.26C13.1 13.04 13.12 12.82 13.18 12.66C13.36 12.22 13.76 11.77 14.44 11.77C15.32 11.77 15.67 12.44 15.67 13.42V17.34H18.09Z" />
  </svg>
);

const GitHubIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
    />
  </svg>
);

/* ── Zero-Rerender Cursor-Following 3D Tilt Wrapper ─────────── */
interface TiltCardProps {
  children: React.ReactNode;
  index: number;
  enableTilt: boolean;
  shouldReduceMotion: boolean;
  className?: string;
}

const TiltCard: React.FC<TiltCardProps> = ({
  children,
  index,
  enableTilt,
  shouldReduceMotion,
  className = '',
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawY = useMotionValue(0);

  const rotateX = useSpring(rawRx, { stiffness: 260, damping: 22, mass: 0.5 });
  const rotateY = useSpring(rawRy, { stiffness: 260, damping: 22, mass: 0.5 });
  const hoverY = useSpring(rawY, { stiffness: 300, damping: 24, mass: 0.5 });

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enableTilt || e.pointerType !== 'mouse' || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      rawRx.set(-py * 9); // max ±4.5deg
      rawRy.set(px * 10); // max ±5deg
      rawY.set(-4);
    },
    [enableTilt, rawRx, rawRy, rawY]
  );

  const handlePointerLeave = useCallback(() => {
    rawRx.set(0);
    rawRy.set(0);
    rawY.set(0);
  }, [rawRx, rawRy, rawY]);

  // Alternating upward / downward stagger entrance (115ms interval)
  const initialY = index % 2 === 0 ? 28 : -20;

  return (
    <motion.div
      initial={
        shouldReduceMotion
          ? false
          : { opacity: 0, y: initialY, scale: 0.96, filter: 'blur(6px)' }
      }
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.6,
        delay: shouldReduceMotion ? 0 : index * 0.115,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: 900 }}
      className={className}
    >
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          enableTilt
            ? { rotateX, rotateY, y: hoverY, transformStyle: 'preserve-3d' }
            : undefined
        }
        className="h-full will-change-transform"
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

/* ── Contact Data ───────────────────────────────────────────── */
interface ContactCardItem {
  id: string;
  label: string;
  value: string;
  href: string;
  external?: boolean;
  icon: React.ReactNode;
  hoverClass: string;
}

const contactItems: ContactCardItem[] = [
  {
    id: 'gmail',
    label: 'Gmail',
    value: CONTACT_EMAIL,
    href: GMAIL_COMPOSE_URL,
    external: true,
    icon: <GmailIcon className="w-6 h-6 text-white contact-icon-gmail" />,
    hoverClass: 'hover:border-[#EA4335]/50',
  },
  {
    id: 'phone',
    label: 'Mobile Number',
    value: CONTACT_PHONE_DISPLAY,
    href: `tel:${CONTACT_PHONE_TEL}`,
    icon: (
      <Phone
        className="w-5 h-5 text-white transition-colors duration-300 group-hover:text-[#E99543] contact-icon-phone"
        aria-hidden="true"
      />
    ),
    hoverClass: 'hover:border-[#E99543]/55',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    value: '@akshay_thakur_17_',
    href: INSTAGRAM_URL,
    external: true,
    icon: (
      <InstagramIcon className="w-6 h-6 text-white transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-[8deg]" />
    ),
    hoverClass: 'hover:border-[#E4405F]/50',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    value: 'Akshay Thakur',
    href: LINKEDIN_URL,
    external: true,
    icon: (
      <LinkedInIcon className="w-6 h-6 text-white transition-all duration-300 ease-out group-hover:text-[#0A66C2] group-hover:-translate-y-0.5 group-hover:scale-110" />
    ),
    hoverClass: 'hover:border-[#0A66C2]/55',
  },
  {
    id: 'github',
    label: 'GitHub',
    value: '@akshayrishu',
    href: GITHUB_URL,
    external: true,
    icon: (
      <GitHubIcon className="w-6 h-6 text-white transition-all duration-300 ease-out group-hover:text-[#181717] group-hover:bg-white group-hover:rounded-full group-hover:p-[2px] group-hover:scale-110 group-hover:rotate-[10deg]" />
    ),
    hoverClass: 'hover:border-white/45',
  },
];

/* ── Main Contact Section ───────────────────────────────────── */
export const ContactSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [canHoverTilt, setCanHoverTilt] = useState(false);

  // Disable 3D tilt on touch/coarse-pointer devices & reduced motion
  useEffect(() => {
    if (shouldReduceMotion || typeof window === 'undefined') {
      setCanHoverTilt(false);
      return;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHoverTilt(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [shouldReduceMotion]);

  // Subtle reversible scroll-linked heading depth
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const headingDriftY = useTransform(scrollYProgress, [0, 1], [16, -12]);

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Contact"
      className="relative w-full bg-[#000000] text-[#FFFFFF] px-4 sm:px-8 md:px-10 lg:px-14 pt-14 sm:pt-16 md:pt-20 pb-12 sm:pb-14 md:pb-16 z-40"
    >
      {/* Hover-only icon micro-animations (zero continuous CPU usage) */}
      <style>{`
        @keyframes contact-mail-nudge {
          0%, 100% { transform: translateY(0) scale(1); }
          35% { transform: translateY(-3px) scale(1.1) rotate(-3deg); }
          70% { transform: translateY(1px) scale(1.06) rotate(2deg); }
        }
        @keyframes contact-phone-ring {
          0%, 100% { transform: rotate(0deg) scale(1); }
          20% { transform: rotate(-14deg) scale(1.1); }
          40% { transform: rotate(12deg) scale(1.1); }
          60% { transform: rotate(-9deg) scale(1.08); }
          80% { transform: rotate(6deg) scale(1.04); }
        }
        @media (prefers-reduced-motion: no-preference) {
          .group:hover .contact-icon-gmail {
            animation: contact-mail-nudge 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .group:hover .contact-icon-phone {
            animation: contact-phone-ring 0.55s ease-in-out forwards;
          }
        }
      `}</style>

      <div className="max-w-5xl 2xl:max-w-6xl mx-auto w-full flex flex-col items-center">
        {/* Heading — smooth blur-to-sharp reveal + subtle scroll depth */}
        <motion.div
          style={shouldReduceMotion ? undefined : { y: headingDriftY }}
          className="w-full text-center mb-8 sm:mb-10 md:mb-12"
        >
          <motion.h2
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: 28, filter: 'blur(8px)' }
            }
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="section-title font-kanit uppercase text-white mb-3"
          >
            LET&apos;S TALK
          </motion.h2>
        </motion.div>

        {/* Contact Grid (5 Direct Channels + Resume Card) */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {contactItems.map((item, idx) => (
            <TiltCard
              key={item.id}
              index={idx}
              enableTilt={canHoverTilt}
              shouldReduceMotion={shouldReduceMotion}
              className="h-full"
            >
              <a
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                aria-label={`${item.label}: ${item.value}`}
                title={
                  item.id === 'gmail'
                    ? `Compose email to ${CONTACT_EMAIL} in Gmail`
                    : undefined
                }
                className={`group !min-h-0 !min-w-0 relative h-full flex items-center justify-between gap-4 rounded-2xl border border-white/[0.12] bg-[#000000] px-5 py-5 cursor-pointer transition-colors duration-300 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99543]/70 ${item.hoverClass}`}
              >
                <div className="flex items-center gap-4 min-w-0 pointer-events-none">
                  <span className="w-11 h-11 rounded-xl border border-white/[0.12] bg-[#070709] flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:border-white/25">
                    {item.icon}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D7E2EA]/55">
                      {item.label}
                    </span>
                    <span className="font-kanit font-normal text-sm sm:text-[15px] text-white truncate mt-0.5">
                      {item.value}
                    </span>
                  </div>
                </div>

                <ArrowUpRight
                  className="w-4 h-4 text-white/45 shrink-0 pointer-events-none transition-all duration-300 ease-out group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </TiltCard>
          ))}

          {/* Resume Card (View + Download PDF) */}
          <TiltCard
            index={contactItems.length}
            enableTilt={canHoverTilt}
            shouldReduceMotion={shouldReduceMotion}
            className="h-full"
          >
            <div className="group relative h-full flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.15] bg-[#000000] px-5 py-4 transition-colors duration-300 hover:border-[#E99543]/60">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl border border-white/[0.12] bg-[#070709] flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:border-[#E99543]/50">
                  <FileText
                    className="w-5 h-5 text-white transition-all duration-300 ease-out group-hover:text-[#E99543] group-hover:-translate-y-0.5 group-hover:scale-110"
                    aria-hidden="true"
                  />
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#E99543]">
                    Resume
                  </span>
                  <span className="font-kanit font-normal text-sm text-white truncate">
                    Curriculum Vitae (PDF)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <a
                  href={RESUME_PDF_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/view !min-h-0 !min-w-0 flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-[#000000] hover:border-[#E99543] hover:bg-[#E99543]/15 px-3.5 py-2 font-kanit font-medium text-[11px] uppercase tracking-[0.1em] text-white transition-all duration-250 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99543]/70"
                >
                  <span>View Resume</span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 transition-transform duration-250 ease-out group-hover/view:translate-x-0.5 group-hover/view:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={RESUME_PDF_URL}
                  download="Akshay_Thakur_Resume.pdf"
                  aria-label="Download Resume PDF"
                  title="Download Resume PDF"
                  className="group/dl !min-h-0 !min-w-0 inline-flex items-center justify-center rounded-full border border-white/20 bg-[#000000] hover:border-[#E99543] hover:bg-[#E99543]/15 w-9 h-9 text-white transition-all duration-250 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99543]/70"
                >
                  <Download
                    className="w-3.5 h-3.5 transition-transform duration-250 ease-out group-hover/dl:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
