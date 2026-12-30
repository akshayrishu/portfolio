import React, { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  /** Radius in CSS pixels (diameter strictly 1–4px) */
  r: number;
  /** Depth factor: 0 (far/dim) -> 1 (near/brighter) */
  depth: number;
  /** Base brightness alpha */
  baseAlpha: number;
  /** Twinkle amplitude (0..baseAlpha) */
  twinkleAmp: number;
  /** Independent twinkle angular speed (rad/sec) */
  twinkleSpeed: number;
  /** Independent twinkle starting phase */
  twinklePhase: number;
  /** Extremely gentle omnidirectional drift (px/sec) — never falls like snow */
  driftX: number;
  driftY: number;
  rgb: string;
  /** Only a tiny handful of closer stars carry a subtle micro-glow */
  hasGlow: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  age: number;
  life: number;
  alpha: number;
  headRadius: number;
  tailRgb: string;
}

function getStarCount(width: number): number {
  if (width < 640) return 75;     // Mobile
  if (width < 1024) return 120;   // Tablet
  if (width >= 2200) return 230;  // Large desktop / 4K
  return 175;                     // Standard laptop / desktop
}

function pickStarColor(): string {
  const roll = Math.random();
  if (roll < 0.78) return '255, 255, 255'; // 78% crisp white
  if (roll < 0.95) return '200, 206, 214'; // 17% soft light grey
  return '233, 149, 67';                   // 5% muted portfolio orange (#E99543)
}

function createStar(width: number, height: number): Star {
  // Natural diameter distribution:
  // ~78% tiny points (1–2px diameter -> r = 0.5–1.0)
  // ~17% secondary   (2–3px diameter -> r = 1.0–1.5)
  // ~5%  max closer  (3–4px diameter -> r = 1.5–2.0, hard cap 4px)
  const tier = Math.random();
  let r: number;
  let depth: number;
  if (tier < 0.78) {
    r = 0.5 + Math.random() * 0.5;
    depth = Math.random() * 0.45;
  } else if (tier < 0.95) {
    r = 1.0 + Math.random() * 0.5;
    depth = 0.45 + Math.random() * 0.35;
  } else {
    r = 1.5 + Math.random() * 0.5;
    depth = 0.8 + Math.random() * 0.2;
  }

  // Random gentle omnidirectional drift angle (so stars never look like falling snow)
  const angle = Math.random() * Math.PI * 2;
  const driftSpeed = 0.4 + depth * 1.4; // whisper-slow 0.4–1.8 px/sec

  const baseAlpha = 0.16 + depth * 0.56;
  const twinkleAmp = baseAlpha * (0.35 + Math.random() * 0.45);

  return {
    x: Math.random() * width,
    y: Math.random() * height,
    r,
    depth,
    baseAlpha,
    twinkleAmp,
    twinkleSpeed: 0.45 + Math.random() * 1.65,
    twinklePhase: Math.random() * Math.PI * 2,
    driftX: Math.cos(angle) * driftSpeed,
    driftY: Math.sin(angle) * driftSpeed,
    rgb: pickStarColor(),
    hasGlow: depth > 0.78 && Math.random() < 0.42, // Very few stars get a soft micro-glow
  };
}

function createShootingStar(width: number, height: number): ShootingStar {
  const isMobile = width < 640;
  // Sweep diagonally downward either left-to-right or right-to-left
  const goRight = Math.random() < 0.65;
  const angleDeg = goRight
    ? 22 + Math.random() * 20   // 22°..42° down-right
    : 138 + Math.random() * 20; // 138°..158° down-left
  const rad = (angleDeg * Math.PI) / 180;
  const speed = (isMobile ? 290 : 380) + Math.random() * (isMobile ? 120 : 190);
  const length = (isMobile ? 65 : 100) + Math.random() * (isMobile ? 45 : 85);
  const isWarmAccent = Math.random() < 0.12; // Rare subtle muted-orange accent streak

  return {
    x: goRight ? Math.random() * width * 0.7 : width * (0.3 + Math.random() * 0.7),
    y: Math.random() * height * 0.48,
    vx: Math.cos(rad) * speed,
    vy: Math.sin(rad) * speed,
    length,
    age: 0,
    life: 0.75 + Math.random() * 0.55,
    alpha: 0.52 + Math.random() * 0.24,
    headRadius: isMobile ? 1.0 : 1.25 + Math.random() * 0.35,
    tailRgb: isWarmAccent ? '200, 121, 66' : '217, 217, 217', // rare #C87942 or silver #D9D9D9
  };
}

function wrap(val: number, max: number): number {
  const mod = val % max;
  return mod < 0 ? mod + max : mod;
}

/**
 * Minimal persistent deep-space starfield overlay (pure Canvas 2D, zero dependencies).
 * - Fixed across the entire portfolio; never restarts on scroll or section changes.
 * - Tiny twinkling points of light (1–4px diameter max), whisper-slow drift, subtle scroll parallax.
 * - Strictly pointer-events: none; pauses when tab is hidden; static when prefers-reduced-motion is on.
 */
export const StarfieldOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let stars: Star[] = [];
    const meteors: ShootingStar[] = [];
    let nextMeteorIn = 3.2 + Math.random() * 3.8; // Natural random first appearance
    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderStars = (dt: number) => {
      const scrollY = window.scrollY;
      ctx.clearRect(0, 0, width, height);

      // Keep the Hero portrait video completely free of stars on every viewport & scroll position
      const videoEl = document.querySelector('#hero video');
      let vRect: DOMRect | null = null;
      if (videoEl) {
        const r = videoEl.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < height) {
          vRect = r;
        }
      }

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];

        if (!reducedMotion) {
          s.x = wrap(s.x + s.driftX * dt, width);
          s.y = wrap(s.y + s.driftY * dt, height);
        }

        // Subtle scroll-linked depth parallax (distant stars barely shift, closer shift slightly more)
        const parallaxOffset = scrollY * (0.015 + s.depth * 0.045);
        const drawY = wrap(s.y - parallaxOffset, height);

        // Skip any star overlapping the Hero video area
        if (
          vRect &&
          s.x >= vRect.left &&
          s.x <= vRect.right &&
          drawY >= vRect.top &&
          drawY <= vRect.bottom
        ) {
          continue;
        }

        // Gentle independent twinkle
        let alpha = s.baseAlpha;
        if (!reducedMotion) {
          const wave = Math.sin(elapsed * s.twinkleSpeed + s.twinklePhase);
          alpha = Math.max(0.06, Math.min(0.88, s.baseAlpha + wave * s.twinkleAmp));
        }

        // Very few closer stars get a whisper-soft micro-glow
        if (s.hasGlow) {
          const glowR = s.r * 3.0;
          const grad = ctx.createRadialGradient(s.x, drawY, 0, s.x, drawY, glowR);
          grad.addColorStop(0, `rgba(${s.rgb}, ${(alpha * 0.42).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${s.rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.x, drawY, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp tiny star pinpoint
        ctx.beginPath();
        ctx.arc(s.x, drawY, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Rare atmospheric shooting stars (skipped under reduced motion)
      if (!reducedMotion && dt > 0) {
        const maxMeteors = width < 640 ? 1 : 2;
        nextMeteorIn -= dt;
        if (nextMeteorIn <= 0 && meteors.length < maxMeteors) {
          meteors.push(createShootingStar(width, height));
          // Long organic pause so shooting stars remain rare & atmospheric
          nextMeteorIn = width < 640
            ? 7.5 + Math.random() * 7.5
            : 4.5 + Math.random() * 6.5;
        }

        if (meteors.length > 0) {
          ctx.save();
          // Clip out the Hero video area so streaks never cross over the portrait
          if (vRect) {
            ctx.beginPath();
            ctx.rect(0, 0, width, height);
            ctx.rect(vRect.left, vRect.top, vRect.width, vRect.height);
            ctx.clip('evenodd');
          }

          for (let i = meteors.length - 1; i >= 0; i--) {
            const m = meteors[i];
            m.age += dt;
            m.x += m.vx * dt;
            m.y += m.vy * dt;

            if (
              m.age >= m.life ||
              m.x < -m.length - 40 ||
              m.x > width + m.length + 40 ||
              m.y > height + m.length + 40
            ) {
              meteors.splice(i, 1);
              continue;
            }

            const progress = m.age / m.life;
            const fade =
              progress < 0.16
                ? progress / 0.16
                : progress > 0.65
                  ? (1 - progress) / 0.35
                  : 1;
            const curAlpha = m.alpha * Math.max(0, fade);

            const speed = Math.hypot(m.vx, m.vy) || 1;
            const tailX = m.x - (m.vx / speed) * m.length;
            const tailY = m.y - (m.vy / speed) * m.length;

            // Thin fading gradient streak
            const streak = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
            streak.addColorStop(0, `rgba(255, 255, 255, ${curAlpha.toFixed(3)})`);
            streak.addColorStop(0.28, `rgba(${m.tailRgb}, ${(curAlpha * 0.52).toFixed(3)})`);
            streak.addColorStop(1, `rgba(${m.tailRgb}, 0)`);
            ctx.strokeStyle = streak;
            ctx.lineWidth = width < 640 ? 0.9 : 1.15;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();

            // Subtle micro-glow around the bright leading head
            const glowR = m.headRadius * 3.2;
            const headGlow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, glowR);
            headGlow.addColorStop(0, `rgba(255, 255, 255, ${(curAlpha * 0.52).toFixed(3)})`);
            headGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = headGlow;
            ctx.beginPath();
            ctx.arc(m.x, m.y, glowR, 0, Math.PI * 2);
            ctx.fill();

            // Crisp bright white leading point
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, curAlpha * 1.15).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.headRadius, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }
    };

    const resize = () => {
      const prevW = width || window.innerWidth;
      const prevH = height || window.innerHeight;
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const desired = getStarCount(width);
      if (stars.length === 0) {
        stars = Array.from({ length: desired }, () => createStar(width, height));
      } else {
        const sx = width / prevW;
        const sy = height / prevH;
        for (let i = 0; i < stars.length; i++) {
          stars[i].x *= sx;
          stars[i].y *= sy;
        }
        while (stars.length < desired) {
          stars.push(createStar(width, height));
        }
        if (stars.length > desired) {
          stars.length = desired;
        }
      }

      if (reducedMotion) renderStars(0);
    };

    const tick = (now: number) => {
      rafId = null;
      if (document.hidden || reducedMotion) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      renderStars(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (reducedMotion) {
        renderStars(0);
        return;
      }
      if (rafId === null && !document.hidden) {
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

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const handleScroll = () => {
      if (reducedMotion) renderStars(0);
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      stop();
      if (reducedMotion) renderStars(0);
      else start();
    };

    resize();
    start();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibility);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 45,
        display: 'block',
      }}
    />
  );
};

export default StarfieldOverlay;
