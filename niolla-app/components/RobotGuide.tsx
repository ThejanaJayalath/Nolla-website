"use client";
/**
 * RobotGuide — the NIOLLA bot, drawn as a particle hologram so it belongs to the
 * same world as the rest of the site (white dot-matrix, additive glow).
 *
 *  • docked  : rides the right edge, height follows scroll progress
 *  • follow  : move the mouse (or tap on touch) and it WALKS over to stand beside
 *              the pointer — arms/legs swing, body leans, eyes track you,
 *              dust particles trail behind. After ~6 s of stillness it walks home.
 *  • click   : every dot blasts outward, then springs back and rebuilds the bot.
 */
import { useEffect, useRef, useState } from "react";

type Dot = { x: number; y: number; part: number; kind: number };

/* part ids: 0 head · 1 torso · 2 arm L · 3 arm R · 4 leg L · 5 leg R */
const PIVOT: [number, number][] = [[48, 58], [48, 88], [12, 72], [84, 72], [36, 108], [60, 108]];
const GW = 96, GH = 128;

function buildDots(): Dot[] {
  const dots: Dot[] = [];
  const cv = document.createElement("canvas");
  cv.width = GW; cv.height = GH;
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  const rr = (x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const sample = (part: number, kind: number, step = 3) => {
    const d = c.getImageData(0, 0, GW, GH).data;
    for (let y = 1; y < GH; y += step) for (let x = 1; x < GW; x += step)
      if (d[(y * GW + x) * 4 + 3] > 128) dots.push({ x, y, part, kind });
    c.clearRect(0, 0, GW, GH);
  };
  c.fillStyle = "#fff";
  /* head — hollow visor so the eyes read as lights */
  rr(18, 16, 60, 44, 16);
  c.globalCompositeOperation = "destination-out"; rr(26, 27, 44, 22, 10); c.globalCompositeOperation = "source-over";
  rr(11, 32, 8, 16, 4); rr(77, 32, 8, 16, 4); rr(47, 6, 2, 10, 1);
  sample(0, 0);
  c.beginPath(); c.arc(48, 5, 4.5, 0, 7); c.fill(); sample(0, 3, 2);          // antenna bulb
  rr(31, 31, 10, 13, 5); rr(55, 31, 10, 13, 5); sample(0, 2, 2);              // eyes
  /* torso + neck, chest core */
  rr(20, 64, 56, 44, 16); rr(42, 60, 12, 6, 3);
  c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(48, 83, 10, 0, 7); c.fill(); c.globalCompositeOperation = "source-over";
  sample(1, 0);
  c.beginPath(); c.arc(48, 83, 7, 0, 7); c.fill(); sample(1, 3, 2);
  /* limbs */
  rr(6, 70, 13, 34, 7); sample(2, 0);
  rr(77, 70, 13, 34, 7); sample(3, 0);
  rr(27, 106, 17, 20, 6); sample(4, 0);
  rr(52, 106, 17, 20, 6); sample(5, 0);
  return dots;
}

export default function RobotGuide() {
  const cvs = useRef<HTMLCanvasElement>(null);
  const hit = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [say, setSay] = useState<string | null>(null);
  const boomRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = cvs.current!, hitBtn = hit.current!, bub = bubble.current!;
    const ctx = canvas.getContext("2d")!;
    const dots = buildDots();
    const N = dots.length;

    let vw = window.innerWidth, vh = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const resize = () => {
      vw = window.innerWidth; vh = window.innerHeight;
      canvas.width = vw * dpr; canvas.height = vh * dpr;
      canvas.style.width = vw + "px"; canvas.style.height = vh + "px";
    };
    resize();
    window.addEventListener("resize", resize);

    /* pointer */
    const ptr = { x: 0, y: 0, last: -1e9, has: false, still: performance.now(), visiting: false, vx: 0, vy: 0 };
    const setPtr = (e: PointerEvent) => {
      const now = performance.now();
      if (Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) > 6) ptr.still = now;   // moved → not idle
      ptr.x = e.clientX; ptr.y = e.clientY; ptr.last = now; ptr.has = true;
    };
    window.addEventListener("pointermove", setPtr, { passive: true });
    window.addEventListener("pointerdown", setPtr, { passive: true });
    const leave = () => { ptr.has = false; };
    document.documentElement.addEventListener("mouseleave", leave);

    /* robot state */
    const bot = { x: vw - 70, y: 200, vx: 0, vy: 0, swing: 0, lean: 0, look: 0, lookY: 0, blink: 0, nextBlink: 2 };
    /* dot physics */
    const wx = new Float32Array(N), wy = new Float32Array(N), vxs = new Float32Array(N), vys = new Float32Array(N);
    const mode = new Uint8Array(N);           // 0 attached · 1 flying · 2 reforming
    const delay = new Float32Array(N);
    let boomAge = -1, busy = false, atContact = false;
    const dust: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let raf = 0, last = performance.now();
    const t0 = last;

    const ca = new Float32Array(6), sa = new Float32Array(6);

    const onSay = (e: Event) => {
      const txt = String((e as CustomEvent).detail || "");
      const short = txt.length > 60 ? txt.slice(0, 57) + "…" : txt;
      setSay(short);
      setTimeout(() => setSay(s => (s === short ? null : s)), 4500);
    };
    window.addEventListener("niolla-bot-say", onSay);

    boomRef.current = () => {
      if (busy) return;
      busy = true; boomAge = 0;
      const S = scaleNow();
      for (let i = 0; i < N; i++) {
        const d = dots[i];
        const [x, y] = attached(i, S);
        wx[i] = x; wy[i] = y;
        const dx = x - bot.x, dy = y - bot.y, L = Math.hypot(dx, dy) || 1;
        const sp = 220 + Math.random() * 640;
        vxs[i] = (dx / L) * sp + (Math.random() - 0.5) * 160;
        vys[i] = (dy / L) * sp - 120 - Math.random() * 160;
        mode[i] = 1; delay[i] = Math.random() * 0.55;
        void d;
      }
      setSay("BOOM! 💥");
      setTimeout(() => setSay("Rebuilding…"), 1000);
      setTimeout(() => setSay("I'm back 😎"), 2900);
      setTimeout(() => setSay(null), 4800);
    };

    const scaleNow = () => (vw < 640 ? 0.8 : 1.15);
    let anim = { arm: 0, leg: 0, bob: 0, headTilt: 0 };

    /* attached position of dot i (screen px), using current pose */
    const attached = (i: number, S: number): [number, number] => {
      const d = dots[i];
      let x = d.x, y = d.y;
      const p = d.part;
      let a = 0;
      if (p === 0) a = anim.headTilt;
      else if (p === 2) a = anim.arm;
      else if (p === 3) a = -anim.arm;
      else if (p === 4) a = anim.leg;
      else if (p === 5) a = -anim.leg;
      if (a !== 0) {
        const c = Math.cos(a), s = Math.sin(a);
        const dx = x - PIVOT[p][0], dy = y - PIVOT[p][1];
        x = PIVOT[p][0] + dx * c - dy * s; y = PIVOT[p][1] + dx * s + dy * c;
      }
      if (d.kind === 2) {                                   // eyes: look + blink
        x += bot.look * 3.2; y += bot.lookY * 2.4;
        y = 37.5 + (y - 37.5) * (1 - bot.blink * 0.9);
      }
      y += p === 4 || p === 5 ? anim.bob * 0.3 : anim.bob;
      x += (118 - y) * bot.lean * 0.012;                    // lean into the walk
      return [bot.x + (x - 48) * S, bot.y + (y - 64) * S];
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = (now - t0) / 1000;
      const S = scaleNow();

      /* ── where should the bot be? ── */
      /* Visit the cursor only after it has sat still for IDLE_MS (default 30 s) */
      const idleMs = (window as unknown as { __robotIdleMs?: number }).__robotIdleMs ?? 30000;
      if (!ptr.visiting && ptr.has && !busy && now - ptr.still > idleMs) {
        ptr.visiting = true; ptr.vx = ptr.x; ptr.vy = ptr.y;
        setSay("How can I help you? 👋");
        setTimeout(() => setSay(s => (s === "How can I help you? 👋" ? null : s)), 7000);
      }
      if (ptr.visiting && (!ptr.has || Math.hypot(ptr.x - ptr.vx, ptr.y - ptr.vy) > 60)) {
        ptr.visiting = false; ptr.still = now;
        setSay(s => (s === "How can I help you? 👋" ? null : s));
      }
      const following = ptr.visiting && !busy;
      let tx: number, ty: number;
      const slot = document.getElementById("contact-bot");
      const contactSlotRect = (h: number) => {
        if (!slot) return null;
        const r = slot.getBoundingClientRect();
        return r.width > 0 && r.top < h * 0.82 && r.bottom > h * 0.12 ? r : null;
      };
      if (!contactSlotRect(vh)) atContact = false;
      if (following) {
        const side = ptr.x > 190 ? -1 : 1;
        tx = ptr.x + side * 70 * S; ty = ptr.y - 22 * S;
      } else if (contactSlotRect(vh)) {
        /* contact section: stand inside the assistant panel and wait for questions */
        const r = contactSlotRect(vh)!;
        tx = r.left + r.width / 2; ty = r.top + r.height / 2 + 8 * S;
        if (!atContact) { atContact = true; setSay("Tell me about your project 👋"); setTimeout(() => setSay(s => (s === "Tell me about your project 👋" ? null : s)), 6000); }
      } else {
        const doc = Math.max(1, document.documentElement.scrollHeight - vh);
        const p = Math.min(1, Math.max(0, window.scrollY / doc));
        const top = 84 + 64 * S, bottom = 134 + 64 * S;
        tx = vw - 14 - 50 * S; ty = top + p * Math.max(0, vh - top - bottom);
      }
      tx = Math.min(vw - 52 * S, Math.max(52 * S, tx));
      ty = Math.min(vh - 70 * S, Math.max(80 * S, ty));
      const dx = tx - bot.x, dy = ty - bot.y, dist = Math.hypot(dx, dy);
      const speed = busy ? 0 : Math.min(following ? 900 : 320, dist * 3.2);
      const nvx = dist > 1 ? (dx / dist) * speed : 0, nvy = dist > 1 ? (dy / dist) * speed : 0;
      bot.vx += (nvx - bot.vx) * Math.min(1, dt * 9); bot.vy += (nvy - bot.vy) * Math.min(1, dt * 9);
      bot.x += bot.vx * dt; bot.y += bot.vy * dt;
      const spd = Math.hypot(bot.vx, bot.vy);
      const walking = spd > 28;

      /* ── pose ── */
      bot.swing += dt * (3 + spd * 0.026);
      const amp = Math.min(1, spd / 170) * 0.75;
      anim.arm = walking ? Math.sin(bot.swing) * amp : Math.sin(t * 1.6) * 0.07;
      anim.leg = walking ? Math.sin(bot.swing + Math.PI) * amp * 0.8 : 0;
      anim.bob = walking ? Math.abs(Math.sin(bot.swing)) * -4.5 : Math.sin(t * 2.2) * 1.6;
      bot.lean += ((Math.max(-1, Math.min(1, bot.vx / 420))) - bot.lean) * Math.min(1, dt * 7);
      const gx = ptr.visiting ? Math.max(-1, Math.min(1, (ptr.x - bot.x) / 300)) : Math.sin(t * 0.6) * 0.4;
      const gy = ptr.visiting ? Math.max(-1, Math.min(1, (ptr.y - bot.y) / 300)) : 0;
      bot.look += (gx - bot.look) * Math.min(1, dt * 8); bot.lookY += (gy - bot.lookY) * Math.min(1, dt * 8);
      anim.headTilt = bot.look * 0.16 + bot.lean * 0.08;
      bot.nextBlink -= dt; if (bot.nextBlink < 0) { bot.blink = 1; bot.nextBlink = 2 + Math.random() * 3; }
      bot.blink = Math.max(0, bot.blink - dt * 7);

      /* ── hit button + bubble follow the bot ── */
      hitBtn.style.transform = `translate3d(${bot.x - 38 * S}px, ${bot.y - 66 * S}px, 0)`;
      hitBtn.style.width = `${76 * S}px`; hitBtn.style.height = `${132 * S}px`;
      const bubLeft = bot.x > vw / 2;
      bub.style.transform = `translate3d(${bubLeft ? bot.x - 60 * S : bot.x + 60 * S}px, ${bot.y - 70 * S}px, 0) translateX(${bubLeft ? "-100%" : "0"})`;

      /* ── dust trail ── */
      if (walking && Math.random() < Math.min(1, spd / 300) * 0.9) {
        dust.push({ x: bot.x + (Math.random() - 0.5) * 26 * S, y: bot.y + 60 * S, vx: -bot.vx * 0.05 + (Math.random() - 0.5) * 24, vy: -10 - Math.random() * 26, life: 1 });
        if (dust.length > 90) dust.shift();
      }

      /* ── draw ── */
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      ctx.globalCompositeOperation = "lighter";

      for (let p = 0; p < 6; p++) { ca[p] = 1; sa[p] = 0; }
      let allHome = true;
      const r0 = 1.15 * S;

      if (boomAge >= 0) boomAge += dt;

      for (let i = 0; i < N; i++) {
        const d = dots[i];
        let x: number, y: number, alpha: number;
        if (mode[i] === 0) {
          [x, y] = attached(i, S);
          const shade = 0.55 + 0.45 * (1 - d.y / GH);
          const scan = 0.82 + 0.18 * Math.sin(d.y * 0.7 - t * 5);
          alpha = shade * scan * (0.85 + 0.15 * Math.sin(t * 3 + i));
        } else if (mode[i] === 1) {
          allHome = false;
          vxs[i] *= 1 - dt * 1.6; vys[i] = vys[i] * (1 - dt * 1.6) + 340 * dt;
          wx[i] += vxs[i] * dt; wy[i] += vys[i] * dt;
          x = wx[i]; y = wy[i];
          alpha = Math.max(0.2, 1 - boomAge / 1.6);
          if (boomAge > 1.2 + delay[i]) mode[i] = 2;
        } else {
          const [hx, hy] = attached(i, S);
          const k = 70, c = 12;
          vxs[i] += ((hx - wx[i]) * k - vxs[i] * c) * dt;
          vys[i] += ((hy - wy[i]) * k - vys[i] * c) * dt;
          wx[i] += vxs[i] * dt; wy[i] += vys[i] * dt;
          x = wx[i]; y = wy[i];
          alpha = 0.9;
          if (Math.abs(hx - wx[i]) + Math.abs(hy - wy[i]) < 1.2 && Math.abs(vxs[i]) + Math.abs(vys[i]) < 25) mode[i] = 0;
          else allHome = false;
        }
        let r = r0, col: string;
        switch (d.kind) {
          case 2: col = `rgba(190,230,255,${Math.min(1, alpha * 1.3)})`; r = r0 * 1.7; break;
          case 3: col = `rgba(150,210,255,${Math.min(1, alpha * (0.8 + 0.4 * Math.sin(t * 4)))})`; r = r0 * 1.6; break;
          default: col = `rgba(255,255,255,${alpha * 0.9})`;
        }
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      }

      if (busy && boomAge > 1.2 && allHome) { busy = false; boomAge = -1; }

      /* dust */
      for (let i = dust.length - 1; i >= 0; i--) {
        const q = dust[i];
        q.life -= dt * 1.4; q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.life <= 0) { dust.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(200,225,255,${q.life * 0.7})`;
        ctx.beginPath(); ctx.arc(q.x, q.y, 1.1 + q.life * 1.1, 0, 6.2832); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const hi = setTimeout(() => setSay("Hi! I'm the NIOLLA bot 👋"), 3500);
    const bye = setTimeout(() => setSay(s => (s === "Hi! I'm the NIOLLA bot 👋" ? null : s)), 9500);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(hi); clearTimeout(bye);
      window.removeEventListener("resize", resize);
      window.removeEventListener("niolla-bot-say", onSay);
      window.removeEventListener("pointermove", setPtr);
      window.removeEventListener("pointerdown", setPtr);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, []);

  return (
    <>
      <canvas ref={cvs} aria-hidden style={{ position: "fixed", left: 0, top: 0, zIndex: 55, pointerEvents: "none", filter: "drop-shadow(0 0 7px rgba(150,205,255,.55))" }} />
      <button
        ref={hit}
        aria-label="NIOLLA robot — click to blow it up"
        onClick={() => boomRef.current()}
        style={{
          position: "fixed", left: 0, top: 0, zIndex: 56, width: 88, height: 150, background: "transparent",
          border: 0, padding: 0, cursor: "pointer", willChange: "transform",
        }}
      />
      <div
        ref={bubble}
        style={{
          position: "fixed", left: 0, top: 0, zIndex: 57, pointerEvents: "none", willChange: "transform",
          opacity: say ? 1 : 0, transition: "opacity .25s",
        }}
      >
        <div style={{
          background: "rgba(255,255,255,.95)", color: "#0b0b0b", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap",
          padding: "7px 12px", borderRadius: 14, boxShadow: "0 6px 24px rgba(0,0,0,.45)",
        }}>{say ?? ""}</div>
      </div>
    </>
  );
}
