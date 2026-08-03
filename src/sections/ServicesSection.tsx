import React from 'react';
import { FadeIn } from '../components/FadeIn';
import { SkillCard } from '../components/SkillCard';

interface Skill {
  name: string;
  logo?: string;
  emoji?: string;
  emojiColor?: string;
  glowColor: string;
}

const skills: Skill[] = [
  { name: 'Agentic AI', emoji: '🤖', emojiColor: 'rgba(123,47,190,0.15)', glowColor: 'rgba(168,85,247,0.45)' },
  { name: 'Artificial Intelligence', emoji: '🧠', emojiColor: 'rgba(0,120,212,0.15)', glowColor: 'rgba(59,130,246,0.45)' },
  { name: 'Azure', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azure/azure-original.svg', glowColor: 'rgba(0,120,212,0.4)' },
  { name: 'Machine Learning', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/scikitlearn/scikitlearn-original.svg', glowColor: 'rgba(247,147,30,0.35)' },
  { name: 'Deep Learning', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytorch/pytorch-original.svg', glowColor: 'rgba(238,76,44,0.4)' },
  { name: 'Data Analysis', emoji: '📊', emojiColor: 'rgba(0,180,100,0.12)', glowColor: 'rgba(34,197,94,0.4)' },
  { name: 'C++', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg', glowColor: 'rgba(101,154,210,0.4)' },
  { name: 'Java', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg', glowColor: 'rgba(234,45,46,0.4)' },
  { name: 'Python', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', glowColor: 'rgba(255,232,115,0.35)' },
  { name: 'HTML', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg', glowColor: 'rgba(227,79,38,0.45)' },
  { name: 'CSS', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg', glowColor: 'rgba(21,114,182,0.45)' },
  { name: 'JavaScript', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', glowColor: 'rgba(247,223,30,0.45)' },
  { name: 'Flask', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flask/flask-original.svg', glowColor: 'rgba(255,255,255,0.25)' },
  { name: 'Django', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/django/django-plain.svg', glowColor: 'rgba(9,46,32,0.45)' },
  { name: 'React', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg', glowColor: 'rgba(97,218,251,0.45)' },
  { name: 'Node.js', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg', glowColor: 'rgba(51,153,51,0.4)' },
  { name: 'SQL', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg', glowColor: 'rgba(0,117,143,0.4)' },
  { name: 'MongoDB', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg', glowColor: 'rgba(71,162,72,0.45)' },
  { name: 'NumPy', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/numpy/numpy-original.svg', glowColor: 'rgba(77,171,207,0.4)' },
  { name: 'Pandas', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pandas/pandas-original.svg', glowColor: 'rgba(231,4,136,0.35)' },
];

export const ServicesSection: React.FC = () => {
  return (
    <>
      <style>{`
        .skill-card img {
          transition: filter 0.35s ease;
        }
        .skill-emoji {
          line-height: 1;
        }
      `}</style>

      <section
        id="services"
        className="relative bg-darkBg text-[#D7E2EA] w-full rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32 z-20"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-[60px]" aria-hidden>
          <div style={{
            position: 'absolute', top: '-5%', left: '50%', transform: 'translateX(-50%)',
            width: '70%', height: '350px',
            background: 'radial-gradient(ellipse at center, rgba(215,226,234,0.04) 0%, transparent 70%)',
          }} />
        </div>

        <div className="max-w-5xl mx-auto w-full flex flex-col relative z-10">
          <FadeIn delay={0} y={30} className="w-full text-center">
            <h2 className="hero-heading font-kanit font-black uppercase text-[clamp(3rem,12vw,160px)] mb-4 leading-none tracking-tight">
              Skills
            </h2>
            <p className="font-kanit font-light text-[#D7E2EA]/40 uppercase tracking-widest text-xs sm:text-sm mb-16 sm:mb-20 md:mb-28">
              Technologies &amp; Tools I Work With
            </p>
          </FadeIn>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 sm:gap-5 md:gap-6 w-full">
            {skills.map((skill, index) => (
              <FadeIn key={skill.name} delay={index * 0.04} y={20} as="div" className="w-full">
                <SkillCard
                  name={skill.name}
                  logo={skill.logo}
                  emoji={skill.emoji}
                  emojiColor={skill.emojiColor}
                  glowColor={skill.glowColor}
                  invertLogo={skill.name === 'Flask'}
                />
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default ServicesSection;
