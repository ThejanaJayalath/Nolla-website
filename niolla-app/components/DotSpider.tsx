"use client";
import { useEffect, useRef } from "react";

/* ── A procedurally-walking spider drawn entirely from glowing dots. ──────────
   It roams the whole section, its 8 legs step with a natural gait, and it
   occasionally wanders toward the cursor. Pure 2D canvas — no WebGL, no deps. */

type Vec = { x: number; y: number };

/* Body silhouette sampled as a dot grid (local space, +x = forward). */
const BODY_DOTS: Vec[] = (() => {
  const dots: Vec[] = [];
  const inEllipse = (x: number, y: number, cx: number, rx: number, ry: number) =>
    ((x - cx) ** 2) / (rx * rx) + (y * y) / (ry * ry) <= 1;
  for (let x = -30; x <= 20; x += 3.2)
    for (let y = -14; y <= 14; y += 3.2)
      if (inEllipse(x, y, 7, 9, 7) || inEllipse(x, y, -14, 13, 11.5))
        dots.push({ x, y });
  return dots;
})();

/* Per-leg rest layout: [alongForward, sidewaysBase] in local space. */
const LEG_LAYOUT = [0, 1, 2, 3].flatMap((j) =>
  [-1, 1].map((s) => ({
    along: [24, 9, -7, -22][j],
    out: s * [30, 40, 39, 30][j],
    attach: { x: [14, 6, -6, -16][j], y: s * 8 },
    side: s,
  }))
);

export default function DotSpider() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const parent = cv.parentElement!;
    const ctx = cv.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      W = parent.clientWidth; H = parent.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize); ro.observe(parent); resize();

    /* ── Cursor tracking (section-local) ── */
    const mouse: { x: number; y: number; on: boolean } = { x: 0, y: 0, on: false };
    const onMove = (e: MouseEvent) => {
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      mouse.on = x > -60 && x < W + 60 && y > -60 && y < H + 60;
      mouse.x = x; mouse.y = y;
    };
    window.addEventListener("mousemove", onMove);

    /* ── Spider state ── */
    const body: Vec = { x: W * 0.35, y: H * 0.5 };
    let heading = 0;
    let target: Vec = { x: body.x, y: body.y };
    let pause = 0;
    const M = 70; // wander margin
    const pick = () => {
      if (mouse.on && Math.random() < 0.4) {
        target = { x: mouse.x, y: mouse.y };
      } else {
        target = { x: M + Math.random() * (W - 2 * M), y: M + Math.random() * (H - 2 * M) };
      }
    };
    pick();

    /* ── Legs ── */
    const rot = (p: Vec, a: number): Vec => ({
      x: p.x * Math.cos(a) - p.y * Math.sin(a),
      y: p.x * Math.sin(a) + p.y * Math.cos(a),
    });
    const legs = LEG_LAYOUT.map((L) => {
      const foot = { x: body.x, y: body.y };
      return { L, foot, stepping: false, t: 0, from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, trig: 24 + Math.random() * 8 };
    });

    /* ── Rendering helpers ── */
    const dot = (x: number, y: number, r: number, a: number) => {
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    const dottedLine = (a: Vec, b: Vec, n: number, r: number, alpha: number, lift = 0) => {
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        dot(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, r + lift * 0.6, alpha);
      }
    };

    let raf = 0, last = performance.now();
    const ease = (t: number) => t * (2 - t);

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, W, H);

      /* Move body toward target */
      if (!reduced) {
        const dx = target.x - body.x, dy = target.y - body.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 10) {
          pause -= dt;
          if (pause <= 0) { pick(); pause = 0.3 + Math.random() * 1.1; }
        } else {
          const speed = Math.min(dist, 78) ;
          body.x += (dx / dist) * speed * dt;
          body.y += (dy / dist) * speed * dt;
          /* smooth heading toward travel direction */
          const want = Math.atan2(dy, dx);
          let d = want - heading;
          while (d > Math.PI) d -= Math.PI * 2;
          while (d < -Math.PI) d += Math.PI * 2;
          heading += d * Math.min(1, dt * 6);
        }
      }

      const bob = reduced ? 0 : Math.sin(now * 0.006) * 1.2;

      /* ── Legs: stick-then-step gait ── */
      let stepifying = 0;
      for (const leg of legs) if (leg.stepping) stepifying++;
      for (const leg of legs) {
        const desired = {
          x: body.x + rot({ x: leg.L.along, y: leg.L.out }, heading).x,
          y: body.y + rot({ x: leg.L.along, y: leg.L.out }, heading).y,
        };
        const dd = Math.hypot(leg.foot.x - desired.x, leg.foot.y - desired.y);
        if (!leg.stepping && dd > leg.trig && stepifying < 4) {
          const lead = rot({ x: 10, y: 0 }, heading);
          leg.stepping = true; leg.t = 0;
          leg.from = { ...leg.foot };
          leg.to = { x: desired.x + lead.x, y: desired.y + lead.y };
          stepifying++;
        }
        if (leg.stepping) {
          leg.t += dt / 0.13;
          if (leg.t >= 1) { leg.t = 1; leg.stepping = false; leg.foot = { ...leg.to }; }
          else {
            const e = ease(leg.t);
            leg.foot = { x: leg.from.x + (leg.to.x - leg.from.x) * e, y: leg.from.y + (leg.to.y - leg.from.y) * e };
          }
        }
      }

      /* ── Draw ── */
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.shadowBlur = 8; ctx.shadowColor = "rgba(255,255,255,0.55)";

      /* legs (draw first so body sits on top) */
      for (const leg of legs) {
        const shoulder = {
          x: body.x + rot(leg.L.attach, heading).x,
          y: body.y + rot(leg.L.attach, heading).y + bob,
        };
        const foot = leg.foot;
        const vx = foot.x - shoulder.x, vy = foot.y - shoulder.y;
        const len = Math.hypot(vx, vy) || 1;
        const px = (-vy / len) * leg.L.side; // outward perpendicular
        const py = (vx / len) * leg.L.side;
        const bend = len * 0.28;
        const lift = leg.stepping ? Math.sin(leg.t * Math.PI) : 0;
        const knee = {
          x: (shoulder.x + foot.x) / 2 + px * bend,
          y: (shoulder.y + foot.y) / 2 + py * bend - lift * 6,
        };
        dottedLine(shoulder, knee, 4, 1.1, 0.5 + lift * 0.4, lift);
        dottedLine(knee, foot, 4, 1.1, 0.5 + lift * 0.4, lift);
        dot(foot.x, foot.y, 1.7 + lift, 0.7 + lift * 0.3); // foot tip
      }

      /* body dot-matrix */
      for (const p of BODY_DOTS) {
        const w = rot(p, heading);
        dot(body.x + w.x, body.y + w.y + bob, 1.5, 0.9);
      }
      /* two eye glints */
      const eyeL = rot({ x: 15, y: -3 }, heading), eyeR = rot({ x: 15, y: 3 }, heading);
      ctx.shadowBlur = 10;
      dot(body.x + eyeL.x, body.y + eyeL.y + bob, 1.6, 1);
      dot(body.x + eyeR.x, body.y + eyeR.y + bob, 1.6, 1);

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
      className="dot-spider"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 2, pointerEvents: "none" }}
    />
  );
}
