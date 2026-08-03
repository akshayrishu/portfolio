import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useInView, type Variants, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { FadeIn } from '../components/FadeIn';

/* ═══════════════════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════════════════ */

interface Project {
  id: string;
  name: string;
  category: string;
  description?: string | React.ReactNode;
  col1Img1: string;
  col1Img2: string;
  col2Img: string;
  col1Img1Width: number;
  col1Img1Height: number;
  col1Img2Width: number;
  col1Img2Height: number;
  col2ImgWidth: number;
  col2ImgHeight: number;
  imageSettings?: {
    col1Img1?: { objectFit?: 'cover' | 'contain'; bgColor?: string };
    col1Img2?: { objectFit?: 'cover' | 'contain'; bgColor?: string };
    col2Img?: { objectFit?: 'cover' | 'contain'; bgColor?: string };
  };
}

const projectsData: Project[] = [
  {
    id: "01",
    name: "Deepfake Audio Detection",
    category: "Machine Learning & Deep Learning",
    description: (
      <span>
        Collaborated in a group project to build a deepfake audio detection system using Machine Learning and Deep Learning techniques. Implemented audio preprocessing, MFCC feature extraction, and compared multiple models, with a <strong className="font-semibold text-white">Transformer achieving 91.26% accuracy</strong> for detecting AI-generated and real speech.
      </span>
    ),
    col1Img1: "/mainproj1.webp",
    col1Img2: "/proj1_3.webp",
    col2Img: "/proj1_2.webp",
    col1Img1Width: 616,
    col1Img1Height: 257,
    col1Img2Width: 406,
    col1Img2Height: 101,
    col2ImgWidth: 738,
    col2ImgHeight: 477,
    imageSettings: {
      col1Img1: { objectFit: "contain", bgColor: "#09090B" },
      col1Img2: { objectFit: "contain", bgColor: "#FFFFFF" },
      col2Img: { objectFit: "contain", bgColor: "#FFFFFF" }
    }
  },
  {
    id: "02",
    name: "EcomGenie",
    category: "Marketplace",
    description: "A modern Multi-Vendor E-Commerce Marketplace Platform bringing buyers, sellers & admins together. Smooth shopping, powerful seller tools, and a centralized admin dashboard for secure marketplace management.",
    col1Img1: "/ecomerce3.webp",
    col1Img2: "/ecomerce2.webp",
    col2Img: "/ecomerce_main.webp",
    col1Img1Width: 562,
    col1Img1Height: 289,
    col1Img2Width: 1081,
    col1Img2Height: 492,
    col2ImgWidth: 1200,
    col2ImgHeight: 675,
  },
  {
    id: "03",
    name: "Driver Safety System",
    category: "IoT",
    description: "Developed an IoT-based motorcycle safety prototype using Arduino Uno, ESP8266 Wi-Fi, an MQ-3 Alcohol Sensor, an IR Eye Blink Sensor, an OLED Display, and a Buzzer. The system detects alcohol consumption and driver drowsiness, provides instant visual and audio alerts, and uploads real-time sensor data to ThingSpeak for remote monitoring. Selected among the Top 3 projects in class for its technical implementation, innovation, and presentation quality.",
    col1Img1: "/proj32.webp",
    col1Img2: "/proj33.webp",
    col2Img: "/mainproj3.webp",
    col1Img1Width: 1024,
    col1Img1Height: 768,
    col1Img2Width: 415,
    col1Img2Height: 310,
    col2ImgWidth: 1024,
    col2ImgHeight: 768,
  }
];


/* ═══════════════════════════════════════════════════════════
   ANIMATION VARIANTS
   ═══════════════════════════════════════════════════════════ */

const imageReveal: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.94 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: 0.12 + i * 0.15,
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const headerReveal: Variants = {
  hidden: { opacity: 0, x: -25 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { delay: 0.08, duration: 0.55, ease: 'easeOut' },
  },
};

const descReveal: Variants = {
  hidden: { opacity: 0, x: 30, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
    transition: { delay: 0.35, duration: 0.7, ease: 'easeOut' },
  },
};





/* ═══════════════════════════════════════════════════════════
   MAIN SECTION
   ═══════════════════════════════════════════════════════════ */

export const ProjectsSection: React.FC = () => {
  const [activeImage, setActiveImage] = useState<string | null>(null);

  return (
    <section
      id="projects"
      className="relative bg-darkBg text-accentText w-full rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32 z-30"
    >
      <div className="max-w-5xl mx-auto w-full flex flex-col">
        {/* Section Heading */}
        <FadeIn delay={0} y={30} className="w-full text-center">
          <h2 className="hero-heading font-kanit font-black uppercase text-[clamp(3rem,12vw,160px)] mb-16 sm:mb-20 md:mb-28 leading-none tracking-tight">
            Projects
          </h2>
        </FadeIn>

        {/* Sticky Stacking Cards Container */}
        <div className="flex flex-col w-full relative">
          {projectsData.map((project, index) => (
            <ProjectCard
              key={project.id}
              id={project.id}
              name={project.name}
              category={project.category}
              description={project.description}
              col1Img1={project.col1Img1}
              col1Img2={project.col1Img2}
              col2Img={project.col2Img}
              col1Img1Width={project.col1Img1Width}
              col1Img1Height={project.col1Img1Height}
              col1Img2Width={project.col1Img2Width}
              col1Img2Height={project.col1Img2Height}
              col2ImgWidth={project.col2ImgWidth}
              col2ImgHeight={project.col2ImgHeight}
              index={index}
              totalCards={projectsData.length}
              imageSettings={project.imageSettings}
              onImageClick={setActiveImage}
            />
          ))}
        </div>
      </div>

      {/* Lightbox / Fullscreen Image Overlay */}
      <AnimatePresence>
        {activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveImage(null)}
            className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 cursor-zoom-out"
          >
            {/* Close Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveImage(null);
              }}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/70 hover:text-white transition-colors p-3 rounded-full bg-white/5 hover:bg-white/15 focus:outline-none border border-white/10"
              aria-label="Close fullscreen view"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Fullscreen Image */}
            <motion.img
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              src={activeImage}
              alt="Fullscreen preview"
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

/* ═══════════════════════════════════════════════════════════
   PROJECT CARD (sticky stacking — images fixed)
   ═══════════════════════════════════════════════════════════ */

interface ProjectCardProps {
  id: string;
  name: string;
  category: string;
  description?: string | React.ReactNode;
  col1Img1: string;
  col1Img2: string;
  col2Img: string;
  col1Img1Width: number;
  col1Img1Height: number;
  col1Img2Width: number;
  col1Img2Height: number;
  col2ImgWidth: number;
  col2ImgHeight: number;
  index: number;
  totalCards: number;
  imageSettings?: Project['imageSettings'];
  onImageClick: (src: string) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  id,
  name,
  category,
  description,
  col1Img1,
  col1Img2,
  col2Img,
  col1Img1Width,
  col1Img1Height,
  col1Img2Width,
  col1Img2Height,
  col2ImgWidth,
  col2ImgHeight,
  index,
  totalCards,
  imageSettings,
  onImageClick
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, margin: '-60px' });

  const targetScale = 1 - (totalCards - 1 - index) * 0.03;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);

  return (
    <div
      ref={containerRef}
      className="relative w-full flex justify-center items-start h-auto sm:h-[85vh]"
    >
      <motion.div
        ref={cardRef}
        style={{
          scale,
          top: `calc(${index * 28}px + 6rem)`,
          willChange: 'transform'
        }}
        className="sm:sticky w-full rounded-[24px] sm:rounded-[36px] md:rounded-[48px] border border-white/[0.08] bg-[#09090B] p-4 sm:p-6 md:p-8 flex flex-col overflow-hidden sm:aspect-[4/3] sm:max-h-[75vh] justify-between"
        whileHover={{ boxShadow: '0 0 40px rgba(255,255,255,0.04)' }}
      >
        {/* ── Header row ── */}
        <div className="flex flex-row items-center justify-between w-full mb-4 sm:mb-5 gap-4 shrink-0">
          <motion.div
            className="flex items-center gap-4 sm:gap-6 md:gap-8 shrink-0"
            variants={headerReveal}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <span className="font-kanit font-black text-[#D7E2EA] text-[clamp(2rem,6vw,80px)] leading-none select-none">
              {id}
            </span>
            <div className="flex flex-col">
              <span className="font-kanit font-light uppercase tracking-wider text-[10px] sm:text-xs text-[#D7E2EA]/50 mb-0.5">
                {category}
              </span>
              <span className="font-kanit font-semibold tracking-tight text-xs sm:text-sm md:text-xl lg:text-2xl text-[#D7E2EA]">
                {name}
              </span>
            </div>
          </motion.div>

          {/* Right-side description */}
          {description && (
            <motion.p
              className="font-kanit font-light text-[10px] sm:text-xs md:text-sm text-[#D7E2EA]/60 hidden sm:block max-w-[55%] text-center leading-relaxed"
              variants={descReveal}
              initial="hidden"
              animate={isInView ? 'visible' : 'hidden'}
            >
              {description}
            </motion.p>
          )}
        </div>

        {/* ── Image grid ── */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 md:gap-5 w-full items-stretch overflow-hidden flex-grow mt-3 sm:mt-0">
          {/* Left column (on mobile: full width, on sm+: 40%) */}
          <div className="w-full sm:w-[40%] flex flex-col gap-3 sm:gap-4 justify-between">
            <ProjectImage
              src={col1Img1}
              alt={`${name} preview A`}
              className="h-[160px] sm:h-[clamp(130px,16vw,230px)]"
              index={0}
              isInView={isInView}
              objectFit={imageSettings?.col1Img1?.objectFit}
              bgColor={imageSettings?.col1Img1?.bgColor}
              onClick={() => onImageClick(col1Img1)}
              width={col1Img1Width}
              height={col1Img1Height}
              eager={index === 0}
            />
            <ProjectImage
              src={col1Img2}
              alt={`${name} preview B`}
              className="h-[160px] sm:h-[clamp(160px,22vw,340px)]"
              index={1}
              isInView={isInView}
              objectFit={imageSettings?.col1Img2?.objectFit}
              bgColor={imageSettings?.col1Img2?.bgColor}
              onClick={() => onImageClick(col1Img2)}
              width={col1Img2Width}
              height={col1Img2Height}
              eager={index === 0}
            />
          </div>

          {/* Right column (on mobile: full width, on sm+: 60%) */}
          <ProjectImage
            src={col2Img}
            alt={`${name} primary view`}
            className="w-full sm:w-[60%] h-[220px] sm:h-full"
            index={2}
            isInView={isInView}
            isHero
            objectFit={imageSettings?.col2Img?.objectFit}
            bgColor={imageSettings?.col2Img?.bgColor}
            onClick={() => onImageClick(col2Img)}
            width={col2ImgWidth}
            height={col2ImgHeight}
            eager={index === 0}
          />
        </div>

      </motion.div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   PROJECT IMAGE (reusable — fixed fit + hover)
   ═══════════════════════════════════════════════════════════ */

interface ProjectImageProps {
  src: string;
  alt: string;
  className?: string;
  index: number;
  isInView: boolean;
  isHero?: boolean;
  objectFit?: 'cover' | 'contain';
  bgColor?: string;
  onClick?: () => void;
  width: number;
  height: number;
  eager?: boolean;
}

const ProjectImage: React.FC<ProjectImageProps> = ({
  src,
  alt,
  className = '',
  index,
  isInView,
  isHero: _isHero = false,
  objectFit = 'cover',
  bgColor = 'transparent',
  onClick,
  width,
  height,
  eager = false,
}) => {
  const isContain = objectFit === 'contain';

  return (
    <motion.div
      className={`relative overflow-hidden rounded-[16px] sm:rounded-[20px] md:rounded-[24px] group flex items-center justify-center cursor-zoom-in ${isContain ? 'p-3 md:p-4' : 'p-0'} ${className}`}
      style={{
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
        backgroundColor: bgColor,
      }}
      variants={imageReveal}
      custom={index}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      onClick={onClick}
    >
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        width={width}
        height={height}
        className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        style={{
          display: 'block',
          objectFit: objectFit,
          borderRadius: 'inherit',
        }}
      />

      {/* Soft glow border overlay on hover */}
      <div
        className="absolute inset-0 rounded-[inherit] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ boxShadow: 'inset 0 0 20px rgba(255,255,255,0.06)' }}
      />
    </motion.div>
  );
};

/* EcomGenieFeatures was integrated directly into ProjectCard */

export default ProjectsSection;
