import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import {
  BarChart3,
  Bot,
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  FileSearch,
  Layers,
  Network,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { SkillSphere } from '../components/SkillSphere';

interface SkillTech {
  name: string;
  logoUrl?: string;
  icon?: LucideIcon;
}

interface SkillCategory {
  number: string;
  label: string;
  icon: LucideIcon;
  technologies: SkillTech[];
}

const skillCategories: SkillCategory[] = [
  {
    number: '01',
    label: 'Programming Languages',
    icon: Code2,
    technologies: [
      { name: 'Java', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg' },
      { name: 'C++', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg' },
      { name: 'Python', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
    ],
  },
  {
    number: '02',
    label: 'Web Development',
    icon: Layers,
    technologies: [
      { name: 'React.js', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
      { name: 'Node.js', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
      { name: 'Express.js', logoUrl: 'https://cdn.simpleicons.org/express/FFFFFF' },
      { name: 'FastAPI', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg' },
    ],
  },
  {
    number: '03',
    label: 'Databases',
    icon: Database,
    technologies: [
      { name: 'MySQL', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg' },
      { name: 'PostgreSQL', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
      { name: 'MongoDB', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg' },
    ],
  },
  {
    number: '04',
    label: 'Data Analytics',
    icon: BarChart3,
    technologies: [
      { name: 'NumPy', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/numpy/numpy-original.svg' },
      { name: 'Matplotlib', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/matplotlib/matplotlib-original.svg' },
      { name: 'Seaborn', logoUrl: 'https://seaborn.pydata.org/_static/logo-mark-lightbg.svg' },
    ],
  },
  {
    number: '05',
    label: 'Applied AI',
    icon: Cpu,
    technologies: [
      { name: 'Machine Learning', icon: BrainCircuit },
      { name: 'Deep Learning', icon: Network },
      { name: 'Agentic AI', icon: Bot },
      { name: 'RAG', icon: FileSearch },
    ],
  },
  {
    number: '06',
    label: 'AI Tools',
    icon: Wrench,
    technologies: [
      { name: 'Google Antigravity', logoUrl: 'https://cdn.simpleicons.org/googlegemini/8E75B2' },
      { name: 'Windsurf', logoUrl: 'https://cdn.simpleicons.org/windsurf/09B6A2' },
      { name: 'Claude', logoUrl: 'https://cdn.simpleicons.org/claude/D97757' },
    ],
  },
];

export const ServicesSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  // Scroll-linked entrance (reversible on scroll up):
  // Only begins fading in after the section top enters the bottom of the viewport,
  // guaranteeing SOFT SKILLS has already fully faded out above.
  const { scrollYProgress: entranceProgress } = useScroll({
    target: sectionRef,
    offset: ['start 96%', 'start 52%'],
  });
  const introOpacity = useTransform(entranceProgress, [0, 1], [0, 1]);
  const introY = useTransform(entranceProgress, [0, 1], [32, 0]);

  return (
    <>
      <style>{`
        /* Reusable 3-level typography system for static Skill Stack */
        #services .skill-stack-panel {
          background-color: #000000;
          --skill-font-family: 'Kanit', sans-serif;

          /* Level 1: Section title (SKILL STACK) */
          --skill-title-size: 1.0625rem;
          --skill-title-weight: 700;
          --skill-title-line-height: 1.1;
          --skill-title-tracking: 0.04em;

          /* Level 2: Category labels */
          --skill-category-size: 1rem;
          --skill-category-weight: 500;
          --skill-category-line-height: 1.25;
          --skill-category-tracking: -0.01em;

          /* Level 3: Technology labels */
          --skill-tech-size: 0.9375rem;
          --skill-tech-weight: 400;
          --skill-tech-line-height: 1.25;
          --skill-tech-tracking: 0em;
        }

        @media (min-width: 640px) {
          #services .skill-stack-panel {
            --skill-title-size: 1.25rem;
            --skill-category-size: 1.125rem;
            --skill-tech-size: 1rem;
          }
        }

        #services .skill-stack-title {
          font-family: var(--skill-font-family);
          font-size: var(--skill-title-size);
          font-weight: var(--skill-title-weight);
          line-height: var(--skill-title-line-height);
          letter-spacing: var(--skill-title-tracking);
          text-transform: uppercase;
        }

        #services .skill-category-index {
          font-family: var(--skill-font-family);
          font-size: 0.875rem;
          font-weight: var(--skill-category-weight);
          line-height: var(--skill-category-line-height);
          letter-spacing: 0.05em;
          font-variant-numeric: tabular-nums;
          display: inline-flex;
          align-items: center;
        }

        #services .skill-category-label {
          font-family: var(--skill-font-family);
          font-size: var(--skill-category-size);
          font-weight: var(--skill-category-weight);
          line-height: var(--skill-category-line-height);
          letter-spacing: var(--skill-category-tracking);
          white-space: normal;
          display: inline-flex;
          align-items: center;
        }

        @media (min-width: 480px) {
          #services .skill-category-label {
            white-space: nowrap;
          }
        }

        #services .skill-tech-item {
          display: inline-flex;
          align-items: center;
          gap: 0.625rem;
          white-space: nowrap;
        }

        #services .skill-tech-label {
          font-family: var(--skill-font-family);
          font-size: var(--skill-tech-size);
          font-weight: var(--skill-tech-weight);
          line-height: var(--skill-tech-line-height);
          letter-spacing: var(--skill-tech-tracking);
          display: inline-flex;
          align-items: center;
        }
      `}</style>

      <section
        ref={sectionRef}
        id="services"
        className="relative bg-[#000000] text-[#F1F1F3] w-full px-5 sm:px-8 md:px-10 py-14 sm:py-16 md:py-20 z-20"
      >
        <div className="max-w-6xl mx-auto w-full flex flex-col relative z-10">
          {/* SKILLS title, subtitle & 3D Skill Sphere fade in together from slightly below */}
          <motion.div
            style={
              shouldReduceMotion
                ? undefined
                : { opacity: introOpacity, y: introY }
            }
            className="w-full will-change-transform"
          >
            <div className="w-full text-center">
              <h2 className="section-title font-kanit uppercase mb-6 sm:mb-8 md:mb-10">
                Technical Skills
              </h2>
            </div>

            {/* Interactive 3D Skill Sphere — positioned directly above Skill Stack */}
            <div className="w-full">
              <SkillSphere />
            </div>
          </motion.div>

          {/* Completely Static Pure-Black Skill Stack */}
          <div className="w-full">
            <div className="skill-stack-panel w-full bg-[#000000] border border-[#1E1E22] rounded-[18px] overflow-hidden">
              {/* Terminal-style Header: ● ● ● left, SKILL STACK centered */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-7 py-3.5 bg-[#000000] border-b border-[#1E1E22]">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C45B5B]/85" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C7A14A]/85" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#549C6C]/85" />
                </div>
                <span className="skill-stack-title text-[#F1F1F3] text-center">
                  SKILL STACK
                </span>
                <div aria-hidden="true" />
              </div>

              {/* Six Static Pure-Black Skill Rows */}
              <div className="flex flex-col bg-[#000000]">
                {skillCategories.map((category, index) => {
                  const Icon = category.icon;
                  const isLast = index === skillCategories.length - 1;

                  return (
                    <div
                      key={category.number}
                      className={`group flex flex-col md:flex-row md:items-center gap-3.5 md:gap-6 px-3.5 sm:px-7 py-4 sm:py-5 md:min-h-[76px] bg-[#000000] ${
                        isLast ? '' : 'border-b border-[#1E1E22]'
                      }`}
                    >
                      {/* Category Number + Icon + Category Label */}
                      <div className="flex items-center gap-3 sm:gap-4 md:w-[290px] lg:w-[315px] shrink-0 min-w-0">
                        <span className="skill-category-index text-[#FFFFFF] group-hover:text-[#E99543] transition-colors duration-200 w-6 shrink-0">
                          {category.number}
                        </span>
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            aria-hidden={true}
                            className="w-[18px] h-[18px] text-[#F1F1F3] group-hover:text-[#E99543] transition-colors duration-200 shrink-0 block"
                          />
                          <span className="skill-category-label text-[#F1F1F3] group-hover:text-[#E99543] transition-colors duration-200">
                            {category.label}
                          </span>
                        </div>
                      </div>

                      {/* Static Horizontal Technology List (no marquee, no duplicates, no movement) */}
                      <div className="flex-1 min-w-0 flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2.5 sm:gap-y-3">
                        {category.technologies.map((tech) => {
                          const TechIcon = tech.icon;
                          return (
                            <span key={tech.name} className="skill-tech-item">
                              {tech.logoUrl ? (
                                <img
                                  src={tech.logoUrl}
                                  alt=""
                                  aria-hidden="true"
                                  width={20}
                                  height={20}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-5 h-5 object-contain shrink-0 block"
                                />
                              ) : TechIcon ? (
                                <TechIcon
                                  aria-hidden={true}
                                  className="w-5 h-5 text-[#A6A7B1] group-hover:text-[#E99543] transition-colors duration-200 shrink-0 block"
                                />
                              ) : null}
                              <span className="skill-tech-label text-[#D6D6DC] group-hover:text-[#E99543] transition-colors duration-200">
                                {tech.name}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ServicesSection;
