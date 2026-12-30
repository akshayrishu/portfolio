import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type AccentThemeKey = 'coral' | 'sky' | 'mint';

export interface TimelineStep {
  title: string;
  description: string;
  theme?: AccentThemeKey;
  /** Optional custom accent overrides */
  accentColor?: string;
  accentBg?: string;
  accentBorder?: string;
}

export interface PinnedNoteTimelineProps {
  steps: TimelineStep[];
  className?: string;
}

interface ThemeTokens {
  accent: string;
  bg: string;
  border: string;
}

const ACCENT_THEMES: Record<AccentThemeKey, ThemeTokens> = {
  coral: {
    accent: '#FB7185',
    bg: 'rgba(251, 113, 133, 0.085)',
    border: 'rgba(251, 113, 133, 0.26)',
  },
  sky: {
    accent: '#38BDF8',
    bg: 'rgba(56, 189, 248, 0.085)',
    border: 'rgba(56, 189, 248, 0.26)',
  },
  mint: {
    accent: '#34D399',
    bg: 'rgba(52, 211, 153, 0.085)',
    border: 'rgba(52, 211, 153, 0.26)',
  },
};

const THEME_CYCLE: AccentThemeKey[] = ['coral', 'sky', 'mint'];

const DESKTOP_HEIGHTS: Record<number, number> = {
  1: 400,
  2: 450,
  3: 800,
  4: 900,
  5: 1130,
};

/* Exact alternating zigzag desktop placements (left/right, refined ~5deg rotations) */
const CARD_POSITIONS = [
  { top: 24, left: '6%', right: 'auto', rotate: 5 },
  { top: 132, left: 'auto', right: '6%', rotate: -5 },
  { top: 382, left: '7%', right: 'auto', rotate: 5 },
  { top: 536, left: 'auto', right: '7%', rotate: -5 },
  { top: 760, left: '8%', right: 'auto', rotate: 5 },
] as const;

/* Smooth Bézier connector segments in a 1000 x 1130 coordinate space */
const PATH_SEGMENTS = [
  'M 290 250 C 440 245, 550 185, 675 235',
  'M 715 390 C 600 475, 420 420, 315 510',
  'M 295 660 C 440 705, 560 610, 680 685',
  'M 710 830 C 570 910, 425 820, 320 910',
] as const;

const PushPinIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className="shrink-0 drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]"
  >
    <path
      d="M19.5 4.5L27.5 12.5C28.1 13.1 27.9 14.2 27.1 14.5L22.4 16.3L19.1 21.8C18.8 22.3 18.2 22.5 17.6 22.4L14.2 19L7.6 25.6C7 26.2 6 26.2 5.4 25.6C4.8 25 4.8 24 5.4 23.4L12 16.8L8.6 13.4C8.5 12.8 8.7 12.2 9.2 11.9L14.7 8.6L16.5 3.9C16.8 3.1 17.9 2.9 18.5 3.5L19.5 4.5Z"
      fill={color}
    />
    <circle cx="19.5" cy="11.5" r="1.8" fill="rgba(255,255,255,0.45)" />
  </svg>
);

interface GalacticParticle {
  /** Which segment index (0..segCount-1) this particle belongs to */
  segIndex: number;
  /** Normalized progress along curve (0..1) */
  t: number;
  /** Signed perpendicular offset from curve centerline in viewBox units */
  normalOffset: number;
  /** Radius in CSS pixels */
  r: number;
  /** RGB string */
  rgb: string;
  /** Base opacity */
  baseAlpha: number;
  /** Twinkle amplitude */
  twinkleAmp: number;
  /** Independent twinkle speed (rad/sec) */
  twinkleSpeed: number;
  /** Independent twinkle phase */
  twinklePhase: number;
  /** Very slow drift along the curved path (t units / sec; 0 for anchored dust) */
  flowSpeed: number;
  /** Layer: 0 = cosmic dust, 1 = galactic core star, 2 = sparse halo star */
  layer: 0 | 1 | 2;
  /** Tiny atmospheric halo only on a few brightest core stars */
  hasGlow: boolean;
}

/** Seeded PRNG for stable, natural-looking organic star clumping on every load */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Approximate Gaussian distribution (centered at 0, std ≈ 1) */
function gauss(rand: () => number): number {
  return ((rand() + rand() + rand()) - 1.5) * 1.45;
}

function pickGalacticColor(rand: () => number, layer: 0 | 1 | 2): string {
  const roll = rand();
  if (layer === 0) {
    // Cosmic dust: strictly soft silver (#D9D9D9) & muted grey (#888888)
    return roll < 0.45 ? '217, 217, 217' : '136, 136, 136';
  }
  // Core & halo stars: ~93% white/silver/grey, ~7% subtle warm orange (#C87942)
  if (roll < 0.62) return '255, 255, 255';
  if (roll < 0.84) return '217, 217, 217';
  if (roll < 0.93) return '136, 136, 136';
  return '200, 121, 66';
}

interface CurveSample {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

const CURVE_SAMPLE_COUNT = 220;

const ConnectorPath: React.FC<{ stepCount: number; height: number }> = ({
  stepCount,
  height,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const segCount = Math.max(0, Math.min(PATH_SEGMENTS.length, stepCount - 1));

  useEffect(() => {
    if (segCount === 0) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Sample the EXACT preserved SVG Bezier curve centerlines + unit normals
    const curves: CurveSample[][] = [];
    for (let s = 0; s < segCount; s++) {
      const pathEl = pathRefs.current[s];
      if (!pathEl) continue;
      const totalLen = pathEl.getTotalLength();
      const samples: CurveSample[] = new Array(CURVE_SAMPLE_COUNT);
      for (let i = 0; i < CURVE_SAMPLE_COUNT; i++) {
        const d = (i / (CURVE_SAMPLE_COUNT - 1)) * totalLen;
        const p = pathEl.getPointAtLength(d);
        const p0 = pathEl.getPointAtLength(Math.max(0, d - 1.5));
        const p1 = pathEl.getPointAtLength(Math.min(totalLen, d + 1.5));
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const len = Math.hypot(dx, dy) || 1;
        samples[i] = { x: p.x, y: p.y, nx: -dy / len, ny: dx / len };
      }
      curves.push(samples);
    }
    if (curves.length === 0) return;

    // Build 3 authentic Milky Way layers along each curve (seeded for natural stability)
    const rand = mulberry32(4217);
    const particles: GalacticParticle[] = [];

    for (let s = 0; s < curves.length; s++) {
      // Layer 2: Fine cosmic dust lanes (soft silver & muted grey dissolving outward)
      for (let i = 0; i < 240; i++) {
        const t = rand();
        // Natural density variation / faint organic clumping along the arc
        const clump = 0.65 + 0.35 * Math.sin(t * Math.PI * 5 + s * 1.9);
        particles.push({
          segIndex: s,
          t,
          normalOffset: gauss(rand) * 19,
          r: 0.9 + rand() * 2.1,
          rgb: pickGalacticColor(rand, 0),
          baseAlpha: (0.025 + rand() * 0.085) * clump,
          twinkleAmp: 0.015,
          twinkleSpeed: 0.25 + rand() * 0.45,
          twinklePhase: rand() * Math.PI * 2,
          flowSpeed: rand() < 0.28 ? 0.004 + rand() * 0.006 : 0,
          layer: 0,
          hasGlow: false,
        });
      }

      // Layer 1: Galactic core — dense narrow stream of tiny crisp stars along centerline
      for (let i = 0; i < 165; i++) {
        const t = rand();
        const isBright = rand() < 0.14;
        const baseAlpha = isBright ? 0.55 + rand() * 0.35 : 0.20 + rand() * 0.40;
        particles.push({
          segIndex: s,
          t,
          normalOffset: gauss(rand) * 7.5,
          r: isBright ? 0.95 + rand() * 0.65 : 0.45 + rand() * 0.55,
          rgb: pickGalacticColor(rand, 1),
          baseAlpha,
          twinkleAmp: baseAlpha * (0.28 + rand() * 0.42),
          twinkleSpeed: 0.5 + rand() * 1.8,
          twinklePhase: rand() * Math.PI * 2,
          flowSpeed: rand() < 0.22 ? 0.006 + rand() * 0.011 : 0,
          layer: 1,
          hasGlow: isBright && rand() < 0.55,
        });
      }

      // Layer 3: Sparse outer/background stars dissolving softly into pure black
      for (let i = 0; i < 55; i++) {
        const t = rand();
        const baseAlpha = 0.14 + rand() * 0.38;
        particles.push({
          segIndex: s,
          t,
          normalOffset: gauss(rand) * 38,
          r: 0.45 + rand() * 0.75,
          rgb: pickGalacticColor(rand, 2),
          baseAlpha,
          twinkleAmp: baseAlpha * (0.3 + rand() * 0.45),
          twinkleSpeed: 0.4 + rand() * 1.5,
          twinklePhase: rand() * Math.PI * 2,
          flowSpeed: 0,
          layer: 2,
          hasGlow: false,
        });
      }
    }

    let cw = 1000;
    let ch = height;
    let rafId: number | null = null;
    let isVisible = true;
    let lastTime = performance.now();
    let elapsed = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      cw = Math.max(1, rect.width);
      ch = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (dt: number) => {
      const sx = cw / 1000;
      const sy = ch / height;
      ctx.clearRect(0, 0, cw, ch);

      // Subtle atmospheric galactic spine glow (ultra-restrained white wash along centerline)
      ctx.save();
      ctx.scale(sx, sy);
      ctx.lineCap = 'round';
      for (let s = 0; s < curves.length; s++) {
        const d = PATH_SEGMENTS[s];
        const p2d = new Path2D(d);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.022)';
        ctx.lineWidth = 28;
        ctx.stroke(p2d);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
        ctx.lineWidth = 10;
        ctx.stroke(p2d);
      }
      ctx.restore();

      // Render Layer 0 (dust) -> Layer 2 (sparse halo) -> Layer 1 (bright core)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const curve = curves[p.segIndex];
        if (!curve) continue;

        if (!shouldReduceMotion && p.flowSpeed > 0) {
          p.t = (p.t + p.flowSpeed * dt) % 1;
        }

        const fIdx = p.t * (CURVE_SAMPLE_COUNT - 1);
        const i0 = Math.floor(fIdx);
        const i1 = Math.min(CURVE_SAMPLE_COUNT - 1, i0 + 1);
        const frac = fIdx - i0;
        const c0 = curve[i0];
        const c1 = curve[i1];

        const bx = c0.x + (c1.x - c0.x) * frac;
        const by = c0.y + (c1.y - c0.y) * frac;
        const nx = c0.nx + (c1.nx - c0.nx) * frac;
        const ny = c0.ny + (c1.ny - c0.ny) * frac;

        // Softly taper density/alpha near the very start & end of each curved path
        const edgeFade = Math.min(1, Math.min(p.t, 1 - p.t) / 0.08);
        const x = (bx + nx * p.normalOffset) * sx;
        const y = (by + ny * p.normalOffset) * sy;

        let alpha = p.baseAlpha;
        if (!shouldReduceMotion) {
          alpha += Math.sin(elapsed * p.twinkleSpeed + p.twinklePhase) * p.twinkleAmp;
        }
        alpha = Math.max(0.015, Math.min(0.92, alpha)) * edgeFade;

        if (p.layer === 0) {
          // Dust puff with radial softness
          const grad = ctx.createRadialGradient(x, y, 0, x, y, p.r * 2.2);
          grad.addColorStop(0, `rgba(${p.rgb}, ${alpha.toFixed(3)})`);
          grad.addColorStop(1, `rgba(${p.rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, p.r * 2.2, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        if (p.hasGlow) {
          const glowR = p.r * 3.4;
          const grad = ctx.createRadialGradient(x, y, 0, x, y, glowR);
          grad.addColorStop(0, `rgba(${p.rgb}, ${(alpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${p.rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (!isVisible || document.hidden || shouldReduceMotion) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;
      drawFrame(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (shouldReduceMotion) {
        drawFrame(0);
        return;
      }
      if (isVisible && !document.hidden && rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    resize();
    drawFrame(0);

    const ro = new ResizeObserver(() => {
      resize();
      if (shouldReduceMotion) drawFrame(0);
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) start();
        else stop();
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [segCount, height, shouldReduceMotion]);

  if (segCount === 0) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-0 overflow-hidden"
    >
      {/* Hidden SVG holding the exact preserved Bezier path geometry for sampling */}
      <svg
        viewBox={`0 0 1000 ${height}`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
      >
        {PATH_SEGMENTS.slice(0, segCount).map((d, i) => (
          <path
            key={d}
            ref={(el) => {
              pathRefs.current[i] = el;
            }}
            d={d}
            fill="none"
          />
        ))}
      </svg>

      {/* Live Canvas 2D Milky Way star-and-dust galactic trails */}
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};

interface PinnedNoteCardProps {
  step: TimelineStep;
  index: number;
  position: (typeof CARD_POSITIONS)[number];
}

const PinnedNoteCard: React.FC<PinnedNoteCardProps> = ({
  step,
  index,
  position,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const fallbackTheme = ACCENT_THEMES[step.theme ?? THEME_CYCLE[index % THEME_CYCLE.length]];
  const accentColor = step.accentColor ?? fallbackTheme.accent;
  const accentBg = step.accentBg ?? fallbackTheme.bg;
  const accentBorder = step.accentBorder ?? fallbackTheme.border;
  const numLabel = String(index + 1).padStart(2, '0');

  return (
    <motion.article
      tabIndex={0}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.55,
        delay: shouldReduceMotion ? 0 : index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="pinned-note-card w-full lg:w-[280px] rounded-[25px] p-[8px] bg-[#0B0B0D] border border-white/[0.12] shadow-[0_12px_28px_rgba(0,0,0,0.65)] lg:absolute z-10 hover:z-30 focus-visible:z-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99543]/70"
      style={
        {
          '--card-top': `${position.top}px`,
          '--card-left': position.left,
          '--card-right': position.right,
          '--card-rot': `${position.rotate}deg`,
        } as React.CSSProperties
      }
    >
      {/* Centered Push-Pin Icon */}
      <div className="w-full flex justify-center pt-2 pb-[24px]">
        <PushPinIcon color={accentColor} />
      </div>

      {/* Pale Accent Inner Panel */}
      <div
        className="rounded-[15px] p-[15px] border"
        style={{
          backgroundColor: accentBg,
          borderColor: accentBorder,
        }}
      >
        <span
          className="block text-[36px] leading-none font-bold mb-4 select-none tabular-nums"
          style={{
            fontFamily: "'Caveat', cursive",
            color: accentColor,
          }}
        >
          {numLabel}
        </span>

        <h3 className="font-kanit text-[22px] sm:text-[24px] font-semibold leading-[1.12] text-[#FFFFFF] mb-2 break-words">
          {step.title}
        </h3>

        <p className="font-kanit text-[14px] leading-[20px] tracking-[-0.01em] text-[#D7E2EA]/75 font-light">
          {step.description}
        </p>
      </div>
    </motion.article>
  );
};

export const PinnedNoteTimeline: React.FC<PinnedNoteTimelineProps> = ({
  steps,
  className = '',
}) => {
  const visibleSteps = steps.slice(0, 5);
  const stepCount = visibleSteps.length;
  const desktopHeight = DESKTOP_HEIGHTS[stepCount] ?? 1130;

  return (
    <div
      className={`pinned-timeline-root relative w-full ${className}`}
      style={
        {
          '--timeline-desktop-h': `${desktopHeight}px`,
        } as React.CSSProperties
      }
    >
      <style>{`
        /* Desktop zigzag positioning & hover scale preserving original rotation */
        @media (min-width: 1024px) {
          .pinned-timeline-board {
            height: var(--timeline-desktop-h, 1130px);
          }

          .pinned-note-card {
            top: var(--card-top);
            left: var(--card-left);
            right: var(--card-right);
            transform: rotate(var(--card-rot, 0deg)) scale(1);
            transition: transform 300ms ease-out, box-shadow 300ms ease-out, border-color 300ms ease-out;
          }

          .pinned-note-card:hover,
          .pinned-note-card:focus-visible {
            transform: rotate(var(--card-rot, 0deg)) scale(1.05);
            border-color: rgba(233, 149, 67, 0.55);
            box-shadow: 0 20px 42px rgba(0, 0, 0, 0.82), 0 0 24px rgba(233, 149, 67, 0.14);
          }
        }
      `}</style>

      {/* Centered board container (max-w 1000px) */}
      <div className="pinned-timeline-board relative z-10 w-full max-w-[520px] lg:max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-0 py-8 lg:py-0 flex flex-col gap-[32px] lg:block">
        <ConnectorPath stepCount={stepCount} height={desktopHeight} />

        {visibleSteps.map((step, idx) => (
          <PinnedNoteCard
            key={`${idx}-${step.title}`}
            step={step}
            index={idx}
            position={CARD_POSITIONS[idx] ?? CARD_POSITIONS[4]}
          />
        ))}
      </div>
    </div>
  );
};

export default PinnedNoteTimeline;
