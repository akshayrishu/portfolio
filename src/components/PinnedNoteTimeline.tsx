import React from 'react';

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

/* Exact alternating zigzag desktop placements (left/right, ~8deg rotations) */
const CARD_POSITIONS = [
  { top: 24, left: '6%', right: 'auto', rotate: 8 },
  { top: 132, left: 'auto', right: '6%', rotate: -8 },
  { top: 382, left: '7%', right: 'auto', rotate: 8 },
  { top: 536, left: 'auto', right: '7%', rotate: -8 },
  { top: 760, left: '8%', right: 'auto', rotate: 8 },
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

const ConnectorPath: React.FC<{ stepCount: number; height: number }> = ({
  stepCount,
  height,
}) => {
  const segCount = Math.max(0, Math.min(PATH_SEGMENTS.length, stepCount - 1));
  if (segCount === 0) return null;

  const d = PATH_SEGMENTS.slice(0, segCount).join(' ');

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 1000 ${height}`}
      preserveAspectRatio="none"
      className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-0"
    >
      <path
        d={d}
        fill="none"
        stroke="rgba(255, 255, 255, 0.22)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="8 6"
        className="pinned-dash-anim"
      />
    </svg>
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
  const fallbackTheme = ACCENT_THEMES[step.theme ?? THEME_CYCLE[index % THEME_CYCLE.length]];
  const accentColor = step.accentColor ?? fallbackTheme.accent;
  const accentBg = step.accentBg ?? fallbackTheme.bg;
  const accentBorder = step.accentBorder ?? fallbackTheme.border;
  const numLabel = String(index + 1).padStart(2, '0');

  return (
    <article
      className="pinned-note-card w-full lg:w-[280px] rounded-[25px] p-[8px] bg-[#0B0B0D] border border-white/[0.12] shadow-[0_12px_28px_rgba(0,0,0,0.65)] lg:absolute z-10 hover:z-30"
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
    </article>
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
        /* Subtle 32px horizontal ruled-paper lines across pure black background */
        .pinned-timeline-ruled {
          background-image: repeating-linear-gradient(
            to bottom,
            rgba(255, 255, 255, 0.055) 0px,
            rgba(255, 255, 255, 0.055) 1px,
            transparent 1px,
            transparent 32px
          );
        }

        /* Soft left & right edge fades blending ruled lines into #000000 */
        .pinned-timeline-fade {
          background: linear-gradient(
            90deg,
            #000000 0%,
            rgba(0, 0, 0, 0) 16%,
            rgba(0, 0, 0, 0) 84%,
            #000000 100%
          );
        }

        /* Continuous traveling dash animation (offset only, seamless loop) */
        @keyframes pinned-dash-travel {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -28; }
        }

        .pinned-dash-anim {
          animation: pinned-dash-travel 3s linear infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .pinned-dash-anim {
            animation: none;
          }
        }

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

          .pinned-note-card:hover {
            transform: rotate(var(--card-rot, 0deg)) scale(1.05);
            border-color: rgba(255, 255, 255, 0.24);
            box-shadow: 0 20px 42px rgba(0, 0, 0, 0.82);
          }
        }
      `}</style>

      {/* Background ruled paper lines + soft edge fades behind all cards */}
      <div
        aria-hidden="true"
        className="pinned-timeline-ruled pointer-events-none absolute inset-0 z-0"
      />
      <div
        aria-hidden="true"
        className="pinned-timeline-fade pointer-events-none absolute inset-0 z-0"
      />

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
