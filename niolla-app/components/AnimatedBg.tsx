"use client";
import { useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────
   AnimatedBg — canvas-based background animations for each section.

   type:
     "network"  — floating particles + connecting lines (WQF topology-like)
     "topology" — perspective grid mesh with sine-wave deformation
     "orbs"     — large glowing orbs slowly drifting (CSS-based, no canvas)
     "lines"    — animated diagonal scan lines
──────────────────────────────────────────────────────────────────────────── */

type BgType = "network" | "topology" | "lines";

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

    const resize = () => {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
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
