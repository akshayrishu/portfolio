import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface InteractiveDotGridProps {
  /** Base spacing between dots in CSS pixels (desktop default: 26) */
  spacing?: number;
  /** Radius in pixels around the cursor that illuminates dots */
  glowRadius?: number;
  /** Primary accent RGB matching the website theme (#E99543) */
  accentRgb?: [number, number, number];
  /** Neutral base dot RGB matching #D7E2EA */
  baseRgb?: [number, number, number];
  /** Optional element ref whose bounds form a clean dot-free exclusion zone */
  excludeRef?: React.RefObject<HTMLElement | null>;
  /** Extra padding around the exclusion zone in CSS pixels */
  excludePadding?: number;
  /** Corner radius for the rounded exclusion zone in CSS pixels */
  excludeRadius?: number;
  /** Soft edge feather width outside the exclusion zone in CSS pixels */
  excludeFeather?: number;
  className?: string;
}

const DEFAULT_ACCENT_RGB: [number, number, number] = [233, 149, 67];
const DEFAULT_BASE_RGB: [number, number, number] = [215, 226, 234];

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

export const InteractiveDotGrid: React.FC<InteractiveDotGridProps> = ({
  spacing = 26,
  glowRadius = 175,
  accentRgb = DEFAULT_ACCENT_RGB,
  baseRgb = DEFAULT_BASE_RGB,
  excludeRef,
  excludePadding = 32,
  excludeRadius = 48,
  excludeFeather = 36,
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
    let dpr = 1;
    let gap = spacing;
    let cols = 0;
    let rows = 0;
    let offsetX = 0;
    let offsetY = 0;

    // Smoothly interpolated pointer state (in parent-local CSS pixels)
    const target = { x: -9999, y: -9999, active: 0 };
    const current = { x: -9999, y: -9999, active: 0 };
    let hasMovedOnce = false;
    let isVisible = true;
    let rafId: number | null = null;
    let idleTimer: number | null = null;

    const [ar, ag, ab] = accentRgb;
    const [br, bg, bb] = baseRgb;

    // Measured exclusion box in parent-local coordinates (heading + paragraph area)
    let excl: { cx: number; cy: number; hw: number; hh: number; r: number } | null = null;

    const measureExclude = (parentRect: DOMRect) => {
      const targetEl = excludeRef?.current;
      if (!targetEl) {
        excl = null;
        return;
      }
      const tr = targetEl.getBoundingClientRect();
      const pad = width < 640 ? Math.min(excludePadding, 20) : excludePadding;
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
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Slightly tighter dot spacing on compact screens so the grid feels evenly balanced
      gap = width < 480 ? 22 : width < 768 ? 24 : spacing;
      cols = Math.ceil(width / gap) + 1;
      rows = Math.ceil(height / gap) + 1;
      offsetX = (width - (cols - 1) * gap) / 2;
      offsetY = (height - (rows - 1) * gap) / 2;

      measureExclude(rect);
    };

    const drawFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height);

      const t = timeMs * 0.001;
      const effRadius = width < 640 ? Math.min(glowRadius, 125) : glowRadius;
      const radiusSq = effRadius * effRadius;

      // Smooth cursor interpolation & natural glow fade
      if (!hasMovedOnce && target.active > 0) {
        current.x = target.x;
        current.y = target.y;
        hasMovedOnce = true;
      } else {
        current.x += (target.x - current.x) * 0.16;
        current.y += (target.y - current.y) * 0.16;
      }
      current.active += (target.active - current.active) * 0.085;

      // Render evenly spaced circular dots strictly outside the content exclusion zone
      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * gap;
        const dy = y - current.y;
        const dySq = dy * dy;

        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * gap;

          // Exclude all dots inside the rounded content container bounds (with smooth outer feather)
          let zoneMask = 1;
          if (excl) {
            const dist = sdRoundedBox(x, y, excl.cx, excl.cy, excl.hw, excl.hh, excl.r);
            if (dist <= 0) continue;
            if (dist < excludeFeather) {
              const u = dist / excludeFeather;
              zoneMask = u * u * (3 - 2 * u);
            }
          }

          // Subtle organic wave pulse (disabled if prefers-reduced-motion)
          const pulse = shouldReduceMotion
            ? 0.5
            : 0.5 + 0.5 * Math.sin(t * 1.15 + c * 0.38 + r * 0.46);

          let proximity = 0;
          if (current.active > 0.01 && dySq < radiusSq) {
            const dx = x - current.x;
            const dSq = dx * dx + dySq;
            if (dSq < radiusSq) {
              const norm = 1 - Math.sqrt(dSq) / effRadius;
              // Smooth cubic falloff
              proximity = norm * norm * (3 - 2 * norm) * current.active;
            }
          }

          // Interpolate color from subtle neutral cool-grey to warm portfolio orange (#E99543)
          const cr = Math.round(br + (ar - br) * proximity);
          const cg = Math.round(bg + (ag - bg) * proximity);
          const cb = Math.round(bb + (ab - bb) * proximity);

          const baseAlpha = 0.095 + pulse * 0.075;
          const alpha = Math.min(0.95, baseAlpha + proximity * 0.82) * zoneMask;
          const dotRadius = 1.15 + pulse * 0.25 + proximity * 1.75;

          // Soft halo for the closest illuminated dots
          if (proximity > 0.22) {
            ctx.beginPath();
            ctx.arc(x, y, dotRadius * 2.1, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${(proximity * 0.16 * zoneMask).toFixed(3)})`;
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    const loop = (now: number) => {
      rafId = null;
      if (!isVisible) return;
      drawFrame(now);
      if (!shouldReduceMotion || current.active > 0.01 || Math.abs(target.active - current.active) > 0.01) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const startLoop = () => {
      if (isVisible && rafId === null) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const scheduleFadeOut = () => {
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        target.active = 0;
        startLoop();
      }, 2200);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = parent.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      const inside = lx >= -40 && lx <= rect.width + 40 && ly >= -40 && ly <= rect.height + 40;
      if (inside) {
        target.x = lx;
        target.y = ly;
        target.active = 1;
        startLoop();
        scheduleFadeOut();
      } else {
        target.active = 0;
        if (idleTimer !== null) window.clearTimeout(idleTimer);
      }
    };

    const handlePointerLeave = () => {
      target.active = 0;
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      startLoop();
    };

    resize();
    drawFrame(performance.now());

    const ro = new ResizeObserver(() => {
      resize();
      if (shouldReduceMotion) drawFrame(performance.now());
    });
    ro.observe(parent);
    if (excludeRef?.current) ro.observe(excludeRef.current);

    // Pause animation completely when About section is off-screen
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) startLoop();
        else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(parent);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('blur', handlePointerLeave);

    if (!shouldReduceMotion) startLoop();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
    };
  }, [spacing, glowRadius, accentRgb, baseRgb, excludeRef, excludePadding, excludeRadius, excludeFeather, shouldReduceMotion]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      {/* Soft top/bottom/side vignette fading dots seamlessly into pure black #000000 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, #000000 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 80%, #000000 100%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, #000000 0%, rgba(0,0,0,0) 12%, rgba(0,0,0,0) 88%, #000000 100%)',
        }}
      />
    </div>
  );
};

export default InteractiveDotGrid;
