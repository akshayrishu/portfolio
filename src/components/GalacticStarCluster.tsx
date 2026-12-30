import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface GalacticStarClusterProps {
  /** Optional element ref whose bounds stay clean and star-free */
  excludeRef?: React.RefObject<HTMLElement | null>;
  /** Extra padding around the exclusion zone in CSS pixels */
  excludePadding?: number;
  /** Corner radius for the rounded exclusion zone in CSS pixels */
  excludeRadius?: number;
  /** Soft edge feather width outside the exclusion zone in CSS pixels */
  excludeFeather?: number;
  className?: string;
}

interface ClusterStar {
  /** 3D position on/inside an ellipsoid cluster (normalized -1..1) */
  bx: number;
  by: number;
  bz: number;
  /** Distance from center (0..1) */
  radial: number;
  /** Radius in CSS pixels (mostly 0.5–1.0px -> 1–2px diameter, few up to 1.5px -> 3px) */
  r: number;
  /** RGB triplet string */
  rgb: string;
  /** Base opacity */
  baseAlpha: number;
  /** Twinkle amplitude */
  twinkleAmp: number;
  /** Twinkle speed (rad/sec) */
  twinkleSpeed: number;
  /** Twinkle phase */
  twinklePhase: number;
  /** Tiny soft glow on only a handful of brighter inner stars */
  hasGlow: boolean;
}

/** Seeded PRNG for natural, stable cluster structure */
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

function getClusterCount(width: number): number {
  if (width < 640) return 420;      // Mobile
  if (width < 1024) return 720;     // Tablet
  if (width >= 2200) return 1350;   // Large / 4K
  return 1050;                      // Laptop / desktop
}

/** Signed distance to a rounded rectangle (<= 0 inside, > 0 outside) */
function sdRoundedBox(
  px: number,
  py: number,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
  radius: number
): number {
  const r = Math.min(radius, halfW, halfH);
  const qx = Math.abs(px - cx) - (halfW - r);
  const qy = Math.abs(py - cy) - (halfH - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function buildCluster(count: number): ClusterStar[] {
  const rand = mulberry32(8473);
  const stars: ClusterStar[] = new Array(count);

  for (let i = 0; i < count; i++) {
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));

    const radial = 0.22 + Math.pow(rand(), 1.65) * 0.96;
    const bx = sinPhi * Math.cos(theta) * radial * 1.18;
    const by = u * radial * 0.92;
    const bz = sinPhi * Math.sin(theta) * radial;

    const sizeRoll = rand();
    let r: number;
    if (sizeRoll < 0.80) r = 0.5 + rand() * 0.45;
    else if (sizeRoll < 0.96) r = 0.95 + rand() * 0.35;
    else r = 1.3 + rand() * 0.28;

    const nearCore = radial < 0.62;
    const colorRoll = rand();
    let rgb: string;
    if (nearCore && colorRoll < 0.14) {
      rgb = colorRoll < 0.08 ? '233, 149, 67' : '200, 121, 66';
    } else if (colorRoll < 0.58) {
      rgb = '255, 255, 255';
    } else if (colorRoll < 0.84) {
      rgb = '200, 200, 200';
    } else {
      rgb = '119, 119, 119';
    }

    const edgeFade = Math.max(0.08, 1 - Math.pow(Math.min(1, radial / 1.18), 1.7));
    const baseAlpha = (0.18 + rand() * 0.62) * (0.35 + edgeFade * 0.65);

    stars[i] = {
      bx,
      by,
      bz,
      radial,
      r,
      rgb,
      baseAlpha,
      twinkleAmp: baseAlpha * (0.28 + rand() * 0.42),
      twinkleSpeed: 0.45 + rand() * 1.45,
      twinklePhase: rand() * Math.PI * 2,
      hasGlow: nearCore && r > 1.25 && rand() < 0.35,
    };
  }

  return stars;
}

/**
 * 3D Galactic Star Cluster (pure Canvas 2D, zero dependencies).
 * Replaces the regular dot matrix in About Me with a natural spherical star cluster
 * featuring slow 3D rotation, gentle twinkling, subtle mouse parallax, and a clean
 * rounded-rectangle exclusion zone keeping the heading & paragraph crisp and readable.
 */
export const GalacticStarCluster: React.FC<GalacticStarClusterProps> = ({
  excludeRef,
  excludePadding = 34,
  excludeRadius = 48,
  excludeFeather = 38,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars: ClusterStar[] = [];
    let excl: { cx: number; cy: number; hw: number; hh: number; r: number } | null = null;
    let rafId: number | null = null;
    let isVisible = true;
    let lastTime = performance.now();
    let elapsed = 0;
    let rotY = 0;
    let rotX = 0.16;

    const parallax = { tx: 0, ty: 0, x: 0, y: 0 };

    const measureExclude = (parentRect: DOMRect) => {
      const targetEl = excludeRef?.current;
      if (!targetEl) {
        excl = null;
        return;
      }
      const tr = targetEl.getBoundingClientRect();
      const pad = width < 640 ? Math.min(excludePadding, 18) : excludePadding;
      excl = {
        cx: tr.left - parentRect.left + tr.width / 2,
        cy: tr.top - parentRect.top + tr.height / 2,
        hw: tr.width / 2 + pad,
        hh: tr.height / 2 + pad,
        r: width < 640 ? Math.min(excludeRadius, 28) : excludeRadius,
      };
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const desired = getClusterCount(width);
      if (stars.length !== desired) {
        stars = buildCluster(desired);
      }
      measureExclude(rect);
    };

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      if (!shouldReduceMotion) {
        rotY += 0.032 * dt;
        rotX = 0.16 + Math.sin(elapsed * 0.14) * 0.06;
        parallax.x += (parallax.tx - parallax.x) * Math.min(1, dt * 3.5);
        parallax.y += (parallax.ty - parallax.y) * Math.min(1, dt * 3.5);
      }

      const cx = width * 0.5 + parallax.x;
      const cy = height * 0.5 + parallax.y;
      const radiusX = Math.max(260, width * 0.48);
      const radiusY = Math.max(210, height * 0.62);
      const fov = 2.6;

      const glowR = Math.min(width, height) * 0.68;
      const centerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
      centerGlow.addColorStop(0, 'rgba(233, 149, 67, 0.045)');
      centerGlow.addColorStop(0.42, 'rgba(255, 255, 255, 0.025)');
      centerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, width, height);

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];

        const x1 = s.bx * cosY + s.bz * sinY;
        const z1 = -s.bx * sinY + s.bz * cosY;
        const y2 = s.by * cosX - z1 * sinX;
        const z2 = s.by * sinX + z1 * cosX;

        const persp = fov / (fov + z2 + 1.1);
        const px = cx + x1 * radiusX * persp;
        const py = cy + y2 * radiusY * persp;

        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        let zoneMask = 1;
        if (excl) {
          const dist = sdRoundedBox(px, py, excl.cx, excl.cy, excl.hw, excl.hh, excl.r);
          if (dist <= 0) continue;
          if (dist < excludeFeather) {
            const u = dist / excludeFeather;
            zoneMask = u * u * (3 - 2 * u);
          }
        }

        const depthFactor = Math.max(0.28, Math.min(1.1, persp * 1.12));
        let alpha = s.baseAlpha * depthFactor;
        if (!shouldReduceMotion) {
          alpha += Math.sin(elapsed * s.twinkleSpeed + s.twinklePhase) * s.twinkleAmp * depthFactor;
        }
        alpha = Math.max(0.03, Math.min(0.92, alpha)) * zoneMask;

        const dotR = Math.max(0.45, Math.min(1.85, s.r * persp * 1.05));

        if (s.hasGlow && alpha > 0.25) {
          const gr = dotR * 3.1;
          const grad = ctx.createRadialGradient(px, py, 0, px, py, gr);
          grad.addColorStop(0, `rgba(${s.rgb}, ${(alpha * 0.42).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${s.rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, gr, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(px, py, dotR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.rgb}, ${alpha.toFixed(3)})`;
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

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || shouldReduceMotion) return;
      const rect = parent.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      parallax.tx = Math.max(-1, Math.min(1, nx)) * -14;
      parallax.ty = Math.max(-1, Math.min(1, ny)) * -10;
    };

    const handlePointerLeave = () => {
      parallax.tx = 0;
      parallax.ty = 0;
    };

    resize();
    drawFrame(0);

    const ro = new ResizeObserver(() => {
      resize();
      if (shouldReduceMotion) drawFrame(0);
    });
    ro.observe(parent);
    if (excludeRef?.current) ro.observe(excludeRef.current);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) start();
        else stop();
      },
      { threshold: 0.01 }
    );
    io.observe(parent);

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibility);

    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [excludeRef, excludePadding, excludeRadius, excludeFeather, shouldReduceMotion]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, #000000 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 82%, #000000 100%)',
        }}
      />
    </div>
  );
};

export default GalacticStarCluster;

