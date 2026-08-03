import React, { useRef } from 'react';
import { motion, useScroll, useTransform, type Variants } from 'framer-motion';
import { FadeIn } from '../components/FadeIn';
import { AnimatedText } from '../components/AnimatedText';
import { ContactButton } from '../components/ContactButton';

interface AboutSectionProps {
  onContactClick?: () => void;
}

const skills = [
  { label: 'Machine Learning', color: '#6C63FF' },
  { label: 'Deep Learning', color: '#FF6584' },
  { label: 'Computer Vision', color: '#43CFAA' },
  { label: 'Python', color: '#FFD166' },
  { label: 'Full-Stack Dev', color: '#00B4D8' },
  { label: 'AI & ML', color: '#9B5DE5' },
];

// Floating pill animation
const floatVariants = (i: number): Variants => ({
  animate: {
    y: [0, -12, 0],
    transition: {
      duration: 3 + i * 0.4,
      repeat: Infinity,
      ease: 'easeInOut' as const,
      delay: i * 0.25,
    },
  },
});

export const AboutSection: React.FC<AboutSectionProps> = ({ onContactClick }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] });

  // Parallax for decorative orb
  const orbY = useTransform(scrollYProgress, [0, 1], [-60, 60]);

  const paragraphText =
    "I'm Akshay Thakur, a Computer Science Engineering - AI & Machine Learning student passionate about building intelligent applications and solving real-world problems through technology. I specialize in Machine Learning, Deep Learning, Computer Vision, Python, and Full-Stack Web Development, and enjoy turning innovative ideas into practical solutions.";

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative min-h-screen w-full flex flex-col items-center justify-center text-center bg-darkBg text-accentText px-5 sm:px-8 md:px-10 py-20 overflow-hidden"
    >
      {/* ─── Animated background orb ─── */}
      <motion.div
        style={{ y: orbY }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center z-0"
      >
        <div
          className="w-[500px] h-[500px] rounded-full opacity-10 blur-[120px]"
          style={{
            background: 'radial-gradient(circle, #6C63FF 0%, #00B4D8 50%, transparent 80%)',
          }}
        />
      </motion.div>

      {/* ─── Decorative corner images ─── */}

      {/* Top-Left: Moon */}
      <FadeIn delay={0.1} x={-80} y={0} duration={0.9} className="absolute top-[4%] left-[1%] sm:left-[2%] md:left-[4%] z-10 pointer-events-none">
        <motion.img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/moon_icon.11395d36.png"
          alt="3D Moon"
          className="w-[70px] sm:w-[130px] md:w-[210px] h-auto object-contain"
          animate={{ rotate: [0, 8, -8, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          loading="lazy"
          decoding="async"
          width="210"
          height="210"
        />
      </FadeIn>

      {/* Bottom-Left: Cylinder */}
      <FadeIn delay={0.25} x={-80} y={0} duration={0.9} className="absolute bottom-[8%] left-[3%] sm:left-[6%] md:left-[10%] z-10 pointer-events-none">
        <motion.img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/p59_1.4659672e.png"
          alt="3D Cylinder Object"
          className="w-[60px] sm:w-[110px] md:w-[180px] h-auto object-contain"
          animate={{ y: [0, -14, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          loading="lazy"
          decoding="async"
          width="180"
          height="180"
        />
      </FadeIn>

      {/* Top-Right: Lego */}
      <FadeIn delay={0.15} x={80} y={0} duration={0.9} className="absolute top-[4%] right-[1%] sm:right-[2%] md:right-[4%] z-10 pointer-events-none">
        <motion.img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/lego_icon-1.703bb594.png"
          alt="3D Lego Block"
          className="w-[70px] sm:w-[130px] md:w-[210px] h-auto object-contain"
          animate={{ y: [0, -18, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          loading="lazy"
          decoding="async"
          width="210"
          height="210"
        />
      </FadeIn>

      {/* Bottom-Right: Group nodes */}
      <FadeIn delay={0.3} x={80} y={0} duration={0.9} className="absolute bottom-[8%] right-[3%] sm:right-[6%] md:right-[10%] z-10 pointer-events-none">
        <motion.img
          src="https://shrug-person-78902957.figma.site/_components/v2/ebb2b8f25d8e24d5f0a5ca8af4c950de81aa2fd7/Group_134-1.2e04f3ce.png"
          alt="3D Group Nodes"
          className="w-[70px] sm:w-[140px] md:w-[220px] h-auto object-contain"
          animate={{ rotate: [0, -6, 6, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          loading="lazy"
          decoding="async"
          width="220"
          height="220"
        />
      </FadeIn>

      {/* ─── Main content ─── */}
      <div className="flex flex-col items-center z-20 max-w-4xl w-full">

        {/* Heading */}
        <FadeIn delay={0} y={40}>
          <h2 className="hero-heading font-kanit font-black uppercase leading-none tracking-tight text-[clamp(3rem,12vw,160px)]">
            About me
          </h2>
        </FadeIn>

        <div className="h-6 sm:h-10 md:h-16" />

        {/* Scroll-revealing animated text */}
        <AnimatedText
          text={paragraphText}
          className="font-kanit font-medium text-center leading-relaxed text-[#D7E2EA] max-w-[620px] text-[clamp(1rem,2vw,1.25rem)]"
        />

        <div className="h-6 sm:h-10 md:h-14" />

        {/* ─── Floating Skill Pills ─── */}
        <FadeIn delay={0.3} y={30}>
          <div className="flex flex-wrap gap-3 justify-center max-w-[600px]">
            {skills.map((skill, i) => (
              <motion.span
                key={skill.label}
                variants={floatVariants(i)}
                animate="animate"
                whileHover={{ scale: 1.12, boxShadow: `0 0 18px ${skill.color}88` }}
                className="px-4 py-1.5 rounded-full text-sm font-kanit font-semibold cursor-default select-none"
                style={{
                  border: `1.5px solid ${skill.color}55`,
                  color: skill.color,
                  background: `${skill.color}12`,
                  backdropFilter: 'blur(6px)',
                }}
              >
                {skill.label}
              </motion.span>
            ))}
          </div>
        </FadeIn>

        <div className="h-8 sm:h-14 md:h-20" />

        {/* Contact button */}
        <FadeIn delay={0.5} y={20}>
          <ContactButton onClick={onContactClick} />
        </FadeIn>
      </div>
    </section>
  );
};

export default AboutSection;
