"use client";
/**
 * RobotGuide — the NIOLLA robot rides the right edge of the page.
 *  • its height follows scroll progress (top of page → top, bottom → bottom)
 *  • it leans into the scroll direction and its legs/arms swing while you scroll
 *  • click / tap → it bursts into pieces + sparks, then rebuilds itself
 */
import { useEffect, useRef, useState } from "react";

type Part = { id: string; box: React.CSSProperties; z: number; kind: string };

const W = 72, H = 112;

/* geometry in px inside a 72×112 stage */
const PARTS: Part[] = [
  { id: "ant-ball",  kind: "ball",  z: 6,  box: { left: 30, top: 0,   width: 11, height: 11, borderRadius: "50%" } },
  { id: "ant-stick", kind: "metal", z: 4,  box: { left: 35, top: 9,   width: 2,  height: 8,  borderRadius: 2 } },
  { id: "head",      kind: "head",  z: 10, box: { left: 12, top: 15,  width: 48, height: 36, borderRadius: 15 } },
  { id: "ear-l",     kind: "metal", z: 2,  box: { left: 6,  top: 26,  width: 7,  height: 14, borderRadius: 4 } },
  { id: "ear-r",     kind: "metal", z: 2,  box: { left: 59, top: 26,  width: 7,  height: 14, borderRadius: 4 } },
  { id: "neck",      kind: "dark",  z: 3,  box: { left: 30, top: 50,  width: 12, height: 6,  borderRadius: 3 } },
  { id: "torso",     kind: "torso", z: 8,  box: { left: 16, top: 54,  width: 40, height: 36, borderRadius: 13 } },
  { id: "arm-l",     kind: "limb",  z: 14, box: { left: 5,  top: 58,  width: 10, height: 28, borderRadius: 6 } },
  { id: "arm-r",     kind: "limb",  z: 14, box: { left: 57, top: 58,  width: 10, height: 28, borderRadius: 6 } },
  { id: "leg-l",     kind: "limb",  z: -2, box: { left: 21, top: 88,  width: 13, height: 20, borderRadius: "5px 5px 8px 8px" } },
  { id: "leg-r",     kind: "limb",  z: -2, box: { left: 38, top: 88,  width: 13, height: 20, borderRadius: "5px 5px 8px 8px" } },
];

const SILVER = "linear-gradient(150deg,#ffffff 0%,#cfd2d9 45%,#7b808c 100%)";
const kindStyle = (k: string): React.CSSProperties => {
  switch (k) {
    case "head":  return { background: SILVER, boxShadow: "inset 0 -4px 8px rgba(0,0,0,.25), 0 0 18px rgba(255,255,255,.25)" };
    case "torso": return { background: SILVER, boxShadow: "inset 0 -6px 10px rgba(0,0,0,.28), 0 0 18px rgba(255,255,255,.2)" };
    case "limb":  return { background: "linear-gradient(160deg,#e8eaee,#8a8f9b 70%,#555a66)", boxShadow: "inset 0 -3px 6px rgba(0,0,0,.3)" };
    case "dark":  return { background: "#2a2c33" };
    case "ball":  return { background: "radial-gradient(circle at 35% 30%,#fff,#9fd8ff 55%,#3b8dff)", boxShadow: "0 0 14px 3px rgba(130,200,255,.9)" };
    default:      return { background: "linear-gradient(160deg,#d8dbe1,#6d727e)" };
  }
};

export default function RobotGuide() {
  const wrap  = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [boom, setBoom] = useState(false);
  const [say, setSay]   = useState<string | null>(null);
  const fly = useRef<Record<string, string>>({});
  const busy = useRef(false);
  const walking = useRef(false);

  /* follow scroll */
  useEffect(() => {
    let y = 0, ty = 0, vel = 0, lastSY = window.scrollY, raf = 0, sway = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const el = wrap.current, st = stage.current;
      if (el && st) {
        const vh = window.innerHeight;
        const doc = Math.max(1, document.documentElement.scrollHeight - vh);
        const p = Math.min(1, Math.max(0, window.scrollY / doc));
        const top = 84, bottom = 130;                         // keep clear of navbar + WhatsApp button
        const scale = window.innerWidth < 640 ? 0.72 : 0.95;
        const hh = H * scale;
        ty = top + p * (vh - top - bottom - hh);
        y += (ty - y) * 0.09;
        const sv = window.scrollY - lastSY; lastSY = window.scrollY;
        vel += (sv - vel) * 0.2;
        const moving = Math.abs(vel) > 0.6;
        if (moving !== walking.current) { walking.current = moving; el.dataset.walk = moving ? "1" : "0"; }
        sway = Math.sin((now - t0) / 900) * 12;
        const lean = Math.max(-1, Math.min(1, vel * 0.05)) * -16;
        el.style.transform = `translate3d(0, ${y}px, 0) scale(${scale})`;
        st.style.transform = `rotateY(${sway}deg) rotateZ(${lean * 0.4}deg) rotateX(${lean}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const hi = setTimeout(() => setSay("Hi! Click me 👆"), 3500);
    const bye = setTimeout(() => setSay(s => (s === "Hi! Click me 👆" ? null : s)), 9000);
    return () => { cancelAnimationFrame(raf); clearTimeout(hi); clearTimeout(bye); };
  }, []);

  const explode = () => {
    if (busy.current) return;
    busy.current = true;
    const f: Record<string, string> = {};
    PARTS.forEach(p => {
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 170;
      f[p.id] = `translate3d(${Math.cos(a) * d}px, ${Math.sin(a) * d * 0.8 - 30}px, ${60 + Math.random() * 140}px) rotate(${(Math.random() - 0.5) * 720}deg) scale(${0.8 + Math.random() * 0.5})`;
    });
    fly.current = f;
    setSay("BOOM! 💥");
    setBoom(true);
    setTimeout(() => setSay("Rebuilding…"), 900);
    setTimeout(() => { setBoom(false); setSay(null); }, 2300);
    setTimeout(() => { setSay("I'm back 😎"); busy.current = false; }, 3200);
    setTimeout(() => setSay(null), 5200);
  };

  const sparks = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.4, d = 70 + Math.random() * 120;
    return { dx: Math.cos(a) * d, dy: Math.sin(a) * d, s: 2 + Math.random() * 4, dl: Math.random() * 0.12 };
  });

  return (
    <div
      ref={wrap}
      data-walk="0"
      className="nrg"
      style={{
        position: "fixed", right: 10, top: 0, width: W, height: H, zIndex: 55,
        transformOrigin: "100% 0", willChange: "transform", perspective: 520,
        pointerEvents: "none",
      }}
    >
      {/* speech bubble */}
      {say && (
        <div className="nrg-say" style={{
          position: "absolute", right: W + 6, top: 14, whiteSpace: "nowrap",
          background: "rgba(255,255,255,.96)", color: "#111", fontSize: 12, fontWeight: 700,
          padding: "7px 12px", borderRadius: 14, boxShadow: "0 6px 24px rgba(0,0,0,.45)",
          pointerEvents: "none",
        }}>
          {say}
          <span style={{ position: "absolute", right: -5, top: 12, width: 10, height: 10, background: "inherit", transform: "rotate(45deg)" }} />
        </div>
      )}

      {/* ground glow */}
      <div style={{
        position: "absolute", left: 8, right: 8, bottom: -10, height: 10, borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(255,255,255,.35), transparent 70%)",
        opacity: boom ? 0 : 1, transition: "opacity .3s", filter: "blur(2px)",
      }} />

      <button
        aria-label="NIOLLA robot — click me"
        onClick={explode}
        style={{
          all: "unset", position: "absolute", inset: 0, cursor: "pointer", pointerEvents: "auto",
        }}
      >
        <div ref={stage} style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transition: "transform .12s linear" }}>
          <div className="nrg-float" style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
            {PARTS.map(p => (
              <div
                key={p.id}
                className={`nrg-p nrg-${p.id}`}
                style={{
                  position: "absolute", ...p.box, ...kindStyle(p.kind),
                  transformStyle: "preserve-3d",
                  transform: boom ? fly.current[p.id] : `translateZ(${p.z}px)`,
                  opacity: boom ? 0.0 : 1,
                  transition: boom
                    ? "transform .9s cubic-bezier(.12,.8,.3,1), opacity .9s ease-in .35s"
                    : "transform .85s cubic-bezier(.34,1.56,.64,1), opacity .35s ease-out",
                  border: p.kind === "dark" ? undefined : "1px solid rgba(255,255,255,.45)",
                }}
              >
                {p.id === "head" && (
                  <div style={{
                    position: "absolute", left: 6, top: 8, right: 6, height: 17, borderRadius: 9,
                    background: "linear-gradient(180deg,#0b0d12,#1b2030)", boxShadow: "inset 0 0 8px rgba(120,190,255,.35)",
                  }}>
                    <i className="nrg-eye" style={{ left: 7 }} />
                    <i className="nrg-eye" style={{ right: 7 }} />
                  </div>
                )}
                {p.id === "head" && (
                  <div style={{ position: "absolute", left: 17, right: 17, bottom: 5, height: 3, borderRadius: 2, background: "rgba(0,0,0,.28)" }} />
                )}
                {p.id === "torso" && (
                  <>
                    <div className="nrg-core" style={{
                      position: "absolute", left: "50%", top: 9, width: 14, height: 14, marginLeft: -7, borderRadius: "50%",
                      background: "radial-gradient(circle at 40% 35%,#fff,#9fd8ff 55%,#3b8dff)",
                    }} />
                    <div style={{ position: "absolute", left: 7, right: 7, bottom: 8, height: 4, borderRadius: 2, background: "rgba(0,0,0,.3)" }} />
                  </>
                )}
                {(p.id === "leg-l" || p.id === "leg-r") && (
                  <div style={{ position: "absolute", left: -3, right: -3, bottom: -3, height: 8, borderRadius: "4px 4px 7px 7px", background: "linear-gradient(160deg,#fff,#7b808c)" }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* sparks */}
        {boom && sparks.map((s, i) => (
          <span key={i} className="nrg-spark" style={{
            position: "absolute", left: W / 2, top: H / 2, width: s.s, height: s.s, borderRadius: "50%",
            background: i % 3 ? "#fff" : "#9fd8ff", boxShadow: "0 0 8px 2px rgba(160,215,255,.9)",
            ["--dx" as string]: `${s.dx}px`, ["--dy" as string]: `${s.dy}px`, animationDelay: `${s.dl}s`,
          }} />
        ))}
      </button>

      <style>{`
        .nrg-eye { position:absolute; top:4px; width:7px; height:9px; border-radius:4px;
          background:#bfe6ff; box-shadow:0 0 8px 2px rgba(150,210,255,.95); animation: nrgBlink 4.2s infinite; }
        .nrg-core { animation: nrgCore 2s ease-in-out infinite; box-shadow:0 0 14px 4px rgba(130,200,255,.8); }
        .nrg-float { animation: nrgFloat 3.2s ease-in-out infinite; }
        .nrg-spark { animation: nrgSpark .95s cubic-bezier(.1,.7,.3,1) forwards; }
        .nrg-say { animation: nrgPop .35s cubic-bezier(.34,1.56,.64,1); }
        .nrg-arm-l, .nrg-arm-r, .nrg-leg-l, .nrg-leg-r { transform-origin: 50% 8%; }
        .nrg[data-walk="1"] .nrg-arm-l { animation: nrgSwingA .5s ease-in-out infinite; }
        .nrg[data-walk="1"] .nrg-arm-r { animation: nrgSwingB .5s ease-in-out infinite; }
        .nrg[data-walk="1"] .nrg-leg-l { animation: nrgSwingB .5s ease-in-out infinite; }
        .nrg[data-walk="1"] .nrg-leg-r { animation: nrgSwingA .5s ease-in-out infinite; }
        @keyframes nrgFloat { 0%,100%{ transform: translateY(0) } 50%{ transform: translateY(-5px) } }
        @keyframes nrgBlink { 0%,92%,100%{ transform: scaleY(1) } 95%{ transform: scaleY(.1) } }
        @keyframes nrgCore  { 0%,100%{ opacity:.8 } 50%{ opacity:1 } }
        @keyframes nrgSwingA{ 0%,100%{ rotate: 24deg } 50%{ rotate: -24deg } }
        @keyframes nrgSwingB{ 0%,100%{ rotate: -24deg } 50%{ rotate: 24deg } }
        @keyframes nrgSpark { 0%{ transform: translate(-50%,-50%) scale(1); opacity:1 } 100%{ transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(.2); opacity:0 } }
        @keyframes nrgPop   { from{ transform: scale(.6); opacity:0 } to{ transform: scale(1); opacity:1 } }
        @media (prefers-reduced-motion: reduce) { .nrg-float,.nrg-eye,.nrg-core{ animation:none !important } }
      `}</style>
    </div>
  );
}
