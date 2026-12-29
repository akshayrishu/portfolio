import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, Github, X } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════
   EXISTING PORTFOLIO PROJECT DATA (preserved strictly)
   ═══════════════════════════════════════════════════════════ */

interface ProjectImageItem {
  src: string;
  alt: string;
  width: number;
  height: number;
  objectFit?: 'cover' | 'contain';
  bgColor?: string;
}

interface Project {
  id: string;
  name: string;
  category: string;
  description: React.ReactNode;
  highlights: string[];
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
  images: ProjectImageItem[];
}

const projectsData: Project[] = [
  {
    id: '01',
    name: "Thakur's Court",
    category: 'AI & Legal Assistance',
    description:
      'An AI-powered legal assistance platform designed to make Indian law more accessible and easier to understand. It uses intelligent information retrieval to analyze legal queries and generate relevant, context-aware responses based on Indian statutes and case precedents. By combining keyword-based and semantic search, the platform identifies relevant legal information and provides source-based citations to support its answers, helping users explore legal topics more efficiently.',
    highlights: [
      'Combines keyword-based and semantic search over Indian law',
      'Context-aware responses grounded in statutes and case precedents',
      'Source-based citations supporting legal answers',
    ],
    tags: ['Legal AI', 'Information Retrieval', 'Semantic Search', 'Citations', 'Streamlit'],
    liveUrl: 'https://akshayrishu-legal-advisor-chatbot-app-mpvy8w.streamlit.app/',
    images: [
      {
        src: '/thakurs_court.png',
        alt: "Thakur's Court — Indian Legal AI Assistant",
        width: 1024,
        height: 447,
        objectFit: 'contain',
        bgColor: '#161616',
      },
    ],
  },
  {
    id: '02',
    name: 'LedgerLens',
    category: 'GST Reconciliation & ITC Intelligence',
    description:
      'LedgerLens is an intelligent GST reconciliation platform that simplifies invoice management and Input Tax Credit (ITC) verification for Chartered Accountants and accounting firms. It uses AI-powered document extraction to process invoices and automatically reconcile purchase records with GSTR-2B data. The platform identifies discrepancies, highlights potential ITC risks, and provides dashboards for tracking claimable credits and supplier mismatches, making GST compliance more accurate and efficient.',
    highlights: [
      'AI-powered GST extraction from PDFs, scans, and images',
      'Automated GSTR-2B reconciliation highlighting ITC risks & mismatches',
      'Centralized dashboard with RBAC, tenant isolation & audit trails',
    ],
    tags: ['AI Document Extraction', 'GST Reconciliation', 'GSTR-2B', 'RBAC', 'Audit Trails'],
    liveUrl: 'https://ledger-lens-blush.vercel.app/',
    images: [
      {
        src: '/ledgerlens.png',
        alt: 'LedgerLens — GST Invoice Reconciliation & ITC Intelligence Platform',
        width: 1024,
        height: 493,
        objectFit: 'contain',
        bgColor: '#FFFFFF',
      },
    ],
  },
  {
    id: '03',
    name: 'Driver Safety System',
    category: 'IoT',
    description:
      'Developed an IoT-based motorcycle safety prototype using Arduino Uno, ESP8266 Wi-Fi, an MQ-3 Alcohol Sensor, an IR Eye Blink Sensor, an OLED Display, and a Buzzer. The system detects alcohol consumption and driver drowsiness, provides instant visual and audio alerts, and uploads real-time sensor data to ThingSpeak for remote monitoring. Selected among the Top 3 projects in class for its technical implementation, innovation, and presentation quality.',
    highlights: [
      'Real-time alcohol & drowsiness sensing with instant alerts',
      'Live sensor data uploaded to ThingSpeak via ESP8266 Wi-Fi',
      'Selected among the Top 3 projects in class',
    ],
    tags: ['Arduino Uno', 'ESP8266 Wi-Fi', 'MQ-3 Sensor', 'IR Eye Blink', 'OLED & Buzzer', 'ThingSpeak'],
    images: [
      {
        src: '/mainproj3.webp',
        alt: 'Driver Safety System complete prototype',
        width: 1024,
        height: 768,
        objectFit: 'cover',
      },
      {
        src: '/proj32.webp',
        alt: 'Driver Safety System hardware wiring',
        width: 1024,
        height: 768,
        objectFit: 'cover',
      },
      {
        src: '/proj33.webp',
        alt: 'Driver Safety System ThingSpeak telemetry',
        width: 415,
        height: 310,
        objectFit: 'cover',
      },
    ],
  },
  {
    id: '04',
    name: 'CampusConnect',
    category: 'Campus Event Management & Placement Prediction',
    description:
      'CampusConnect is a full-stack platform designed to streamline campus event management and help students assess their placement readiness. It combines event management features with an ML-powered placement prediction system that analyzes student-related data to estimate placement outcomes. Built with React, Express, PostgreSQL, Redis, and FastAPI, the platform uses machine learning for predictive insights and Docker for containerized deployment, providing a scalable and integrated campus management experience.',
    highlights: [
      'Streamlines campus event management and student discovery',
      'ML-powered placement prediction analyzing student-related data',
      'Full-stack architecture with Redis caching & Docker deployment',
    ],
    tags: ['React', 'Express', 'PostgreSQL', 'Redis', 'FastAPI', 'Machine Learning', 'Docker'],
    liveUrl: 'https://campus-connect-akshay.vercel.app/',
    images: [
      {
        src: '/campusconnect.jpg',
        alt: 'CampusConnect — Campus Event Management & Placement Prediction Platform',
        width: 1024,
        height: 504,
        objectFit: 'contain',
        bgColor: '#FFFDF5',
      },
    ],
  },
  {
    id: '05',
    name: 'EcomGenie',
    category: 'Marketplace',
    description:
      'A modern Multi-Vendor E-Commerce Marketplace Platform bringing buyers, sellers & admins together. Smooth shopping, powerful seller tools, and a centralized admin dashboard for secure marketplace management.',
    highlights: [
      'Multi-vendor marketplace uniting buyers, sellers & admins',
      'Dedicated storefront browsing and seller management tools',
      'Centralized admin dashboard for secure platform oversight',
    ],
    tags: ['Multi-Vendor', 'Buyer Storefront', 'Seller Tools', 'Admin Dashboard'],
    images: [
      {
        src: '/ecomerce_main.webp',
        alt: 'EcomGenie primary marketplace view',
        width: 1200,
        height: 675,
        objectFit: 'cover',
      },
    ],
  },
  {
    id: '06',
    name: 'Deepfake Audio Detection',
    category: 'Machine Learning & Deep Learning',
    description: (
      <span>
        Collaborated in a group project to build a deepfake audio detection system using Machine Learning and Deep Learning techniques. Implemented audio preprocessing, MFCC feature extraction, and compared multiple models, with a{' '}
        <strong className="font-semibold text-white">Transformer achieving 91.26% accuracy</strong>{' '}
        for detecting AI-generated and real speech.
      </span>
    ),
    highlights: [
      'Audio preprocessing & MFCC feature extraction pipeline',
      'Comparative evaluation across multiple ML & DL models',
      'Transformer achieved 91.26% accuracy on real vs. AI speech',
    ],
    tags: ['Machine Learning', 'Deep Learning', 'MFCC', 'Transformer'],
    images: [
      {
        src: '/proj1_2.webp',
        alt: 'Deepfake Audio Detection primary model comparison',
        width: 738,
        height: 477,
        objectFit: 'contain',
        bgColor: '#FFFFFF',
      },
    ],
  },
];

/* ═══════════════════════════════════════════════════════════
   LIGHTBOX STATE
   ═══════════════════════════════════════════════════════════ */

interface LightboxState {
  projectName: string;
  images: ProjectImageItem[];
  index: number;
}

/* ═══════════════════════════════════════════════════════════
   MAIN STACKED-CARD PROJECTS SECTION
   ═══════════════════════════════════════════════════════════ */

export const ProjectsSection: React.FC = () => {
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const { scrollYProgress: stackProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  });

  const closeLightbox = useCallback(() => setLightbox(null), []);

  const stepLightbox = useCallback((delta: number) => {
    setLightbox((prev) => {
      if (!prev) return null;
      const len = prev.images.length;
      return { ...prev, index: (prev.index + delta + len) % len };
    });
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightbox, closeLightbox, stepLightbox]);

  const activeImg = lightbox ? lightbox.images[lightbox.index] : null;

  return (
    <section
      id="projects"
      className="relative w-full bg-[#000000] text-[#D7E2EA] px-4 sm:px-8 md:px-10 lg:px-14 py-14 sm:py-16 md:py-20 z-30"
      // CRITICAL: Override global `section { overflow-x: hidden }` so position: sticky pins properly
      style={{ overflowX: 'clip' }}
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto w-full flex flex-col">
        {/* Centered Introduction */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="w-full text-center mb-8 sm:mb-10 md:mb-12"
        >
          <h2 className="section-title font-kanit uppercase mb-3">
            Projects
          </h2>
         
        </motion.div>

        {/* CRITICAL: Every sticky card MUST be a direct sibling of this shared stackRef container.
            Never wrap individual sticky cards in their own parent div, or sticky unpins immediately. */}
        <div ref={stackRef} className="relative flex flex-col w-full pb-2 sm:pb-4">
          {projectsData.map((project, index) => (
            <StackedProjectCard
              key={project.id}
              project={project}
              index={index}
              totalCards={projectsData.length}
              stackProgress={stackProgress}
              eager={index === 0}
              shouldReduceMotion={shouldReduceMotion}
              onOpenImage={(imgIndex) =>
                setLightbox({
                  projectName: project.name,
                  images: project.images,
                  index: imgIndex,
                })
              }
            />
          ))}
        </div>
      </div>

      {/* Accessible Fullscreen Lightbox */}
      <AnimatePresence>
        {lightbox && activeImg && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${lightbox.projectName} preview ${lightbox.index + 1} of ${lightbox.images.length}`}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[9999] bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 cursor-zoom-out"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeLightbox();
              }}
              aria-label="Close fullscreen preview"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 !min-h-0 !min-w-0 w-11 h-11 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {lightbox.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepLightbox(-1);
                  }}
                  aria-label="Previous image"
                  className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 !min-h-0 !min-w-0 w-11 h-11 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepLightbox(1);
                  }}
                  aria-label="Next image"
                  className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 !min-h-0 !min-w-0 w-11 h-11 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <motion.img
              key={activeImg.src}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              src={activeImg.src}
              alt={activeImg.alt}
              onClick={(e) => e.stopPropagation()}
              className="max-w-[90vw] max-h-[80vh] object-contain rounded-xl border border-white/15 shadow-2xl cursor-default"
              style={{ backgroundColor: activeImg.bgColor ?? '#09090B' }}
            />

            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-white/55 text-center">
              {lightbox.projectName} · {lightbox.index + 1} / {lightbox.images.length} · Press Esc to close
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

/* ═══════════════════════════════════════════════════════════
   STACKED PROJECT CARD (Direct sticky sibling of stackRef)
   ═══════════════════════════════════════════════════════════ */

interface StackedProjectCardProps {
  project: Project;
  index: number;
  totalCards: number;
  stackProgress: MotionValue<number>;
  eager: boolean;
  shouldReduceMotion: boolean;
  onOpenImage: (index: number) => void;
}

const StackedProjectCard: React.FC<StackedProjectCardProps> = ({
  project,
  index,
  totalCards,
  stackProgress,
  eager,
  shouldReduceMotion,
  onOpenImage,
}) => {
  const [primary, ...secondary] = project.images;
  const isLast = index === totalCards - 1;

  // Earlier cards stay crisp and bright at all times; only subtly scale down as newer cards slide over them.
  const step = totalCards > 1 ? 1 / (totalCards - 1) : 1;
  const scaleStart = Math.min(1, index * step + step * 0.2);
  const targetScale = 1 - (totalCards - 1 - index) * 0.03;
  const scale = useTransform(
    stackProgress,
    [scaleStart, 1],
    [1, isLast ? 1 : targetScale]
  );

  // Staggered top offset keeps previous cards layered and partially visible behind the active card
  const stickyTop = `calc(5rem + ${index * 16}px)`;

  return (
    <motion.article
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
        isLast ? 'mb-0' : 'mb-8 sm:mb-10 lg:mb-[24vh]'
      } rounded-[24px] sm:rounded-[30px] border border-white/[0.12] hover:border-white/[0.22] bg-[#08080A] p-5 sm:p-7 md:p-8 shadow-[0_-14px_40px_rgba(0,0,0,0.85),0_0_18px_rgba(255,255,255,0.03)] transition-[border-color,box-shadow] duration-300 overflow-hidden will-change-transform`}
    >
      {/* Subtle top white accent hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      {/* Header Row: Large Number · Category · Title · Action Buttons */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 sm:pb-5 mb-5 sm:mb-6 border-b border-white/[0.08]">
        <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
          <span className="font-kanit font-black text-4xl sm:text-5xl md:text-[52px] leading-none text-white tabular-nums select-none shrink-0">
            {project.id}
          </span>
          <div className="flex flex-col gap-1 min-w-0">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7E2EA]/55">
              {project.category}
            </span>
            <h3 className="font-clash font-semibold text-white text-xl min-[380px]:text-2xl sm:text-3xl md:text-[32px] leading-[1.08] tracking-[-0.02em] break-words">
              {project.name}
            </h3>
          </div>
        </div>

        {(project.githubUrl || project.liveUrl) && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="!min-h-0 !min-w-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/20 bg-[#000000] hover:border-white/45 hover:bg-white/[0.06] hover:shadow-[0_0_16px_rgba(255,255,255,0.08)] font-kanit font-medium text-xs uppercase tracking-[0.1em] text-white transition-all duration-200"
              >
                <Github className="w-3.5 h-3.5" aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="!min-h-0 !min-w-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/25 bg-[#000000] hover:border-white/50 hover:bg-white/[0.06] hover:shadow-[0_0_16px_rgba(255,255,255,0.08)] font-kanit font-medium text-xs uppercase tracking-[0.1em] text-white transition-all duration-200"
              >
                <span>Live Demo</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Content Body Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left Info Column */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <p className="font-kanit font-light text-sm sm:text-[14.5px] text-[#D7E2EA]/80 leading-[1.65]">
            {project.description}
          </p>

          <ul className="flex flex-col gap-2 list-none m-0 p-0">
            {project.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 font-kanit font-light text-xs sm:text-sm text-[#D7E2EA]/75 leading-relaxed"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full bg-white/75 mt-[7px] shrink-0"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2 pt-1">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="font-mono text-[11px] tracking-[0.04em] px-2.5 py-1 rounded-md border border-white/[0.1] bg-[#000000] text-[#D7E2EA]/80 hover:border-white/35 hover:text-white transition-colors duration-200"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Right Preview Column */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <ProjectImageFrame
            image={primary}
            eager={eager}
            className={
              secondary.length > 0
                ? 'aspect-[16/9] max-h-[260px] w-full'
                : 'aspect-[16/10] max-h-[380px] 2xl:max-h-[460px] w-full'
            }
            onClick={() => onOpenImage(0)}
          />

          {secondary.length > 0 && (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {secondary.map((img, i) => (
                <ProjectImageFrame
                  key={img.src}
                  image={img}
                  eager={eager}
                  className="aspect-[16/9] max-h-[140px] w-full"
                  onClick={() => onOpenImage(i + 1)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
};

/* ═══════════════════════════════════════════════════════════
   REUSABLE IMAGE FRAME
   ═══════════════════════════════════════════════════════════ */

interface ProjectImageFrameProps {
  image: ProjectImageItem;
  eager: boolean;
  className?: string;
  onClick: () => void;
}

const ProjectImageFrame: React.FC<ProjectImageFrameProps> = ({
  image,
  eager,
  className = '',
  onClick,
}) => {
  const isContain = image.objectFit === 'contain';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Inspect ${image.alt} fullscreen`}
      className={`group !min-h-0 !min-w-0 relative overflow-hidden rounded-[16px] sm:rounded-[20px] border border-white/[0.1] hover:border-white/35 hover:shadow-[0_10px_28px_rgba(255,255,255,0.06)] transition-all duration-300 cursor-zoom-in flex items-center justify-center ${
        isContain ? 'p-2.5 sm:p-4' : 'p-0'
      } ${className}`}
      style={{
        backgroundColor: image.bgColor ?? '#0B0B0E',
        boxShadow: '0 8px 28px rgba(0,0,0,0.45)',
      }}
    >
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
          isContain ? 'object-contain' : 'object-cover'
        }`}
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300 flex items-end justify-end p-2.5"
      >
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 border border-white/15 font-mono text-[10px] uppercase tracking-wider text-white/90 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-250 backdrop-blur-sm">
          <Expand className="w-3 h-3" />
          Zoom
        </span>
      </span>
    </button>
  );
};

export default ProjectsSection;
