"use client";
import { useEffect, useRef } from "react";
import { getPortfolioSpiralBlend } from "@/lib/sectionScroll";

/* ─────────────────────────────────────────────────────────────────────────
   AnimatedBg — canvas-based background animations for each section.

   type:
     "network"    — floating particles + connecting lines (WQF topology-like)
     "topology"   — perspective grid mesh with sine-wave deformation
     "spiralWave" — dot lattice with a soft central void + spiral ripples / wave motion
     "lines"      — animated diagonal scan lines
──────────────────────────────────────────────────────────────────────────── */

type BgType = "network" | "topology" | "spiralWave" | "lines";

interface AnimatedBgProps {
  type?: BgType;
  opacity?: number;
  count?: number;
  color?: string;   /* rgb triplet e.g. "100,255,218" */
  speed?: number;
}

export default function AnimatedBg({
  type    = "network",
  opacity = 0.5,
  count   = 70,
  color   = "100,255,218",
  speed   = 1,
}: AnimatedBgProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0, raf = 0;

    /* spiralWave: static lattice indices rebuilt on resize */
    type SpiralDot = { bx: number; by: number; seed: number };
    let spiralDots: SpiralDot[] = [];

    const rebuildSpiralDots = () => {
      const spacing = Math.max(20, Math.min(32, Math.min(W, H) / 28));
      spiralDots = [];
      for (let x = spacing * 0.5; x < W; x += spacing) {
        for (let y = spacing * 0.5; y < H; y += spacing) {
          spiralDots.push({
            bx: x,
            by: y,
            seed: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    const resize = () => {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
      if (type === "spiralWave") rebuildSpiralDots();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    /* ── NETWORK ─────────────────────────────────────────── */
    if (type === "network") {
      const MAX_D  = 160;
      const pts = Array.from({ length: count }, () => ({
        x : Math.random() * W,
        y : Math.random() * H,
        vx: (Math.random() - .5) * .35 * speed,
        vy: (Math.random() - .5) * .35 * speed,
        r : Math.random() * 1.4 + .6,
        pulse: Math.random() * Math.PI * 2,
      }));

      const draw = (t: number) => {
        ctx.clearRect(0, 0, W, H);

        /* drift & wrap */
        for (const p of pts) {
          p.x += p.vx; p.y += p.vy;
          p.pulse += 0.02;
          if (p.x < -5)  p.x = W + 5;
          if (p.x > W+5) p.x = -5;
          if (p.y < -5)  p.y = H + 5;
          if (p.y > H+5) p.y = -5;
        }

        /* connections */
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const dx = pts[i].x - pts[j].x;
            const dy = pts[i].y - pts[j].y;
            const d  = Math.hypot(dx, dy);
            if (d < MAX_D) {
              const a = (1 - d / MAX_D) * opacity * .45;
              ctx.beginPath();
              ctx.moveTo(pts[i].x, pts[i].y);
              ctx.lineTo(pts[j].x, pts[j].y);
              ctx.strokeStyle = `rgba(${color},${a})`;
              ctx.lineWidth   = .5;
              ctx.stroke();
            }
          }
        }

        /* dots with subtle pulse */
        for (const p of pts) {
          const glow = (Math.sin(p.pulse) * .5 + .5) * opacity;
          // outer glow
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
          g.addColorStop(0, `rgba(${color},${glow * .4})`);
          g.addColorStop(1, `rgba(${color},0)`);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();

          // core dot
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${color},${opacity * .85})`;
          ctx.fill();
        }

        raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    }

    /* ── TOPOLOGY MESH ───────────────────────────────────── */
    if (type === "topology") {
      const COLS = 22, ROWS = 14;
      const t0   = performance.now();

      const draw = (now: number) => {
        const t = (now - t0) * 0.0006 * speed;
        ctx.clearRect(0, 0, W, H);

        const cellW = W / (COLS - 1);
        const cellH = H / (ROWS - 1);

        /* compute point positions with wave displacement */
        const pts: { x: number; y: number; z: number }[][] = [];
        for (let row = 0; row < ROWS; row++) {
          pts[row] = [];
          for (let col = 0; col < COLS; col++) {
            const bx = col * cellW;
            const by = row * cellH;
            const z  =
              Math.sin(col * .55 + t)        * 28 +
              Math.sin(row * .7  + t * 1.3)  * 22 +
              Math.sin((col + row) * .4 + t * .9) * 16;

            /* very subtle perspective */
            const fov    = 800;
            const camZ   = 400;
            const scale  = fov / (fov + camZ - z);
            const cx     = W / 2;
            const cy     = H / 2;
            pts[row][col] = {
              x: cx + (bx - cx) * scale,
              y: cy + (by - cy) * scale,
              z,
            };
          }
        }

        const zMax = 70;

        /* horizontal lines */
        for (let row = 0; row < ROWS; row++) {
          ctx.beginPath();
          for (let col = 0; col < COLS; col++) {
            const p = pts[row][col];
            const a = (p.z / zMax * .5 + .5) * opacity * .35;
            if (col === 0) ctx.moveTo(p.x, p.y);
            else {
              ctx.strokeStyle = `rgba(${color},${a})`;
              ctx.lineWidth   = .5;
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
            }
          }
        }

        /* vertical lines */
        for (let col = 0; col < COLS; col++) {
          ctx.beginPath();
          for (let row = 0; row < ROWS; row++) {
            const p = pts[row][col];
            const a = (p.z / zMax * .5 + .5) * opacity * .35;
            if (row === 0) ctx.moveTo(p.x, p.y);
            else {
              ctx.strokeStyle = `rgba(${color},${a})`;
              ctx.lineWidth   = .5;
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
            }
          }
        }

        /* intersection dots */
        for (let row = 0; row < ROWS; row++) {
          for (let col = 0; col < COLS; col++) {
            const p = pts[row][col];
            const bright = (p.z / zMax * .5 + .5);
            if (bright > .6) {                        // only bright peaks
              ctx.beginPath();
              ctx.arc(p.x, p.y, bright * 1.6, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${color},${bright * opacity * .8})`;
              ctx.fill();
            }
          }
        }

        raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    }

    /* ── SPIRAL WAVE DOTS (central void + ripple motion) ──── */
    if (type === "spiralWave") {
      const t0 = performance.now();

      const draw = (now: number) => {
        const t = (now - t0) * 0.001 * speed;
        ctx.clearRect(0, 0, W, H);

        /* 0 = calm grid (matches stats particles); 1 = full spiral + hole */
        const bRaw = getPortfolioSpiralBlend();
        const be = bRaw * bRaw * (3 - 2 * bRaw);

        const drift = be;
        const cx = W * 0.5 + Math.sin(t * 0.35) * (W * 0.04) * drift;
        const cy = H * 0.42 + Math.cos(t * 0.28) * (H * 0.05) * drift;

        const holeRFull = Math.min(W, H) * 0.11;
        const holeR = holeRFull * be;
        const holeSoft = holeR > 4 ? holeR * 2.8 : 0;

        for (const d of spiralDots) {
          const dx0 = d.bx - cx;
          const dy0 = d.by - cy;
          const r0 = Math.hypot(dx0, dy0);
          if (holeR > 4 && r0 < holeR * 0.92) continue;

          const ang = Math.atan2(dy0, dx0);
          /* spiral phase → ripples that sweep around the void */
          const spiral = ang * 2.4 + r0 * 0.018 + d.seed * 0.15;
          const wave = be;
          const w1 = Math.sin(spiral + t * 2.2) * (10 + r0 * 0.012) * wave;
          const w2 = Math.cos(ang * 3.1 - t * 1.65 + r0 * 0.01) * (7 + r0 * 0.008) * wave;
          const w3 = Math.sin(r0 * 0.025 - t * 2.8) * 5 * wave;

          const inv = 1 / (r0 + 0.001);
          const ux = dx0 * inv;
          const uy = dy0 * inv;
          const px = -uy;
          const py = ux;

          const x = d.bx + px * w1 + py * w2 + ux * w3;
          const y = d.by + py * w1 - px * w2 + uy * w3;

          let fall = 1;
          if (holeSoft > 0 && r0 < holeSoft) {
            fall = (r0 - holeR) / (holeSoft - holeR);
            if (fall <= 0) continue;
            if (fall > 1) fall = 1;
          }

          const pulse = Math.sin(t * 3 + d.seed + r0 * 0.04) * 0.35 + 0.65;
          const vis = 0.32 + 0.68 * be;
          const a = opacity * vis * fall * pulse * 0.9;
          const rad = (0.55 + fall * 0.55 + pulse * 0.25) * (1 - holeR / (r0 + holeR) * 0.35);

          ctx.beginPath();
          ctx.arc(x, y, rad * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${color},${a * 0.14})`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x, y, rad * 0.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${color},${a * 0.92})`;
          ctx.fill();
        }

        raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    }

    /* ── SCAN LINES ──────────────────────────────────────── */
    if (type === "lines") {
      const LINE_COUNT = 12;
      const lines = Array.from({ length: LINE_COUNT }, (_, i) => ({
        y:     (i / LINE_COUNT) * H,
        speed: (.08 + Math.random() * .14) * speed,
        alpha: Math.random() * .12 + .04,
      }));

      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        for (const l of lines) {
          l.y += l.speed;
          if (l.y > H) { l.y = -2; l.alpha = Math.random() * .12 + .04; }

          const g = ctx.createLinearGradient(0, 0, W, 0);
          g.addColorStop(0,   `rgba(${color},0)`);
          g.addColorStop(.25, `rgba(${color},${l.alpha})`);
          g.addColorStop(.75, `rgba(${color},${l.alpha})`);
          g.addColorStop(1,   `rgba(${color},0)`);

          ctx.fillStyle = g;
          ctx.fillRect(0, l.y, W, 1.5);
        }
        raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    }

    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [type, opacity, count, color, speed]);

  return (
    <canvas
      ref={ref}
      style={{
        position:"absolute", inset:0,
        width:"100%", height:"100%",
        pointerEvents:"none", zIndex:0,
        display:"block",
      }}
    />
  );
}
