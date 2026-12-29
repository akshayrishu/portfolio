import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  Bot,
  BrainCircuit,
  Code2,
  FileSearch,
  Network,
  type LucideIcon,
} from 'lucide-react';

interface SphereSkill {
  id: number;
  name: string;
  category: string;
  categoryIndex: number;
  accent: string;
  logoUrl?: string;
  icon?: LucideIcon;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface LatticeNode {
  base: Vec3;
  accent: string;
  categoryIndex: number;
  size: number;
  phase: number;
  isSkillSlot: boolean;
  skillIndex: number;
}

// Strictly verified technologies already present in the portfolio's Skill Stack
const VERIFIED_SKILLS: SphereSkill[] = [
  // 01 Programming Languages
  { id: 0, name: 'Java', category: 'Programming Languages', categoryIndex: 0, accent: '#E99543', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg' },
  { id: 1, name: 'C++', category: 'Programming Languages', categoryIndex: 0, accent: '#E99543', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg' },
  { id: 2, name: 'Python', category: 'Programming Languages', categoryIndex: 0, accent: '#E99543', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
  // 02 Web Development
  { id: 3, name: 'React.js', category: 'Web Development', categoryIndex: 1, accent: '#B600A8', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
  { id: 4, name: 'Node.js', category: 'Web Development', categoryIndex: 1, accent: '#B600A8', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
  { id: 5, name: 'Express.js', category: 'Web Development', categoryIndex: 1, accent: '#B600A8', logoUrl: 'https://cdn.simpleicons.org/express/FFFFFF' },
  { id: 6, name: 'FastAPI', category: 'Web Development', categoryIndex: 1, accent: '#B600A8', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg' },
  // 03 Databases
  { id: 7, name: 'MySQL', category: 'Databases', categoryIndex: 2, accent: '#7621B0', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg' },
  { id: 8, name: 'PostgreSQL', category: 'Databases', categoryIndex: 2, accent: '#7621B0', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
  { id: 9, name: 'MongoDB', category: 'Databases', categoryIndex: 2, accent: '#7621B0', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg' },
  // 04 Data Analytics
  { id: 10, name: 'NumPy', category: 'Data Analytics', categoryIndex: 3, accent: '#D977B5', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/numpy/numpy-original.svg' },
  { id: 11, name: 'Matplotlib', category: 'Data Analytics', categoryIndex: 3, accent: '#D977B5', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/matplotlib/matplotlib-original.svg' },
  { id: 12, name: 'Seaborn', category: 'Data Analytics', categoryIndex: 3, accent: '#D977B5', logoUrl: 'https://seaborn.pydata.org/_static/logo-mark-lightbg.svg' },
  // 05 Applied AI
  { id: 13, name: 'Machine Learning', category: 'Applied AI', categoryIndex: 4, accent: '#E99543', icon: BrainCircuit },
  { id: 14, name: 'Deep Learning', category: 'Applied AI', categoryIndex: 4, accent: '#E99543', icon: Network },
  { id: 15, name: 'Agentic AI', category: 'Applied AI', categoryIndex: 4, accent: '#E99543', icon: Bot },
  { id: 16, name: 'RAG', category: 'Applied AI', categoryIndex: 4, accent: '#E99543', icon: FileSearch },
  // 06 AI Tools
  { id: 17, name: 'Google Antigravity', category: 'AI Tools', categoryIndex: 5, accent: '#9D4EDD', logoUrl: 'https://cdn.simpleicons.org/googlegemini/8E75B2' },
  { id: 18, name: 'Windsurf', category: 'AI Tools', categoryIndex: 5, accent: '#9D4EDD', logoUrl: 'https://cdn.simpleicons.org/windsurf/09B6A2' },
  { id: 19, name: 'Claude', category: 'AI Tools', categoryIndex: 5, accent: '#9D4EDD', logoUrl: 'https://cdn.simpleicons.org/claude/D97757' },
];

const TOTAL_SPHERE_ELEMENTS = 190;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const AUTO_ROT_Y = 0.0024;
const AUTO_ROT_X = 0.00055;
const INERTIA_DAMPING = 0.945;

function distSq(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return dx * dx + dy * dy + dz * dz;
}

function rotatePoint(p: Vec3, rotX: number, rotY: number): Vec3 {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Generates exactly 190 evenly distributed Fibonacci sphere elements:
 * - 20 maximally spaced primary slots (|y| < 0.84) for the unique verified skills
 * - 170 visual constellation lattice elements colored by their nearest skill's category
 */
function buildSphereGeometry(): {
  nodes: LatticeNode[];
  skillPositions: Vec3[];
  edges: Array<[number, number]>;
} {
  const points: Vec3[] = [];
  for (let i = 0; i < TOTAL_SPHERE_ELEMENTS; i++) {
    const y = 1 - (i / (TOTAL_SPHERE_ELEMENTS - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;
    points.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
  }

  // Greedy farthest-point sampling inside temperate band so labels never overlap
  const chosenIndices: number[] = [];
  const candidates = points
    .map((p, idx) => ({ p, idx }))
    .filter(({ p }) => Math.abs(p.y) < 0.84);

  const firstIdx = candidates.reduce(
    (best, cur) => (Math.abs(cur.p.y) < Math.abs(points[best].y) ? cur.idx : best),
    candidates[0].idx
  );
  chosenIndices.push(firstIdx);

  while (chosenIndices.length < VERIFIED_SKILLS.length) {
    let bestIdx = -1;
    let bestMinDist = -1;
    for (const { p, idx } of candidates) {
      if (chosenIndices.includes(idx)) continue;
      let minD = Infinity;
      for (const ci of chosenIndices) {
        const d = distSq(p, points[ci]);
        if (d < minD) minD = d;
      }
      if (minD > bestMinDist) {
        bestMinDist = minD;
        bestIdx = idx;
      }
    }
    if (bestIdx === -1) break;
    chosenIndices.push(bestIdx);
  }

  const slotToSkill = new Map<number, number>();
  chosenIndices.forEach((pointIdx, skillIdx) => {
    slotToSkill.set(pointIdx, skillIdx);
  });

  const skillPositions = chosenIndices.map((idx) => points[idx]);

  const nodes: LatticeNode[] = points.map((p, idx) => {
    const directSkill = slotToSkill.get(idx);
    if (directSkill !== undefined) {
      const skill = VERIFIED_SKILLS[directSkill];
      return {
        base: p,
        accent: skill.accent,
        categoryIndex: skill.categoryIndex,
        size: 3.4,
        phase: idx * 0.41,
        isSkillSlot: true,
        skillIndex: directSkill,
      };
    }

    // Assign visual lattice dot to its closest verified skill for cohesive category coloring
    let nearestSkill = 0;
    let minD = Infinity;
    for (let s = 0; s < skillPositions.length; s++) {
      const d = distSq(p, skillPositions[s]);
      if (d < minD) {
        minD = d;
        nearestSkill = s;
      }
    }
    const skill = VERIFIED_SKILLS[nearestSkill];
    return {
      base: p,
      accent: idx % 3 === 0 ? skill.accent : '#A9B6C4',
      categoryIndex: skill.categoryIndex,
      size: 1.35 + (idx % 3) * 0.42,
      phase: idx * 0.37,
      isSkillSlot: false,
      skillIndex: -1,
    };
  });

  // Connect sparse nearest-neighbor arcs to create refined 3D depth without clutter
  const edgeSet = new Set<string>();
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < points.length; i++) {
    const maxLinks = slotToSkill.has(i) ? 3 : 1;
    const neighbors: Array<{ j: number; d: number }> = [];
    for (let j = 0; j < points.length; j++) {
      if (i === j) continue;
      const d = distSq(points[i], points[j]);
      if (d < 0.24) {
        neighbors.push({ j, d });
      }
    }
    neighbors.sort((a, b) => a.d - b.d);
    for (let k = 0; k < Math.min(maxLinks, neighbors.length); k++) {
      const a = Math.min(i, neighbors[k].j);
      const b = Math.max(i, neighbors[k].j);
      const key = `${a}-${b}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([a, b]);
      }
    }
  }

  return { nodes, skillPositions, edges };
}

const SkillLabelIcon: React.FC<{ skill: SphereSkill }> = ({ skill }) => {
  const [failed, setFailed] = useState(false);
  const Icon = skill.icon;

  if (skill.logoUrl && !failed) {
    return (
      <img
        src={skill.logoUrl}
        alt=""
        aria-hidden="true"
        width={14}
        height={14}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="w-3.5 h-3.5 object-contain shrink-0 block"
      />
    );
  }
  if (Icon) {
    return (
      <Icon
        aria-hidden={true}
        className="w-3.5 h-3.5 shrink-0 block"
        style={{ color: skill.accent }}
      />
    );
  }
  return (
    <Code2
      aria-hidden={true}
      className="w-3.5 h-3.5 shrink-0 block"
      style={{ color: skill.accent }}
    />
  );
};

export const SkillSphere: React.FC = () => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [hoveredSkillIdx, setHoveredSkillIdx] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const geometry = useMemo(() => buildSphereGeometry(), []);

  // Mutable animation refs — zero React re-renders during 60fps animation
  const activeSkillRef = useRef<number | null>(null);
  const rotRef = useRef({ x: 0.22, y: 0.45 });
  const velRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, lastTime: 0 });
  const hoverLerpRef = useRef<Float32Array>(new Float32Array(VERIFIED_SKILLS.length));
  const dimLerpRef = useRef<Float32Array>(new Float32Array(VERIFIED_SKILLS.length).fill(1));
  const globalDimRef = useRef(1);
  const sizeRef = useRef({ width: 520, height: 520 });

  useEffect(() => {
    activeSkillRef.current = hoveredSkillIdx;
  }, [hoveredSkillIdx]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    // Allow clicking buttons inside the sphere without canceling their focus/click
    if ((e.target as HTMLElement).closest('button[data-skill-node]')) {
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.lastTime = performance.now();
      return;
    }
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current.active = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.lastTime = performance.now();
    velRef.current.x = 0;
    velRef.current.y = 0;
    setIsDragging(true);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    const now = performance.now();
    const dt = Math.max(8, now - dragRef.current.lastTime);

    const sensitivity = 0.0055;
    rotRef.current.y += dx * sensitivity;
    rotRef.current.x = Math.max(-1.25, Math.min(1.25, rotRef.current.x + dy * sensitivity));

    velRef.current.y = (dx * sensitivity * 16.6) / dt;
    velRef.current.x = (dy * sensitivity * 16.6) / dt;

    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.lastTime = now;
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore if pointer wasn't captured
    }
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const width = Math.max(260, Math.round(rect.width));
      const height = Math.max(260, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { width, height };
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    let rafId = 0;
    const projected: Array<{ x: number; y: number; z: number; scale: number; depth: number }> =
      new Array(geometry.nodes.length);
    const startTime = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const { width, height } = sizeRef.current;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const radius = Math.min(width, height) * 0.37;
      const fov = radius * 3.15;

      // Update rotation: inertia when coasting, slow auto-rotation when idle
      if (!dragRef.current.active) {
        const speed = Math.hypot(velRef.current.x, velRef.current.y);
        if (speed > 0.00025) {
          rotRef.current.y += velRef.current.y;
          rotRef.current.x = Math.max(
            -1.25,
            Math.min(1.25, rotRef.current.x + velRef.current.x)
          );
          velRef.current.x *= INERTIA_DAMPING;
          velRef.current.y *= INERTIA_DAMPING;
        } else if (!shouldReduceMotion) {
          const activeSlow = activeSkillRef.current !== null ? 0.22 : 1;
          rotRef.current.y += AUTO_ROT_Y * activeSlow;
          rotRef.current.x += Math.sin(elapsed * 0.35) * AUTO_ROT_X * activeSlow;
          rotRef.current.x = Math.max(-0.55, Math.min(0.55, rotRef.current.x));
        }
      }

      const activeIdx = activeSkillRef.current;
      const hasFocus = activeIdx !== null;
      const activeAccent =
        activeIdx !== null ? VERIFIED_SKILLS[activeIdx].accent : '#B600A8';

      // Smooth focus dimming lerp
      const globalTarget = hasFocus ? 0.28 : 1;
      globalDimRef.current += (globalTarget - globalDimRef.current) * 0.12;

      // Project all 190 Fibonacci nodes
      for (let i = 0; i < geometry.nodes.length; i++) {
        const node = geometry.nodes[i];
        let nodeRadius = radius;

        if (node.isSkillSlot) {
          const targetLift = activeIdx === node.skillIndex ? 1 : 0;
          hoverLerpRef.current[node.skillIndex] +=
            (targetLift - hoverLerpRef.current[node.skillIndex]) * 0.16;
          nodeRadius = radius * (1 + hoverLerpRef.current[node.skillIndex] * 0.17);
        }

        const r = rotatePoint(node.base, rotRef.current.x, rotRef.current.y);
        const z = r.z * nodeRadius;
        const scale = fov / (fov - z);
        const depth = Math.max(0, Math.min(1, (r.z + 1) * 0.5));
        projected[i] = {
          x: cx + r.x * nodeRadius * scale,
          y: cy + r.y * nodeRadius * scale,
          z,
          scale,
          depth,
        };
      }

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric inner sphere glow
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.18);
      halo.addColorStop(0, hexToRgba(activeAccent, hasFocus ? 0.085 : 0.055));
      halo.addColorStop(0.6, 'rgba(118, 33, 176, 0.035)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Delicate rotating latitude/longitude guide ellipse for unmistakable 3D form
      ctx.save();
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = `rgba(215, 226, 234, ${0.065 * globalDimRef.current})`;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      const latAngles = [-0.45, 0, 0.45];
      for (const lat of latAngles) {
        const yLat = Math.sin(lat);
        const rLat = Math.cos(lat);
        ctx.beginPath();
        for (let seg = 0; seg <= 64; seg++) {
          const ang = (seg / 64) * Math.PI * 2;
          const pt = rotatePoint(
            { x: Math.cos(ang) * rLat, y: yLat, z: Math.sin(ang) * rLat },
            rotRef.current.x,
            rotRef.current.y
          );
          const sc = fov / (fov - pt.z * radius);
          const px = cx + pt.x * radius * sc;
          const py = cy + pt.y * radius * sc;
          if (seg === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(215, 226, 234, ${(lat === 0 ? 0.075 : 0.038) * globalDimRef.current})`;
        ctx.stroke();
      }
      ctx.restore();

      // Render subtle constellation edges
      ctx.lineWidth = 0.8;
      for (let e = 0; e < geometry.edges.length; e++) {
        const [aIdx, bIdx] = geometry.edges[e];
        const aNode = geometry.nodes[aIdx];
        const bNode = geometry.nodes[bIdx];
        const pa = projected[aIdx];
        const pb = projected[bIdx];
        const avgDepth = (pa.depth + pb.depth) * 0.5;

        const isHighlighted =
          activeIdx !== null &&
          (aNode.skillIndex === activeIdx || bNode.skillIndex === activeIdx);

        if (isHighlighted) {
          ctx.strokeStyle = hexToRgba(activeAccent, 0.16 + avgDepth * 0.44);
          ctx.lineWidth = 1.2;
        } else {
          const baseAlpha = (0.035 + avgDepth * 0.11) * globalDimRef.current;
          if (baseAlpha < 0.015) continue;
          ctx.strokeStyle = `rgba(182, 198, 214, ${baseAlpha})`;
          ctx.lineWidth = 0.65;
        }

        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }

      // Draw all 170 visual lattice nodes (back-to-front subtle depth)
      for (let i = 0; i < geometry.nodes.length; i++) {
        const node = geometry.nodes[i];
        if (node.isSkillSlot) continue;
        const p = projected[i];
        const pulse = shouldReduceMotion ? 1 : 0.88 + Math.sin(elapsed * 1.4 + node.phase) * 0.12;
        const alpha = (0.14 + p.depth * 0.62) * pulse * globalDimRef.current;
        const r = Math.max(0.75, node.size * p.scale);

        ctx.fillStyle = hexToRgba(node.accent, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update the 20 crisp HTML skill labels via direct GPU transforms (no React re-render)
      for (let i = 0; i < geometry.nodes.length; i++) {
        const node = geometry.nodes[i];
        if (!node.isSkillSlot) continue;
        const el = labelRefs.current[node.skillIndex];
        if (!el) continue;

        const p = projected[i];
        const lift = hoverLerpRef.current[node.skillIndex];

        const isFocused = activeIdx === node.skillIndex;
        const targetDim = hasFocus ? (isFocused ? 1 : 0.2) : 1;
        dimLerpRef.current[node.skillIndex] +=
          (targetDim - dimLerpRef.current[node.skillIndex]) * 0.14;

        const depthOpacity = 0.24 + p.depth * 0.76;
        const finalOpacity = Math.max(
          0.12,
          Math.min(1, isFocused ? 1 : depthOpacity * dimLerpRef.current[node.skillIndex])
        );
        const visualScale = (0.7 + p.depth * 0.34) * (1 + lift * 0.18);

        el.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${visualScale.toFixed(3)})`;
        el.style.opacity = finalOpacity.toFixed(3);
        el.style.zIndex = isFocused ? '200' : String(Math.round(p.depth * 100));
        el.style.pointerEvents = p.depth > 0.18 || isFocused ? 'auto' : 'none';
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [geometry, shouldReduceMotion]);

  return (
    <div className="w-full flex flex-col items-center mb-8 sm:mb-10 md:mb-12">
      {/* Interactive 3D Sphere Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative w-full max-w-[min(320px,90vw)] sm:max-w-[440px] md:max-w-[520px] lg:max-w-[540px] 2xl:max-w-[600px] aspect-square mx-auto select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ touchAction: 'pan-y' }}
        role="region"
        aria-label="Interactive 3D skill sphere showcasing 190 evenly distributed elements and 20 verified technologies"
      >
        {/* Canvas layer: 170 Fibonacci lattice elements + geodesic depth rings + arcs */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none block"
        />

        {/* Crisp DOM layer: 20 unique, keyboard-focusable verified skill labels */}
        <div className="absolute inset-0">
          {VERIFIED_SKILLS.map((skill, idx) => {
            const isHovered = hoveredSkillIdx === idx;

            return (
              <button
                key={skill.id}
                type="button"
                data-skill-node={idx}
                ref={(el) => {
                  labelRefs.current[idx] = el;
                }}
                onMouseEnter={() => setHoveredSkillIdx(idx)}
                onMouseLeave={() => setHoveredSkillIdx(null)}
                onFocus={() => setHoveredSkillIdx(idx)}
                onBlur={() => setHoveredSkillIdx(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredSkillIdx((prev) => (prev === idx ? null : idx));
                }}
                aria-label={`${skill.name} — ${skill.category}`}
                className="absolute top-0 left-0 will-change-transform inline-flex items-center gap-1 sm:gap-1.5 px-1.5 min-[400px]:px-2 sm:px-3 py-0.5 sm:py-1.5 !min-h-0 !min-w-0 rounded-full font-kanit font-medium text-[8.5px] min-[400px]:text-[9.5px] sm:text-xs whitespace-nowrap transition-[border-color,background-color,box-shadow,color] duration-200 focus:outline-none"
                style={{
                  backgroundColor: isHovered
                    ? 'rgba(20, 14, 28, 0.94)'
                    : 'rgba(14, 15, 19, 0.82)',
                  border: `1px solid ${
                    isHovered
                      ? skill.accent
                      : 'rgba(255, 255, 255, 0.14)'
                  }`,
                  color: isHovered ? '#FFFFFF' : '#E2E8F0',
                  boxShadow: isHovered
                    ? `0 0 22px ${hexToRgba(skill.accent, 0.5)}, 0 6px 20px rgba(0,0,0,0.65)`
                    : '0 4px 12px rgba(0,0,0,0.45)',
                  backdropFilter: 'blur(6px)',
                  WebkitBackdropFilter: 'blur(6px)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: skill.accent }}
                />
                <SkillLabelIcon skill={skill} />
                <span className="leading-none">{skill.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SkillSphere;
