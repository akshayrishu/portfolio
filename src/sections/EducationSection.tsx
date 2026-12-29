import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { Sketchbook } from '../shaders/sketchbook/Sketchbook';

interface MobileEduItem {
  id: string;
  eyebrow: string;
  title: string;
  degree?: string;
  institution: string;
  duration: string;
  status: string;
  statusDone: boolean;
  score: number;
  decimals: number;
  unit: string;
  extraLabel?: string;
  extraValue?: string;
  subjects?: string[];
}

const MOBILE_EDUCATION: MobileEduItem[] = [
  {
    id: '02',
    eyebrow: 'CURRENT DEGREE',
    title: 'B.TECH',
    degree: 'B.Tech in Computer Science & Engineering (AI & ML)',
    institution: 'Chitkara University, Punjab',
    duration: '2024 – PRESENT',
    status: 'PURSUING',
    statusDone: false,
    score: 8.57,
    decimals: 2,
    unit: 'CGPA',
    extraLabel: 'SPECIALIZATION',
    extraValue: 'ARTIFICIAL INTELLIGENCE & MACHINE LEARNING',
  },
  {
    id: '03',
    eyebrow: '12TH STANDARD',
    title: 'HIGHER SECONDARY EDUCATION',
    institution: 'Public Model Senior Secondary School, Uhal',
    duration: '2022 – 2024',
    status: 'COMPLETED',
    statusDone: true,
    score: 87.2,
    decimals: 1,
    unit: '%',
    subjects: ['PHYSICS', 'CHEMISTRY', 'MATHEMATICS', 'ENGLISH', 'COMPUTER SCIENCE'],
  },
  {
    id: '04',
    eyebrow: '10TH STANDARD',
    title: 'SECONDARY EDUCATION',
    institution: 'Little Angels Public School, Tauni Devi',
    duration: '2010 – 2022',
    status: 'COMPLETED',
    statusDone: true,
    score: 92.2,
    decimals: 1,
    unit: '%',
    subjects: ['SCIENCE', 'MATHEMATICS', 'SOCIAL SCIENCE', 'ENGLISH', 'COMPUTER SCIENCE'],
  },
];

const MobileScoreCounter: React.FC<{ value: number; decimals: number }> = ({
  value,
  decimals,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [display, setDisplay] = useState(shouldReduceMotion ? value.toFixed(decimals) : (0).toFixed(decimals));

  useEffect(() => {
    if (!inView) return;
    if (shouldReduceMotion) {
      setDisplay(value.toFixed(decimals));
      return;
    }
    let raf = 0;
    const duration = 680;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay((eased * value).toFixed(decimals));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setDisplay(value.toFixed(decimals));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, shouldReduceMotion, value, decimals]);

  return (
    <span ref={ref} className="font-kanit font-extrabold text-3xl sm:text-4xl leading-none text-[#E99543] tabular-nums">
      {display}
    </span>
  );
};

export const EducationSection: React.FC = () => {
  return (
    <section
      id="education"
      aria-label="Education"
      className="relative w-full bg-[#000000] text-[#FFFFFF] px-4 sm:px-6 md:px-10 pt-14 sm:pt-16 md:pt-20 pb-10 sm:pb-12 md:pb-14 z-20"
    >
      <style>{`
        #education .sketchbook,
        #education .sketchbook__frame {
          display: block;
          width: 100%;
          height: 100%;
          border: 0;
          background: #000000;
        }
        #education .sketchbook__frame {
          opacity: 0;
          transition: opacity 0.35s ease;
        }
        #education .sketchbook__frame.is-ready {
          opacity: 1;
        }
      `}</style>

      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto w-full flex flex-col items-center">
        {/* Clearly visible Education Section Heading */}
        <h2 className="section-title font-kanit uppercase text-center text-[#FFFFFF] mb-8 sm:mb-10 md:mb-12">
          Education
        </h2>

        {/* Landscape Tablet / Laptop / Desktop (>= 1024px): Full Interactive 3D Sketchbook */}
        <div className="hidden lg:block w-full h-[640px] xl:h-[710px] 2xl:h-[780px] rounded-[20px] bg-[#000000]">
          <Sketchbook />
        </div>

        {/* Mobile & Portrait Tablet (< 1024px): Clean Vertical Education Cards (zero cropping/overflow) */}
        <div className="lg:hidden w-full max-w-2xl flex flex-col gap-5 sm:gap-6">
          {MOBILE_EDUCATION.map((edu) => (
            <article
              key={edu.id}
              className="w-full rounded-2xl bg-[#0A0A0A] p-5 sm:p-6 flex flex-col gap-4"
              style={{
                border: '1px solid rgba(233, 149, 67, 0.45)',
                boxShadow:
                  '0 0 8px rgba(233, 149, 67, 0.10), 0 0 22px rgba(233, 149, 67, 0.08), 0 0 45px rgba(233, 149, 67, 0.05)',
              }}
            >
              {/* Top meta row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#27272A] font-kanit font-medium text-[10px] uppercase tracking-[0.14em] text-[#FFFFFF]">
                <span>{edu.eyebrow}</span>
                <span>{edu.duration}</span>
              </div>

              {/* Index, title & status */}
              <div className="flex flex-wrap min-[400px]:flex-nowrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-kanit font-extrabold text-2xl leading-none text-[#E99543] tabular-nums block mb-1.5">
                    {edu.id}
                  </span>
                  <h3 className="font-kanit font-extrabold text-xl sm:text-2xl leading-tight uppercase text-[#FFFFFF] break-words">
                    {edu.title}
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-kanit font-medium text-[9.5px] uppercase tracking-[0.14em] text-[#FFFFFF] shrink-0 border ${
                    edu.statusDone
                      ? 'border-[#27272A] bg-[#0D0D10]'
                      : 'border-white/35 bg-white/[0.05]'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF]" aria-hidden="true" />
                  {edu.status}
                </span>
              </div>

              {/* Degree & institution */}
              <div className="flex flex-col gap-1">
                {edu.degree && (
                  <p className="font-kanit font-medium text-sm sm:text-[15px] leading-snug text-[#FFFFFF]">
                    {edu.degree}
                  </p>
                )}
                <p className="font-kanit font-medium text-sm leading-snug text-[#FFFFFF]">
                  {edu.institution}
                </p>
              </div>

              {/* Animated Score */}
              <div className="flex flex-col gap-1 py-3 border-y border-[#27272A]">
                <span className="font-kanit font-medium text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]">
                  Academic Score
                </span>
                <div className="flex items-baseline gap-2">
                  <MobileScoreCounter value={edu.score} decimals={edu.decimals} />
                  <span className="font-kanit text-xs uppercase tracking-[0.12em] font-semibold text-[#FFFFFF]">
                    {edu.unit}
                  </span>
                </div>
              </div>

              {/* Specialization or Subjects */}
              {edu.extraLabel && edu.extraValue && (
                <div className="flex flex-col gap-1">
                  <span className="font-kanit font-medium text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]">
                    {edu.extraLabel}
                  </span>
                  <span className="font-kanit font-medium text-xs uppercase tracking-[0.1em] leading-relaxed text-[#FFFFFF]">
                    {edu.extraValue}
                  </span>
                </div>
              )}

              {edu.subjects && (
                <div className="flex flex-col gap-2">
                  <span className="font-kanit font-medium text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]">
                    Subjects
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {edu.subjects.map((subj) => (
                      <span
                        key={subj}
                        className="px-2.5 py-1 rounded-full border border-[#27272A] bg-[#0D0D10] font-kanit font-medium text-[9.5px] uppercase tracking-[0.1em] text-[#FFFFFF]"
                      >
                        {subj}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EducationSection;
