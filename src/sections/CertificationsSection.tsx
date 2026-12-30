import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from 'framer-motion';
import { FadeIn } from '../components/FadeIn';

interface Certificate {
  id: string;
  title: string;
  subtitle: string;
  issuer: string;
  date: string;
  description: string;
  color: string;
  glowClass: string;
  image: string;
}

const certificates: Certificate[] = [
  {
    id: '01',
    title: 'Azure AI Fundamentals',
    subtitle: 'Microsoft Certified',
    issuer: 'Microsoft',
    date: 'November 22, 2024',
    description:
      'Validated foundational knowledge of AI workloads and considerations for responsible AI implementation on Azure. Covers machine learning, computer vision, natural language processing, and conversational AI services — demonstrating a strong grasp of cloud-based artificial intelligence.',
    color: '#0078D4',
    glowClass: 'cert-glow-blue',
    image: '/Screenshot 2026-07-06 055510.webp',
  },
  {
    id: '02',
    title: 'Azure Fundamentals',
    subtitle: 'Microsoft Certified',
    issuer: 'Microsoft',
    date: 'June 27, 2025',
    description:
      'Demonstrated core knowledge of cloud concepts and Microsoft Azure services, including compute, networking, storage, and security. This certification confirms a solid understanding of cloud architecture and the ability to navigate the Azure ecosystem with confidence.',
    color: '#00B4D8',
    glowClass: 'cert-glow-cyan',
    image: '/Screenshot 2026-07-06 055534.webp',
  },
  {
    id: '03',
    title: 'Azure Data Fundamentals',
    subtitle: 'Microsoft Certified',
    issuer: 'Microsoft',
    date: 'August 14, 2025',
    description:
      'Proven expertise in core data concepts and Azure data services, including relational and non-relational databases, analytics workloads, and data processing. This certification reflects the ability to work with modern data platforms to drive insights and decisions.',
    color: '#7B2FBE',
    glowClass: 'cert-glow-purple',
    image: '/Screenshot 2026-07-06 055605.webp',
  },
];

/* ─── Lightbox ─────────────────────────────────────────────── */
interface LightboxProps {
  cert: Certificate | null;
  onClose: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ cert, onClose }) => {
  useEffect(() => {
    if (!cert) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [cert, onClose]);

  if (!cert) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.88)',
        backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
        animation: 'lbFadeIn 0.25s ease',
        padding: '16px',
      }}
    >
      <style>{`
        @keyframes lbFadeIn  { from { opacity:0; } to { opacity:1; } }
        @keyframes lbScaleIn { from { opacity:0; transform:scale(0.92); } to { opacity:1; transform:scale(1); } }
        @media (prefers-reduced-motion: reduce) {
          .cert-lightbox-panel { animation: none !important; }
        }
      `}</style>

      <div
        className="cert-lightbox-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          maxWidth: '90vw', maxHeight: '90vh',
          animation: 'lbScaleIn 0.28s cubic-bezier(0.34,1.56,0.64,1)',
          borderRadius: '20px', overflow: 'hidden',
          boxShadow: `0 0 80px ${cert.color}55, 0 30px 80px rgba(0,0,0,0.7)`,
          border: `2px solid ${cert.color}55`,
        }}
      >
        <img
          src={cert.image}
          alt={`${cert.title} Certificate`}
          style={{ display: 'block', maxWidth: '88vw', maxHeight: '85vh', width: 'auto', height: 'auto', objectFit: 'contain' }}
        />

        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute', top: '12px', right: '12px',
            width: '44px', height: '44px', borderRadius: '50%',
            background: 'rgba(0,0,0,0.65)', border: '1px solid rgba(255,255,255,0.2)',
            color: '#fff', fontSize: '18px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(6px)', transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.65)')}
        >✕</button>

        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'linear-gradient(transparent, rgba(0,0,0,0.75))',
          padding: '28px 16px 14px',
          display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '6px',
        }}>
          <div>
            <p style={{ fontFamily: 'Kanit, sans-serif', color: 'rgba(255,255,255,0.5)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.15em', margin: 0 }}>{cert.subtitle}</p>
            <p style={{ fontFamily: 'Kanit, sans-serif', color: '#fff', fontSize: '15px', fontWeight: 700, textTransform: 'uppercase', margin: 0 }}>{cert.title}</p>
          </div>
          <span style={{ fontFamily: 'Kanit, sans-serif', color: 'rgba(255,255,255,0.4)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{cert.date}</span>
        </div>
      </div>

      <p style={{
        position: 'absolute', bottom: '18px', left: '50%', transform: 'translateX(-50%)',
        fontFamily: 'Kanit, sans-serif', color: 'rgba(255,255,255,0.25)',
        fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.14em',
        maxWidth: '92vw', textAlign: 'center',
      }}>Click anywhere or press Esc to close</p>
    </div>
  );
};

/* ─── Stacked Certificate Card (direct sticky sibling) ───────── */
interface StackedCertCardProps {
  cert: Certificate;
  index: number;
  totalCards: number;
  stackProgress: MotionValue<number>;
  shouldReduceMotion: boolean;
  onSelectImage: (cert: Certificate) => void;
}

const StackedCertCard: React.FC<StackedCertCardProps> = ({
  cert,
  index,
  totalCards,
  stackProgress,
  shouldReduceMotion,
  onSelectImage,
}) => {
  const isLast = index === totalCards - 1;
  const step = totalCards > 1 ? 1 / (totalCards - 1) : 1;
  const scaleStart = Math.min(1, index * step + step * 0.2);
  const targetScale = 1 - (totalCards - 1 - index) * 0.03;
  const scale = useTransform(
    stackProgress,
    [scaleStart, 1],
    [1, isLast ? 1 : targetScale]
  );

  const stickyTop = `calc(5rem + ${index * 20}px)`;

  return (
    <motion.div
      style={
        shouldReduceMotion
          ? { zIndex: index + 1 }
          : {
              scale,
              top: stickyTop,
              zIndex: index + 1,
              transformOrigin: 'top center',
            }
      }
      className={`relative w-full ${
        shouldReduceMotion ? '' : 'lg:sticky'
      } ${
        isLast ? 'mb-0' : 'mb-6 sm:mb-8 lg:mb-[24vh]'
      } rounded-[24px] sm:rounded-[32px] bg-[#000000] will-change-transform`}
    >
      <div className={`cert-card ${cert.glowClass} relative w-full rounded-[24px] sm:rounded-[32px] bg-white/5 overflow-hidden`}>
        <div
          className="cert-strip absolute top-0 left-0 right-0 h-[2px]"
          style={{ background: `linear-gradient(90deg, transparent, ${cert.color}, transparent)` }}
        />

        <div className="flex flex-col lg:flex-row items-start gap-5 sm:gap-8 md:gap-10 p-4 sm:p-8 md:p-10">
          {/* Number */}
          <div className="flex-shrink-0 flex flex-row lg:flex-col items-center lg:items-start gap-4 lg:gap-3">
            <span className="cert-num font-kanit font-black text-[clamp(2.5rem,8vw,100px)] leading-none select-none">
              {cert.id}
            </span>
          </div>

          {/* Text content */}
          <div className="flex flex-col flex-grow gap-3">
            <div className="flex items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-kanit font-medium uppercase tracking-widest"
                style={{ background: `${cert.color}22`, color: cert.color, border: `1px solid ${cert.color}44` }}
              >
                <svg width="12" height="12" viewBox="0 0 21 21" fill="none">
                  <rect x="0" y="0" width="10" height="10" fill="#F25022" />
                  <rect x="11" y="0" width="10" height="10" fill="#7FBA00" />
                  <rect x="0" y="11" width="10" height="10" fill="#00A4EF" />
                  <rect x="11" y="11" width="10" height="10" fill="#FFB900" />
                </svg>
                {cert.issuer} Certified
              </span>
            </div>

            <div>
              <p className="font-kanit font-light text-[#D7E2EA]/50 uppercase tracking-widest text-[10px] sm:text-xs mb-1">
                {cert.subtitle}
              </p>
              <h3 className="cert-title font-kanit font-black uppercase tracking-tight text-[clamp(1.35rem,3.5vw,2.8rem)] leading-tight break-words">
                {cert.title}
              </h3>
            </div>

            <p className="font-kanit font-light leading-relaxed text-[#D7E2EA]/55 text-[clamp(0.82rem,1.4vw,1.1rem)] max-w-2xl">
              {cert.description}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-2 pt-4 border-t border-white/[0.08]">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: cert.color }} />
                <span className="font-kanit font-light text-[#D7E2EA]/40 text-xs uppercase tracking-widest">
                  Issued · {cert.date}
                </span>
              </div>
              <span className="font-kanit font-medium text-[10px] sm:text-xs uppercase tracking-widest px-3 py-1 rounded-full border border-white/10 text-[#D7E2EA]/40">
                Fundamentals
              </span>
            </div>
          </div>

          {/* Certificate image (keyboard-accessible button trigger) */}
          <div className="w-full lg:w-[42%] flex-shrink-0 mt-2 lg:mt-0">
            <button
              type="button"
              aria-label={`View ${cert.title} certificate fullscreen`}
              className="cert-img-wrap !min-h-0 !min-w-0 block p-0 bg-transparent w-full rounded-[14px] sm:rounded-[18px] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              style={{ border: `1.5px solid ${cert.color}44` }}
              onClick={() => onSelectImage(cert)}
            >
              <img
                src={cert.image}
                alt={`${cert.title} Certificate`}
                className="w-full h-auto object-cover block"
                loading="lazy"
                width="600"
                height="450"
                decoding="async"
              />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

/* ─── Main Section ───────────────────────────────────────────── */
export const CertificationsSection: React.FC = () => {
  const [lightboxCert, setLightboxCert] = useState<Certificate | null>(null);
  const closeLightbox = useCallback(() => setLightboxCert(null), []);
  const stackRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const { scrollYProgress: stackProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  });

  return (
    <>
      <style>{`
        .cert-card {
          transition: box-shadow 0.4s ease, border-color 0.4s ease;
          border: 1px solid rgba(255,255,255,0.10);
        }
        .cert-card .cert-strip { opacity: 0.3; transition: opacity 0.4s ease; }
        .cert-card:hover .cert-strip { opacity: 1; }

        .cert-card .cert-num { transition: color 0.3s ease; color: rgba(215,226,234,0.20); }
        .cert-card:hover .cert-num { color: rgba(215,226,234,0.45); }

        .cert-card .cert-title { transition: color 0.3s ease; color: #D7E2EA; }
        .cert-card:hover .cert-title { color: #ffffff; }

        .cert-img-wrap { transition: transform 0.35s ease; cursor: zoom-in; }
        .cert-img-wrap:hover { transform: scale(1.03); }

        .cert-glow-blue:hover   { box-shadow: 0 0 40px rgba(0,120,212,0.20), 0 0 0 1px rgba(0,120,212,0.35); border-color: rgba(0,120,212,0.35); }
        .cert-glow-cyan:hover   { box-shadow: 0 0 40px rgba(0,180,216,0.20), 0 0 0 1px rgba(0,180,216,0.35); border-color: rgba(0,180,216,0.35); }
        .cert-glow-purple:hover { box-shadow: 0 0 40px rgba(123,47,190,0.20), 0 0 0 1px rgba(123,47,190,0.35); border-color: rgba(123,47,190,0.35); }
      `}</style>

      <Lightbox cert={lightboxCert} onClose={closeLightbox} />

      <section
        id="certifications"
        className="relative bg-[#000000] text-[#D7E2EA] w-full rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-14 sm:py-16 md:py-20 z-40"
        // Override global `section { overflow-x: hidden }` so position: sticky pins properly
        style={{ overflowX: 'clip' }}
      >
        <div className="max-w-5xl mx-auto w-full flex flex-col relative z-10">
          <FadeIn delay={0} y={30} className="w-full text-center mb-8 sm:mb-10 md:mb-12">
            <h2 className="section-title font-kanit uppercase">
              Certified
            </h2>
          </FadeIn>

          <div ref={stackRef} className="relative w-full flex flex-col">
            {certificates.map((cert, index) => (
              <StackedCertCard
                key={cert.id}
                cert={cert}
                index={index}
                totalCards={certificates.length}
                stackProgress={stackProgress}
                shouldReduceMotion={shouldReduceMotion}
                onSelectImage={setLightboxCert}
              />
            ))}
          </div>

          
        </div>
      </section>
    </>
  );
};

export default CertificationsSection;
