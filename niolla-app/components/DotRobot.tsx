"use client";
import { useEffect, useRef } from "react";

/* ── A little robot drawn entirely from glowing dots. ─────────────────────────
   It hovers around the whole section, leans into its travel direction, its eyes
   track the cursor and its antenna blinks. Pure 2D canvas — no WebGL, no deps. */

type Vec = { x: number; y: number };

const inSuper = (x: number, y: number, cx: number, cy: number, rx: number, ry: number, n = 4) =>
  Math.pow(Math.abs((x - cx) / rx), n) + Math.pow(Math.abs((y - cy) / ry), n) <= 1;

/* Head + torso silhouette sampled as a dot grid (local space, +y = down). */
const BODY_DOTS: Vec[] = (() => {
  const dots: Vec[] = [];
  for (let x = -13; x <= 13; x += 2.8)
    for (let y = -22; y <= 17; y += 2.8)
      if (inSuper(x, y, 0, -13, 8.5, 6.5) || inSuper(x, y, 0, 5, 11, 9.5))
        dots.push({ x, y });
  return dots;
})();

/* Fixed anchor points (local space). */
const EYE_L = { x: -4, y: -13 }, EYE_R = { x: 4, y: -13 };
const ANT_BASE = { x: 0, y: -20 }, ANT_TIP = { x: 0, y: -28 };
const SH_L = { x: -11, y: -1 }, SH_R = { x: 11, y: -1 };
const HIP_L = { x: -5, y: 13 }, HIP_R = { x: 5, y: 13 };

export default function DotRobot() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const parent = cv.parentElement!;
    const ctx = cv.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      W = parent.clientWidth; H = parent.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize); ro.observe(parent); resize();

    /* ── Cursor tracking (section-local) ── */
    const mouse = { x: 0, y: 0, on: false };
    const onMove = (e: MouseEvent) => {
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      mouse.on = x > -60 && x < W + 60 && y > -60 && y < H + 60;
      mouse.x = x; mouse.y = y;
    };
    window.addEventListener("mousemove", onMove);

    /* ── Robot state ── */
    const pos: Vec = { x: W * 0.35, y: H * 0.5 };
    const vel: Vec = { x: 0, y: 0 };
    let lean = 0;
    let target: Vec = { ...pos };
    let pause = 0;
    const M = 80;
    const pick = () => {
      target = mouse.on && Math.random() < 0.4
        ? { x: mouse.x, y: mouse.y }
        : { x: M + Math.random() * (W - 2 * M), y: M + Math.random() * (H - 2 * M) };
    };
    pick();

    /* ── Helpers ── */
    const dot = (x: number, y: number, r: number, a: number) => {
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    const line = (a: Vec, b: Vec, n: number, r: number, alpha: number) => {
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        dot(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, r, alpha);
      }
    };

    let raf = 0, last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, W, H);

      /* Roam toward target */
      if (!reduced) {
        const dx = target.x - pos.x, dy = target.y - pos.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 12) {
          pause -= dt;
          if (pause <= 0) { pick(); pause = 0.4 + Math.random() * 1.2; }
          vel.x *= 0.9; vel.y *= 0.9;
        } else {
          const sp = Math.min(dist, 74);
          vel.x = (dx / dist) * sp; vel.y = (dy / dist) * sp;
          pos.x += vel.x * dt; pos.y += vel.y * dt;
        }
      }
      /* Lean into horizontal motion, plus a gentle hover bob */
      const wantLean = Math.max(-0.24, Math.min(0.24, vel.x * 0.006));
      lean += (wantLean - lean) * Math.min(1, dt * 5);
      const bob = reduced ? 0 : Math.sin(now * 0.004) * 2.2;
      const cx = pos.x, cy = pos.y + bob;

      /* local → world (rotate by lean, translate to centre) */
      const cos = Math.cos(lean), sin = Math.sin(lean);
      const P = (p: Vec): Vec => ({ x: cx + p.x * cos - p.y * sin, y: cy + p.x * sin + p.y * cos });

      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.shadowBlur = 8; ctx.shadowColor = "rgba(255,255,255,0.55)";

      /* thruster glow beneath */
      const th = 0.18 + Math.abs(Math.sin(now * 0.02)) * 0.16;
      for (let i = 0; i < 5; i++) {
        const p = P({ x: (Math.random() - 0.5) * 12, y: 20 + Math.random() * 10 });
        dot(p.x, p.y, 1.4, th);
      }

      /* swinging arms & legs (bob-driven) */
      const swing = reduced ? 0 : Math.sin(now * 0.005) * 4;
      const handL = { x: SH_L.x - 3, y: 11 + swing };
      const handR = { x: SH_R.x + 3, y: 11 - swing };
      line(SH_L, handL, 4, 1.2, 0.55);
      line(SH_R, handR, 4, 1.2, 0.55);
      const footL = { x: HIP_L.x, y: 22 - swing * 0.5 };
      const footR = { x: HIP_R.x, y: 22 + swing * 0.5 };
      line(HIP_L, footL, 3, 1.3, 0.6);
      line(HIP_R, footR, 3, 1.3, 0.6);
      for (const f of [footL, footR, handL, handR]) { const w = P(f); dot(w.x, w.y, 1.9, 0.85); }

      /* antenna + blinking tip */
      line(ANT_BASE, ANT_TIP, 3, 1, 0.5);
      const blink = 0.5 + 0.5 * Math.sin(now * 0.012);
      { const w = P(ANT_TIP); ctx.shadowBlur = 12; dot(w.x, w.y, 2.1, 0.5 + blink * 0.5); ctx.shadowBlur = 8; }

      /* body dot-matrix */
      for (const p of BODY_DOTS) { const w = P(p); dot(w.x, w.y, 1.5, 0.9); }

      /* eyes tracking the cursor */
      let gx = vel.x, gy = vel.y;
      if (mouse.on) { gx = mouse.x - cx; gy = mouse.y - cy; }
      const gl = Math.hypot(gx, gy) || 1;
      const pup = { x: (gx / gl) * 1.8, y: (gy / gl) * 1.8 };
      ctx.shadowBlur = 12;
      for (const e of [EYE_L, EYE_R]) {
        const w = P(e);
        dot(w.x, w.y, 2.7, 0.3);                       // eye socket glow
        const pw = P({ x: e.x + pup.x, y: e.y + pup.y });
        dot(pw.x, pw.y, 1.6, 1);                        // pupil
      }
      /* chest light */
      { const w = P({ x: 0, y: 4 }); dot(w.x, w.y, 1.8, 0.55 + 0.45 * Math.abs(Math.sin(now * 0.005))); }

      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      ro.disconnect();
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 2, pointerEvents: "none" }}
    />
  );
}
