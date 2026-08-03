import React, { useRef } from 'react';

interface SkillCardProps {
  name: string;
  logo?: string;
  emoji?: string;
  emojiColor?: string;
  glowColor: string;
  invertLogo?: boolean;
}

export const SkillCard: React.FC<SkillCardProps> = ({
  name,
  logo,
  emoji,
  emojiColor,
  glowColor,
  invertLogo = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const glareDiskRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    const glow = glowRef.current;
    const glareDisk = glareDiskRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // Mouse X relative to card
    const y = e.clientY - rect.top;  // Mouse Y relative to card

    const width = rect.width;
    const height = rect.height;

    // Normalize coordinates: range from -0.5 to 0.5
    const px = x / width - 0.5;
    const py = y / height - 0.5;

    // Limit maximum tilt angle (in degrees)
    const maxTilt = 10;
    const tiltX = -py * maxTilt;
    const tiltY = px * maxTilt;

    // 1. Apply 3D Tilt transform directly to DOM (transforms only, 60+ FPS)
    card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.03, 1.03, 1.03)`;

    // 2. Translate glow slightly (parallax/depth effect on GPU)
    if (glow) {
      glow.style.transform = `translate3d(${px * 20}px, ${py * 20}px, 0) scale(1.05)`;
    }

    // 3. Translate the pre-rendered glare disk on GPU (instead of updating gradient background)
    if (glareDisk) {
      // Glare disk is 200px x 200px. Offset by 100px to center it on the mouse pointer.
      glareDisk.style.transform = `translate3d(${x - 100}px, ${y - 100}px, 0)`;
    }
  };

  const handleMouseEnter = () => {
    const card = cardRef.current;
    const glow = glowRef.current;
    const glareDisk = glareDiskRef.current;
    if (!card) return;

    // Remove transitions during mouse tracking for zero-latency response
    card.style.transition = 'none';
    card.style.borderColor = 'rgba(215, 226, 234, 0.22)';
    card.style.background = 'rgba(255, 255, 255, 0.08)';

    if (glow) {
      glow.style.transition = 'opacity 0.3s ease, transform 0.1s ease';
      glow.style.opacity = '0.45';
    }
    if (glareDisk) {
      glareDisk.style.transition = 'opacity 0.3s ease';
      glareDisk.style.opacity = '1';
    }
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    const glow = glowRef.current;
    const glareDisk = glareDiskRef.current;
    if (!card) return;

    // Smoothly transition back to original flat state on mouse leave
    card.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), border-color 0.5s ease, background 0.5s ease';
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    card.style.borderColor = emojiColor ? 'transparent' : 'rgba(215, 226, 234, 0.08)';
    card.style.background = emojiColor ? emojiColor : 'rgba(255, 255, 255, 0.03)';

    if (glow) {
      glow.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.5s ease';
      glow.style.transform = 'translate3d(0, 0, 0) scale(0.95)';
      glow.style.opacity = '0';
    }

    if (glareDisk) {
      glareDisk.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.5s ease';
      glareDisk.style.transform = 'translate3d(-100px, -100px, 0)';
      glareDisk.style.opacity = '0';
    }
  };

  return (
    <div className="relative w-full select-none group">
      {/* Background Glow (Dynamic Color Shadow) */}
      <div
        ref={glowRef}
        className="absolute inset-0 rounded-[18px] sm:rounded-[22px] pointer-events-none blur-[28px] opacity-0"
        style={{
          backgroundColor: glowColor,
          transform: 'scale(0.95)',
          transition: 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.5s ease',
          zIndex: -1,
        }}
      />

      {/* Tilt Card Container */}
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`skill-card${invertLogo ? ' invert-logo' : ''} relative w-full overflow-hidden rounded-[18px] sm:rounded-[22px] border border-[rgba(215,226,234,0.08)] bg-[rgba(255,255,255,0.03)] flex flex-col items-center justify-center gap-3 sm:gap-4 py-6 sm:py-8 px-3 cursor-default`}
        style={{
          transformStyle: 'preserve-3d',
          transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          transition: 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), border-color 0.5s ease, background 0.5s ease',
          background: emojiColor ? emojiColor : undefined,
          borderColor: emojiColor ? 'transparent' : undefined,
        }}
      >
        {/* Surface Glare Overlay Container */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[18px] sm:rounded-[22px] z-10">
          {/* Pre-rendered Glare Disk (Translated using GPU for maximum performance) */}
          <div
            ref={glareDiskRef}
            className="absolute pointer-events-none opacity-0 bg-[radial-gradient(circle,rgba(255,255,255,0.15)_0%,rgba(255,255,255,0)_70%)]"
            style={{
              width: '200px',
              height: '200px',
              left: 0,
              top: 0,
              transform: 'translate3d(-100px, -100px, 0)',
            }}
          />
        </div>

        {/* 3D Depth Content Wrapper */}
        <div
          className="flex flex-col items-center justify-center gap-3 sm:gap-4 w-full relative z-20"
          style={{ transform: 'translateZ(24px)' }}
        >
          {logo ? (
            <img
              src={logo}
              alt={name}
              className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 object-contain transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
              width="80"
              height="80"
              decoding="async"
            />
          ) : (
            <span className="skill-emoji text-[3rem] sm:text-[4rem] md:text-[5rem] block transition-transform duration-300 group-hover:scale-105 leading-none">
              {emoji}
            </span>
          )}
          <span className="skill-name font-kanit font-medium uppercase tracking-widest text-[9px] sm:text-[10px] md:text-xs text-center leading-tight text-[#D7E2EA]/45 group-hover:text-[#D7E2EA]/90 transition-colors duration-300">
            {name}
          </span>
        </div>
      </div>
    </div>
  );
};

export default SkillCard;
