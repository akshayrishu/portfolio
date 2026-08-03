import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useSpring, useInView } from 'framer-motion';
import { FadeIn } from '../components/FadeIn';

interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  duration: string;
  status: string;
  score: number;
  scoreSuffix: string;
  scoreDecimals: number;
  icon: string;
  color: string;
  highlights: string[];
}

const educationData: EducationItem[] = [
  {
    id: '01',
    degree: 'B.Tech in Computer Science & Engineering (AI & ML)',
    institution: 'Chitkara University, Punjab',
    duration: '2024 – Present',
    status: 'Pursuing',
    score: 8.41,
    scoreSuffix: ' CGPA',
    scoreDecimals: 2,
    icon: '🎓',
    color: '#B600A8',
    highlights: [],
  },
  {
    id: '02',
    degree: 'Higher Secondary Education (12th)',
    institution: 'Public Model Senior Secondary School, Uhal',
    duration: '2022 – 2024',
    status: 'Completed',
    score: 87.2,
    scoreSuffix: '%',
    scoreDecimals: 1,
    icon: '📚',
    color: '#7621B0',
    highlights: ['Physics', 'Chemistry', 'Mathematics', 'English', 'Computer Science'],
  },
  {
    id: '03',
    degree: 'Secondary Education (10th)',
    institution: 'Little Angels Public School, Tauni Devi',
    duration: '2010 – 2022',
    status: 'Completed',
    score: 92.2,
    scoreSuffix: '%',
    scoreDecimals: 1,
    icon: '🏫',
    color: '#BE4C00',
    highlights: ['Science', 'Mathematics', 'Social Science', 'English', 'Computer Science'],
  },
];

// ─── Micro-Interaction: Count Up Component ───
interface CounterProps {
  value: number;
  suffix: string;
  decimals: number;
}

const Counter: React.FC<CounterProps> = ({ value, suffix, decimals }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  useEffect(() => {
    if (!isInView) return;

    const start = 0;
    const end = value;
    const duration = 1500; // 1.5 seconds
    const startTime = performance.now();

    const run = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing out quad
      const ease = progress * (2 - progress);
      const current = ease * (end - start) + start;
      
      setCount(current);

      if (progress < 1) {
        requestAnimationFrame(run);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(run);
  }, [isInView, value]);

  return (
    <span ref={ref} className="font-kanit font-bold text-white text-base sm:text-lg">
      {count.toFixed(decimals)}
      {suffix}
    </span>
  );
};

export const EducationSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  // useScroll to track scrolling relative to the education container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  // Smooth drawing spring variable
  const scaleY = useSpring(scrollYProgress, { damping: 20, stiffness: 70, restDelta: 0.001 });

  return (
    <section
      id="education"
      className="relative bg-[#020305] text-[#D7E2EA] w-full px-6 sm:px-12 md:px-16 lg:px-24 py-24 sm:py-32 z-20 border-t border-white/5"
    >
      {/* Background soft glowing orbs */}
      <div className="absolute top-[20%] right-[10%] w-[350px] h-[350px] rounded-full bg-[#7621B0]/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] left-[5%] w-[350px] h-[350px] rounded-full bg-[#B600A8]/5 blur-[120px] pointer-events-none" />

      <div ref={containerRef} className="max-w-4xl mx-auto w-full flex flex-col relative z-10">
        
        {/* Section Heading */}
        <FadeIn delay={0} y={30} className="w-full text-center mb-16 sm:mb-24">
          <h2 className="hero-heading font-kanit font-black uppercase text-[clamp(2.5rem,10vw,140px)] mb-3 leading-none tracking-tight">
            Education
          </h2>
          <p className="font-kanit font-light text-[#D7E2EA]/40 uppercase tracking-widest text-xs sm:text-sm">
            Academic Background &amp; Credentials
          </p>
        </FadeIn>

        {/* Timeline Layout */}
        <div className="relative w-full flex flex-col items-stretch gap-12">
          
          {/* Scroll-Revealed vertical Timeline line */}
          <motion.div
            style={{ 
              scaleY,
              transformOrigin: "top"
            }}
            className="absolute left-[20px] sm:left-[35px] top-6 bottom-6 w-[2px] bg-gradient-to-b from-[#B600A8] via-[#7621B0] to-transparent pointer-events-none hidden xs:block"
          />

          {educationData.map((edu) => {
            return (
              <TimelineRow
                key={edu.id}
                edu={edu}
                hoveredCard={hoveredCard}
                setHoveredCard={setHoveredCard}
              />
            );
          })}

        </div>

      </div>
    </section>
  );
};

// ─── Individual Timeline Row Wrapper for Viewport triggers ───
interface TimelineRowProps {
  edu: EducationItem;
  hoveredCard: string | null;
  setHoveredCard: (id: string | null) => void;
}

const TimelineRow: React.FC<TimelineRowProps> = ({
  edu,
  hoveredCard,
  setHoveredCard
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(rowRef, { once: true, margin: "-120px" });

  const isHovered = hoveredCard === edu.id;

  return (
    <div
      ref={rowRef}
      className="flex flex-row gap-6 sm:gap-10 items-start w-full relative"
    >
      {/* Timeline Node Icon with spring pop-in */}
      <div className="relative flex-shrink-0 z-10 hidden xs:block">
        <motion.div
          initial={{ scale: 0 }}
          animate={isInView ? { scale: 1 } : { scale: 0 }}
          transition={{ type: 'spring', damping: 10, stiffness: 100, delay: 0.1 }}
          className="w-[42px] sm:w-[70px] h-[42px] sm:h-[70px] rounded-full flex items-center justify-center text-xl sm:text-2xl border"
          style={{
            backgroundColor: '#020305',
            borderColor: `${edu.color}45`,
            boxShadow: `0 0 10px ${edu.color}15`,
          }}
        >
          {/* Node pulse when card is hovered */}
          <motion.div
            className="absolute inset-0 rounded-full"
            animate={isHovered ? {
              boxShadow: [
                `0 0 0px 0px ${edu.color}20`,
                `0 0 0px 10px ${edu.color}00`
              ]
            } : {}}
            transition={isHovered ? {
              repeat: Infinity,
              duration: 1.5,
              ease: "easeOut"
            } : {}}
            style={{ border: `1px solid ${edu.color}` }}
          />

          <span className="select-none relative z-10">{edu.icon}</span>
        </motion.div>
      </div>

      {/* Slide-In Card */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
        transition={{ type: 'spring', damping: 20, stiffness: 110, delay: 0.2 }}
        whileHover={{
          y: -5,
          borderColor: `${edu.color}35`,
          boxShadow: `0 15px 40px rgba(0,0,0,0.6), 0 0 25px ${edu.color}15`,
        }}
        onMouseEnter={() => setHoveredCard(edu.id)}
        onMouseLeave={() => setHoveredCard(null)}
        className="flex-grow rounded-[24px] p-6 sm:p-8 bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.08] hover:border-white/15 transition-all duration-300 shadow-[0_12px_36px_rgba(0,0,0,0.5)] flex flex-col sm:flex-row sm:items-start justify-between gap-6"
      >
        
        {/* Left side details */}
        <div className="flex flex-col items-start text-left gap-3.5 flex-grow">
          
          {/* Title & Badge */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="xs:hidden text-lg">{edu.icon}</span>
              <h3 className="font-kanit font-bold text-white text-lg sm:text-xl leading-tight uppercase tracking-wide">
                {edu.degree}
              </h3>
            </div>
            
            <p className="font-kanit font-light text-xs sm:text-sm text-[#D7E2EA]/75">
              {edu.institution}
            </p>
          </div>

          {/* Highlights pills with sweep hover effect */}
          <div className="flex flex-wrap gap-1.5 mt-1">
            {edu.highlights.map((h) => (
              <div
                key={h}
                className="font-mono text-[9px] uppercase tracking-wider px-2.5 py-1 rounded border border-white/8 bg-white/2 text-[#D7E2EA]/50 relative overflow-hidden group/tag cursor-default"
              >
                {/* Sweep background element */}
                <span 
                  className="absolute inset-0 transform -translate-x-full group-hover/tag:translate-x-0 transition-transform duration-500 ease-out z-0" 
                  style={{
                    background: `linear-gradient(90deg, ${edu.color}15, ${edu.color}25)`
                  }}
                />
                
                {/* Border sweep effect */}
                <span 
                  className="absolute inset-0 border border-transparent group-hover/tag:border-current transition-colors duration-500 z-0 rounded"
                  style={{ color: `${edu.color}50` }}
                />

                <span className="relative z-10">{h}</span>
              </div>
            ))}
          </div>

        </div>

        {/* Right side scorecard info */}
        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-4 shrink-0 sm:text-right border-t sm:border-t-0 border-white/5 pt-4 sm:pt-0">
          
          {/* Status badge with breathing opacity if Pursuing */}
          <motion.span
            className="font-mono text-[9px] uppercase tracking-widest px-2.5 py-0.5 rounded border"
            animate={edu.status === 'Pursuing' ? {
              opacity: [0.75, 1, 0.75],
              boxShadow: [
                `0 0 5px ${edu.color}10`,
                `0 0 12px ${edu.color}35`,
                `0 0 5px ${edu.color}10`
              ]
            } : {}}
            transition={{
              repeat: Infinity,
              duration: 2,
              ease: "easeInOut"
            }}
            style={{
              backgroundColor: `${edu.color}08`,
              borderColor: `${edu.color}35`,
              color: edu.color,
            }}
          >
            {edu.status}
          </motion.span>

          {/* Academic Score / Percentage / CGPA (Counts up when viewed) */}
          <div className="flex flex-col items-end">
            <span className="font-mono text-[9px] uppercase tracking-wider text-[#D7E2EA]/40">Score</span>
            <Counter
              value={edu.score}
              suffix={edu.scoreSuffix}
              decimals={edu.scoreDecimals}
            />
          </div>

          {/* Duration date range */}
          <span className="font-mono text-[9px] uppercase tracking-widest text-[#D7E2EA]/40 mt-1">
            {edu.duration}
          </span>

        </div>

      </motion.div>
    </div>
  );
};

export default EducationSection;
