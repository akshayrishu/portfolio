import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  useAnimationFrame,
  useReducedMotion,
  useScroll,
  useSpring,
  useVelocity,
} from 'framer-motion';

export const DEFAULT_OVAL_PATH =
  'M 95 360 C 95 105 330 60 560 60 C 790 60 1025 105 1025 360 C 1025 615 790 660 560 660 C 330 660 95 615 95 360 Z';

export interface InteractiveOvalMarqueeProps {
  children: React.ReactNode;
  path?: string;
  viewBox?: string;
  /** Base speed in percent of total path length per second */
  speed?: number;
  direction?: 'normal' | 'reverse';
  /** Number of times the child collection is repeated around the path */
  repeat?: number;
  /** Pointer drag sensitivity (path-percent per pixel dragged) */
  dragSensitivity?: number;
  /** Exponential inertia decay rate (higher = stops faster) */
  inertiaDecay?: number;
  /** Speed multiplier when a card is hovered (e.g. 0.16 = 16% speed) */
  hoverSlowdown?: number;
  /** Temporarily accelerate and reverse based on page scroll velocity */
  enableScrollVelocity?: boolean;
  /** Min and max rolling z-index assigned by path progress */
  zIndexRange?: [number, number];
  /** Scale multiplier applied to the fitted SVG path */
  pathScale?: number;
  /** Whether to render the SVG guide path visibly */
  showPath?: boolean;
  /** Stroke color when showPath is true */
  pathStrokeColor?: string;
  /** Non-interactive centered content inside the oval */
  centerContent?: React.ReactNode;
  /** Extra CSS classes on the outer full-viewport container */
  className?: string;
  /** Accessible label for the marquee region */
  ariaLabel?: string;
}

interface SamplePoint {
  x: number;
  y: number;
  tx: number;
  ty: number;
}

const SAMPLE_COUNT = 360;

function parseViewBox(viewBox: string): {
  minX: number;
  minY: number;
  width: number;
  height: number;
} {
  const parts = viewBox
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
    return {
      minX: parts[0],
      minY: parts[1],
      width: parts[2] || 1120,
      height: parts[3] || 720,
    };
  }
  return { minX: 0, minY: 0, width: 1120, height: 720 };
}

function wrapProgress(value: number): number {
  const mod = value % 100;
  return mod < 0 ? mod + 100 : mod;
}

export const InteractiveOvalMarquee: React.FC<InteractiveOvalMarqueeProps> = ({
  children,
  path = DEFAULT_OVAL_PATH,
  viewBox = '0 0 1120 720',
  speed = 2.6,
  direction = 'normal',
  repeat = 2,
  dragSensitivity = 0.065,
  inertiaDecay = 3.2,
  hoverSlowdown = 0.16,
  enableScrollVelocity = true,
  zIndexRange = [10, 40],
  pathScale = 0.94,
  showPath = false,
  pathStrokeColor = 'rgba(255, 255, 255, 0.14)',
  centerContent,
  className = '',
  ariaLabel = 'Interactive marquee',
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const samplesRef = useRef<SamplePoint[]>([]);
  const layoutRef = useRef({
    width: 1120,
    height: 720,
    scaleX: 1,
    scaleY: 1,
    offsetX: 0,
    offsetY: 0,
    vbMinX: 0,
    vbMinY: 0,
  });

  // Animation state kept in refs to avoid React re-renders per frame
  const progressRef = useRef(0);
  const directionSignRef = useRef(direction === 'reverse' ? -1 : 1);
  const dragVelocityRef = useRef(0); // path-percent / sec from drag inertia
  const isDraggingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const hoverFactorRef = useRef(1);
  const dragPointerIdRef = useRef<number | null>(null);
  const lastPointerRef = useRef({ x: 0, y: 0, time: 0 });
  const dragDistanceRef = useRef(0);
  const suppressClickRef = useRef(false);

  const [isDraggingUI, setIsDraggingUI] = useState(false);

  // Sync direction prop if it changes
  useEffect(() => {
    directionSignRef.current = direction === 'reverse' ? -1 : 1;
  }, [direction]);

  // Flatten repeated children once per render
  const repeatedItems = useMemo(() => {
    const base = React.Children.toArray(children);
    if (base.length === 0) return [];
    const safeRepeat = Math.max(1, Math.floor(repeat));
    const result: { key: string; node: React.ReactNode }[] = [];
    for (let r = 0; r < safeRepeat; r++) {
      for (let i = 0; i < base.length; i++) {
        result.push({
          key: `oval-item-${r}-${i}`,
          node: base[i],
        });
      }
    }
    return result;
  }, [children, repeat]);

  const parsedViewBox = useMemo(() => parseViewBox(viewBox), [viewBox]);

  // Sample closed SVG path geometry once
  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const totalLen = pathEl.getTotalLength();
    if (!totalLen) return;

    const samples: SamplePoint[] = new Array(SAMPLE_COUNT);
    const eps = Math.max(1, totalLen / 720);

    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const dist = (i / SAMPLE_COUNT) * totalLen;
      const pt = pathEl.getPointAtLength(dist);
      const prev = pathEl.getPointAtLength((dist - eps + totalLen) % totalLen);
      const next = pathEl.getPointAtLength((dist + eps) % totalLen);
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const mag = Math.hypot(dx, dy) || 1;
      samples[i] = {
        x: pt.x,
        y: pt.y,
        tx: dx / mag,
        ty: dy / mag,
      };
    }

    samplesRef.current = samples;
  }, [path]);

  // Measure container & fit the oval cleanly on BOTH landscape desktops AND portrait phones/tablets
  const updateLayoutMetrics = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cw = Math.max(1, rect.width);
    const ch = Math.max(1, rect.height);

    const isPortrait = ch > cw * 1.05;
    const isNarrow = cw < 420;
    const isMobile = cw < 640;

    // Reserve breathing room for half a card width/height along every edge
    const padX = isNarrow ? 54 : isMobile ? 64 : 88;
    const padY = isNarrow ? 58 : isMobile ? 66 : 68;
    const usableW = Math.max(1, cw - padX * 2);
    const usableH = Math.max(1, ch - padY * 2);

    const rawScaleX = usableW / parsedViewBox.width;
    const rawScaleY = usableH / parsedViewBox.height;

    let scaleX: number;
    let scaleY: number;

    if (isPortrait) {
      // On portrait phones/tablets, stretch vertically (capped) so the oval wraps around center text
      // instead of collapsing into a flat strip behind "LET'S TALK."
      scaleX = rawScaleX * (isMobile ? 1.12 : 1.02);
      scaleY = Math.min(rawScaleY * 0.96, scaleX * 2.35);
    } else {
      // Landscape laptop / desktop / 4K: preserve exact original aspect ratio
      const fitScale = Math.min(rawScaleX, rawScaleY) * pathScale;
      scaleX = fitScale;
      scaleY = fitScale;
    }

    const offsetX = (cw - parsedViewBox.width * scaleX) / 2;
    const offsetY = (ch - parsedViewBox.height * scaleY) / 2;

    layoutRef.current = {
      width: cw,
      height: ch,
      scaleX,
      scaleY,
      offsetX,
      offsetY,
      vbMinX: parsedViewBox.minX,
      vbMinY: parsedViewBox.minY,
    };
  }, [parsedViewBox, pathScale]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    updateLayoutMetrics();
    const ro = new ResizeObserver(updateLayoutMetrics);
    ro.observe(el);
    window.addEventListener('resize', updateLayoutMetrics, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateLayoutMetrics);
    };
  }, [updateLayoutMetrics]);

  // Scroll-velocity reactive speed & direction (smoothed with spring)
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothScrollVelocity = useSpring(scrollVelocity, {
    stiffness: 180,
    damping: 32,
    mass: 0.6,
  });

  // Helper to place every card onto its sampled oval position
  const positionCards = useCallback(
    (baseProgress: number) => {
      const samples = samplesRef.current;
      const count = repeatedItems.length;
      if (samples.length === 0 || count === 0) return;

      const { scaleX, scaleY, offsetX, offsetY, vbMinX, vbMinY } = layoutRef.current;
      const [zMin, zMax] = zIndexRange;
      const zSpan = Math.max(1, zMax - zMin);

      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        const pct = wrapProgress(baseProgress + (i / count) * 100);
        const fIdx = (pct / 100) * SAMPLE_COUNT;
        const idx0 = Math.floor(fIdx) % SAMPLE_COUNT;
        const idx1 = (idx0 + 1) % SAMPLE_COUNT;
        const t = fIdx - Math.floor(fIdx);

        const p0 = samples[idx0];
        const p1 = samples[idx1];
        const sx = p0.x + (p1.x - p0.x) * t;
        const sy = p0.y + (p1.y - p0.y) * t;

        const x = (sx - vbMinX) * scaleX + offsetX;
        const y = (sy - vbMinY) * scaleY + offsetY;

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%)`;
        el.style.zIndex = String(Math.round(zMin + (pct / 100) * zSpan));
      }
    },
    [repeatedItems.length, zIndexRange]
  );

  // Initial synchronous layout placement once mounted
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      updateLayoutMetrics();
      positionCards(progressRef.current);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [positionCards, updateLayoutMetrics]);

  // Main animation loop (60fps, zero React state updates)
  useAnimationFrame((_, deltaMs) => {
    const dt = Math.min(deltaMs / 1000, 0.05); // clamp dt for tab switches

    // Smoothly approach hover slowdown factor
    const targetHover = isHoveredRef.current ? hoverSlowdown : 1;
    hoverFactorRef.current += (targetHover - hoverFactorRef.current) * Math.min(1, dt * 8);

    // Scroll velocity boost (capped to prevent instability on fast flicks)
    let scrollBoost = 0;
    if (enableScrollVelocity && !shouldReduceMotion) {
      const rawScrollV = smoothScrollVelocity.get();
      const clamped = Math.max(-2200, Math.min(2200, rawScrollV));
      // Ignore tiny micro-jitter
      if (Math.abs(clamped) > 12) {
        scrollBoost = (clamped / 2200) * speed * 3.8;
      }
    }

    if (!isDraggingRef.current) {
      // Decay inertia smoothly after release
      if (Math.abs(dragVelocityRef.current) > 0.01) {
        dragVelocityRef.current *= Math.exp(-inertiaDecay * dt);
      } else {
        dragVelocityRef.current = 0;
      }

      const autoVelocity = shouldReduceMotion
        ? 0
        : directionSignRef.current * speed * hoverFactorRef.current;

      progressRef.current = wrapProgress(
        progressRef.current + (autoVelocity + dragVelocityRef.current + scrollBoost) * dt
      );
    }

    positionCards(progressRef.current);
  });

  // Pointer drag handlers (mouse + touch)
  // NOTE: Do NOT call setPointerCapture on pointerdown — capturing on the container
  // steals pointerup from inner <a> links and prevents native clicks from firing!
  const pendingDragRef = useRef(false);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pendingDragRef.current = true;
    isDraggingRef.current = false;
    dragPointerIdRef.current = e.pointerId;
    dragVelocityRef.current = 0;
    dragDistanceRef.current = 0;
    suppressClickRef.current = false;
    lastPointerRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (
        (!pendingDragRef.current && !isDraggingRef.current) ||
        dragPointerIdRef.current !== e.pointerId
      ) {
        return;
      }

      const now = performance.now();
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      const elapsed = Math.max(0.004, (now - lastPointerRef.current.time) / 1000);

      dragDistanceRef.current += Math.hypot(dx, dy);

      // Only engage dragging + pointer capture once the user actually drags (> 6px)
      if (!isDraggingRef.current) {
        if (dragDistanceRef.current <= 6) return;
        isDraggingRef.current = true;
        pendingDragRef.current = false;
        suppressClickRef.current = true;
        setIsDraggingUI(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if capture is unsupported
        }
      }

      // Combine horizontal & vertical drag naturally
      const combinedDelta = Math.abs(dx) >= Math.abs(dy) ? dx : dy * 0.85;
      const pathDelta = combinedDelta * dragSensitivity;

      if (Math.abs(pathDelta) > 0.001) {
        progressRef.current = wrapProgress(progressRef.current + pathDelta);
        directionSignRef.current = pathDelta >= 0 ? 1 : -1;
        const instantVel = Math.max(-90, Math.min(90, pathDelta / elapsed));
        dragVelocityRef.current = instantVel;
      }

      lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
    },
    [dragSensitivity]
  );

  const endDrag = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerIdRef.current !== e.pointerId) return;
    const wasDragging = isDraggingRef.current;
    pendingDragRef.current = false;
    isDraggingRef.current = false;
    dragPointerIdRef.current = null;
    if (wasDragging) {
      setIsDraggingUI(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      // Reset suppressClickRef on the next tick in case no click event fires
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
  }, []);

  // Prevent accidental link activation when the user was dragging
  const handleClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  }, []);

  const handleCardEnter = useCallback(() => {
    isHoveredRef.current = true;
  }, []);

  const handleCardLeave = useCallback(() => {
    isHoveredRef.current = false;
  }, []);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={handleClickCapture}
      style={{
        position: 'relative',
        width: '100%',
        height: '100dvh',
        overflow: 'hidden',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        touchAction: isDraggingUI ? 'none' : 'pan-y',
        cursor: isDraggingUI ? 'grabbing' : 'grab',
      }}
      className={className}
    >
      {/* Hidden (or optionally visible) SVG path guide used for geometry sampling */}
      <svg
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          opacity: showPath ? 1 : 0,
        }}
      >
        <path
          ref={pathRef}
          d={path}
          fill="none"
          stroke={pathStrokeColor}
          strokeWidth={showPath ? 1.5 : 0}
        />
      </svg>

      {/* Centered non-interactive hero content */}
      {centerContent && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        >
          {centerContent}
        </div>
      )}

      {/* Traveling cards */}
      {repeatedItems.map((entry, idx) => (
        <div
          key={entry.key}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          onPointerEnter={handleCardEnter}
          onPointerLeave={handleCardLeave}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            willChange: 'transform',
            transform: 'translate3d(-9999px, -9999px, 0) translate(-50%, -50%)',
          }}
        >
          {entry.node}
        </div>
      ))}
    </div>
  );
};

export default InteractiveOvalMarquee;
