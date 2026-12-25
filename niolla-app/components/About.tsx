"use client";
import { useRef, useEffect, useState } from "react";
import Reveal from "./Reveal";
import { SectionLabel } from "./Services";

/* ── leader data ─────────────────────────────────────────────────── */
const LEADERS = {
  ceo: {
    name: "Hemaka Kalupahana", role: "Chief Executive Officer",
    company: "NIOLLA", node: "OVERSEER // CODE-01",
    status: "COGNITIVE SYNC: 100.00%", image: "/001.png",
  },
  cto: {
    name: "Sathira Sathsara", role: "Chief Technology Officer",
    company: "NIOLLABS", node: "NIOLLABS // NODE-A",
    status: "CORE OPERATIONAL: ACTIVE", image: "/002.png",
  },
  vp: {
    name: "Kalana Manupiya", role: "Vice President",
    company: "NIOLLABS", node: "NIOLLABS // NODE-B",
    status: "OPTIMAL DEVELOPMENT VECTOR", image: "/003.png",
  },
  cpo: {
    name: "Thejana Jayalath", role: "Chief Product Officer",
    company: "NIOLLANEXA", node: "NIOLLANEXA // NODE-A",
    status: "PRODUCT MATRIX STATUS: STABLE", image: "/004.png",
  },
};

type LeaderKey = keyof typeof LEADERS;
type LeaderData = typeof LEADERS[LeaderKey];

/* ── Niolla diamond logo geometry — pure math, no Canvas API ─────── */
// nx, ny are normalised coords: outer diamond tip = ±1.0
function isInNiollaLogo(nx: number, ny: number): boolean {
  const d = Math.abs(nx) + Math.abs(ny); // L1 / diamond distance

  // ── Outer thick diamond ring ──────────────────────────────────────
  if (d >= 0.68 && d <= 1.02) {
    // Horizontal notches cut the ring at the left/right tips
    if (Math.abs(ny) < 0.075 && Math.abs(nx) > 0.62) return false;
    return true;
  }

  // ── Inner concentric diamond ring ─────────────────────────────────
  if (d >= 0.38 && d <= 0.54) return true;

  // ── Small solid center diamond ────────────────────────────────────
  if (d <= 0.185) return true;

  return false;
}

/* ── Pre-compute dot positions at module load (runs once) ─────────── */
const LOGO_DOTS: { rx: number; ry: number }[] = (() => {
  const dots: { rx: number; ry: number }[] = [];
  const R    = 270;   // outer diamond half-size in pixels
  const step = 0.052; // normalised step → ~14 px physical gap between dots
  for (let ny = -1.05; ny <= 1.05; ny += step)
    for (let nx = -1.05; nx <= 1.05; nx += step)
      if (isInNiollaLogo(nx, ny))
        dots.push({ rx: nx * R, ry: ny * R });
  return dots;
})();

/* ── Scatter → logo → scatter animation canvas ───────────────────── */
function ParticleBg() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d")!;

    let W = 0, H = 0, raf = 0;

    // ── Per-particle state ──────────────────────────────────────────
    interface P {
      angle: number; radius: number; speed: number; drift: number;
      tx: number; ty: number;
    }
    let pts: P[] = [];

    const initPts = () => {
      pts = LOGO_DOTS.map(dot => ({
        angle:  Math.random() * Math.PI * 2,
        radius: 100 + Math.random() * Math.max(W, H) * 0.52,
        speed:  0.012 + Math.random() * 0.022,   // 4× faster — clearly visible orbiting
        drift:  (Math.random() - 0.5) * H * 0.75,
        tx: dot.rx,
        ty: dot.ry,
      }));
    };

    const resize = () => {
      W = cv.offsetWidth; H = cv.offsetHeight;
      cv.width = W; cv.height = H;
      initPts();
    };
    const ro = new ResizeObserver(resize); ro.observe(cv); resize();

    // ── Convergence state machine ───────────────────────────────────
    let cw   = 1.0;          // 0 = scattered, 1 = logo formed
    let ct   = 1.0;          // target
    let last = Date.now();

    const LOGO_MS    = 3500;  // ms hold logo
    const SCATTER_MS = 4500;  // ms scattered
    const LERP       = 0.022; // faster transitions (~45 frames)

    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      const cx = W / 2, cy = H / 2;
      const now = Date.now();

      // State cycling
      if (ct === 1.0 && now - last > LOGO_MS)    { ct = 0.0; last = now; }
      if (ct === 0.0 && now - last > SCATTER_MS)  { ct = 1.0; last = now; }

      // Smooth lerp
      cw = ct > cw ? Math.min(1.0, cw + LERP) : Math.max(0.0, cw - LERP);

      // ── Breathing pulse when fully formed ──────────────────────
      const pulse  = now * 0.0018;
      const breath = cw > 0.85 ? 0.78 + Math.sin(pulse) * 0.16 : 1.0;

      // Opacity: faint when scattered, bright + breathing when formed
      const op = cw < 0.45
        ? 0.08 + (1 - cw) * 0.10              // scattered: 0.08 → 0.18
        : Math.min(0.92, cw * 0.90 * breath); // converging/formed

      // Size: small scattered, large + pulsing formed
      const sz = cw > 0.85
        ? 1.85 + Math.sin(pulse * 1.25) * 0.38  // 1.47 → 2.23, breathing
        : 0.85 + cw * 1.45;                      // 0.85 → 2.30

      const glow = cw > 0.60;
      if (glow) { ctx.shadowBlur = 12; ctx.shadowColor = "rgba(255,255,255,0.60)"; }
      else       { ctx.shadowBlur = 0; }

      ctx.fillStyle = `rgba(255,255,255,${op.toFixed(3)})`;
      ctx.beginPath();

      for (const p of pts) {
        // Freeze orbit rotation once nearly converged — stops jitter at the target
        if (cw < 0.88) p.angle += p.speed;

        // Orbit position (scatter state)
        const ox = Math.cos(p.angle) * p.radius;
        const oy = p.drift + Math.sin(p.angle * 1.35) * p.radius * 0.14;

        // Quadratic blend: orbit influence drops as (1-cw)² so it vanishes
        // smoothly near cw=1 even at large orbit radii — eliminates jitter
        const blend = (1 - cw) * (1 - cw);
        const lx = ox * blend + p.tx * cw;
        const ly = oy * blend + p.ty * cw;

        const px = cx + lx, py = cy + ly;
        if (px < -80 || px > W + 80 || py < -80 || py > H + 80) continue;

        ctx.moveTo(px + sz, py);
        ctx.arc(px, py, sz, 0, Math.PI * 2);
      }

      ctx.fill();
      ctx.shadowBlur = 0;

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return <canvas ref={ref} style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }} />;
}

/* ── HUD card ────────────────────────────────────────────────────── */
function HUDCard({
  person, avatarSize = 78,
}: { person: LeaderData; avatarSize?: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hov, setHov] = useState(false);

  const onMove = (e: React.MouseEvent) => {
    const r = cardRef.current?.getBoundingClientRect(); if (!r) return;
    cardRef.current!.style.setProperty("--mx", `${e.clientX-r.left}px`);
    cardRef.current!.style.setProperty("--my", `${e.clientY-r.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onMouseMove={onMove}
      style={{
        position: "relative", overflow: "hidden",
        background: hov ? "rgba(22,22,24,0.90)" : "rgba(12,12,14,0.84)",
        border: `1px solid rgba(255,255,255,${hov ? .18 : .07})`,
        padding: "22px 24px",
        transition: "background .3s, border-color .3s, box-shadow .3s",
        boxShadow: hov
          ? "0 15px 40px rgba(0,0,0,.80), 0 0 20px rgba(255,255,255,.04), inset 0 0 10px rgba(255,255,255,.02)"
          : "0 8px 28px rgba(0,0,0,.65)",
        cursor: "default",
      }}
    >
      {/* mouse-tracked inner glow */}
      <div style={{
        position:"absolute", inset:0, pointerEvents:"none",
        background:"radial-gradient(600px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,.042), transparent 45%)",
      }} />

      {/* HUD corner notches */}
      {(["tl","tr","bl","br"] as const).map(p => (
        <div key={p} style={{
          position:"absolute", width:5, height:5, zIndex:2,
          top:    p.startsWith("t") ? 5 : undefined,
          bottom: p.startsWith("b") ? 5 : undefined,
          left:   p.endsWith("l")   ? 5 : undefined,
          right:  p.endsWith("r")   ? 5 : undefined,
          borderTop:    p.startsWith("t") ? `1px solid rgba(255,255,255,${hov?.45:.15})` : undefined,
          borderBottom: p.startsWith("b") ? `1px solid rgba(255,255,255,${hov?.45:.15})` : undefined,
          borderLeft:   p.endsWith("l")   ? `1px solid rgba(255,255,255,${hov?.45:.15})` : undefined,
          borderRight:  p.endsWith("r")   ? `1px solid rgba(255,255,255,${hov?.45:.15})` : undefined,
          transition:"border-color .3s", pointerEvents:"none",
        }} />
      ))}

      {/* inner layout */}
      <div style={{ display:"flex", alignItems:"center", gap:22, position:"relative", zIndex:1 }}>

        {/* square avatar */}
        <div style={{ flexShrink:0 }}>
          <div style={{
            width:avatarSize, height:avatarSize,
            border:"1px solid rgba(255,255,255,.13)",
            background:"#09090a", overflow:"hidden", position:"relative",
            boxShadow:"inset 0 0 14px rgba(255,255,255,.09), 0 0 8px rgba(255,255,255,.03)",
          }}>
            <img src={person.image} alt={person.name} style={{
              width:"100%", height:"100%", objectFit:"cover", display:"block",
              filter:`grayscale(1) contrast(1.15) brightness(${hov?.96:.88})`,
              transform: hov ? "scale(1.05)" : "scale(1)",
              transition:"filter .5s, transform .6s cubic-bezier(.16,1,.3,1)",
            }} />
            {/* scanner beam */}
            <div style={{
              position:"absolute", top:0, left:0, width:"100%", height:"100%",
              background:"linear-gradient(180deg, transparent 0%, rgba(255,255,255,.09) 50%, transparent 100%)",
              animation:"scannerBeam 4.5s linear infinite", pointerEvents:"none",
            }} />
          </div>
        </div>

        {/* text info */}
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{
            fontFamily:"var(--font-outfit)", fontSize:7.5, letterSpacing:".2em",
            textTransform:"uppercase", color:"rgba(255,255,255,.28)", marginBottom:4,
          }}>
            {person.node}
          </div>
          <div style={{
            fontFamily:"var(--font-outfit)", fontWeight:800,
            fontSize: avatarSize >= 100 ? 20 : avatarSize >= 85 ? 17 : avatarSize >= 70 ? 15 : 13,
            letterSpacing:".03em", color:"#fff", lineHeight:1.1, marginBottom:3,
          }}>
            {person.name.toUpperCase()}
          </div>
          <div style={{
            fontFamily:"var(--font-outfit)", fontSize:7.5, letterSpacing:".24em",
            textTransform:"uppercase", color:"#52525b", marginBottom:9,
          }}>
            {person.role}
          </div>
          <div style={{
            display:"flex", alignItems:"center", gap:7,
            paddingTop:7, borderTop:"1px solid rgba(255,255,255,.04)",
          }}>
            <div style={{
              width:4, height:4, background:"#fff", flexShrink:0,
              boxShadow:"0 0 5px #fff", animation:"statusPulse 1.8s ease-in-out infinite",
            }} />
            <span style={{
              fontFamily:"var(--font-outfit)", fontSize:7, letterSpacing:".13em",
              color:"#52525b", textTransform:"uppercase",
            }}>
              {person.status}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── CEO → branches connector ────────────────────────────────────── */
function BranchConnector() {
  const CX=340, MY=28, LX=170, RX=510, BY=72;
  const pL=`M${CX},0 L${CX},${MY} L${LX},${MY} L${LX},${BY}`;
  const pR=`M${CX},0 L${CX},${MY} L${RX},${MY} L${RX},${BY}`;
  return (
    <svg viewBox="0 0 680 72" preserveAspectRatio="none"
      style={{ width:"100%", maxWidth:720, height:72, display:"block", overflow:"visible" }}>
      <defs>
        <filter id="bcGlow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="1.8" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <path d={pL} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="5,5"/>
      <path d={pL} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1"
        strokeDasharray="5,5" filter="url(#bcGlow)"
        style={{ animation:"dashFlow 2.0s linear infinite" }}/>
      <path d={pR} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="5,5"/>
      <path d={pR} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1"
        strokeDasharray="5,5" filter="url(#bcGlow)"
        style={{ animation:"dashFlow 2.0s linear infinite reverse" }}/>
      {/* node dots */}
      <circle cx={CX} cy={0} r={4} fill="rgba(255,255,255,.15)" filter="url(#bcGlow)">
        <animate attributeName="r" values="3;7;3" dur="2.4s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values=".7;.15;.7" dur="2.4s" repeatCount="indefinite"/>
      </circle>
      <circle cx={CX} cy={0} r={2.5} fill="#fff" filter="url(#bcGlow)"/>
      <circle cx={LX} cy={BY} r={3} fill="rgba(255,255,255,.55)" filter="url(#bcGlow)"/>
      <circle cx={RX} cy={BY} r={3} fill="rgba(255,255,255,.55)" filter="url(#bcGlow)"/>
    </svg>
  );
}

/* ── CTO → VP vertical connector ────────────────────────────────── */
function VPConnector() {
  const path = "M18,0 L18,48";
  return (
    <svg viewBox="0 0 36 48" style={{ width:36, height:48, display:"block", overflow:"visible" }}>
      <defs>
        <filter id="vpGlow" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="1.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <line x1="18" y1="0" x2="18" y2="48" stroke="rgba(255,255,255,.06)" strokeWidth="1" strokeDasharray="5,4"/>
      <line x1="18" y1="0" x2="18" y2="48" stroke="rgba(255,255,255,.45)" strokeWidth="1"
        strokeDasharray="5,4" filter="url(#vpGlow)"
        style={{ animation:"dashFlow 1.6s linear infinite" }}/>
      {[0,.5].map((d,i) => (
        <circle key={i} r="2.5" fill="rgba(255,255,255,.80)" filter="url(#vpGlow)">
          <animateMotion dur="1.4s" repeatCount="indefinite" begin={`${d}s`} path={path}/>
          <animate attributeName="opacity" values="0;.9;0" dur="1.4s" repeatCount="indefinite" begin={`${d}s`}/>
        </circle>
      ))}
    </svg>
  );
}

/* ── branch label ────────────────────────────────────────────────── */
function BranchLabel({ label, count, align="left" }: { label:string; count:string; align?:"left"|"right" }) {
  return (
    <div style={{
      display:"flex", alignItems:"center", justifyContent: align==="right" ? "flex-end" : "flex-start",
      gap:10, marginBottom:18, opacity:.75,
    }}>
      {align==="right" && <div style={{ height:1, flex:1, background:"linear-gradient(270deg,rgba(255,255,255,.22),transparent)" }}/>}
      <span style={{
        fontFamily:"var(--font-outfit)", fontSize:10, letterSpacing:"0.35em",
        textTransform:"uppercase", color:"#fff", fontWeight:500,
      }}>{label}</span>
      <span style={{
        fontFamily:"var(--font-outfit)", fontSize:7, letterSpacing:"0.15em",
        color:"#52525b", padding:"2px 7px",
        background:"rgba(255,255,255,.025)", border:"1px solid rgba(255,255,255,.05)",
      }}>{count}</span>
      {align==="left" && <div style={{ height:1, flex:1, background:"linear-gradient(90deg,rgba(255,255,255,.22),transparent)" }}/>}
    </div>
  );
}

/* ── Section ─────────────────────────────────────────────────────── */
export default function About() {
  return (
    <section
      id="about"
      style={{
        position:"relative", zIndex:1,
        background:"rgba(3,3,3,0.40)",
        padding:"clamp(80px,10vw,130px) clamp(20px,5vw,60px)",
        overflow:"hidden",
      }}
    >
      <ParticleBg />

      {/* HUD frame corners */}
      {(["tl","tr","bl","br"] as const).map(p => (
        <div key={p} style={{
          position:"absolute", width:16, height:16, zIndex:2,
          top:    p.startsWith("t") ? 20 : undefined,
          bottom: p.startsWith("b") ? 20 : undefined,
          left:   p.endsWith("l")   ? 20 : undefined,
          right:  p.endsWith("r")   ? 20 : undefined,
          borderTop:    p.startsWith("t") ? "1px solid rgba(255,255,255,.10)" : undefined,
          borderBottom: p.startsWith("b") ? "1px solid rgba(255,255,255,.10)" : undefined,
          borderLeft:   p.endsWith("l")   ? "1px solid rgba(255,255,255,.10)" : undefined,
          borderRight:  p.endsWith("r")   ? "1px solid rgba(255,255,255,.10)" : undefined,
          pointerEvents:"none",
        }} />
      ))}

      {/* HUD title bar */}
      <div style={{
        position:"absolute", top:22, left:"50%", transform:"translateX(-50%)",
        fontFamily:"var(--font-outfit)", fontSize:8, letterSpacing:"0.38em",
        color:"#52525b", textTransform:"uppercase", pointerEvents:"none", zIndex:2,
      }}>
        NIOLLA CORP v2.09 // HIERARCHY MATRIX
      </div>

      <div style={{ maxWidth:"min(1100px,100%)", margin:"0 auto", position:"relative", zIndex:1 }}>

        {/* section header */}
        <Reveal direction="clip">
          <div style={{ textAlign:"center", marginBottom:"clamp(44px,6vw,72px)" }}>
            <SectionLabel label="Leadership" />
            <h2 style={{
              fontFamily:"var(--font-outfit)",
              fontSize:"clamp(28px,4vw,52px)", fontWeight:900,
              color:"#fff", letterSpacing:-2, lineHeight:1.08, marginBottom:14,
            }}>
              The Minds Behind{" "}
              <span style={{ color:"var(--accent)" }}>NIOLLA</span>
            </h2>
            <p style={{ fontSize:14, color:"#52525b", lineHeight:1.80, maxWidth:440, margin:"0 auto" }}>
              A growing team of skilled professionals with deep experience in finance,
              e-commerce, insurance and management systems — building software that
              businesses rely on.
            </p>
          </div>
        </Reveal>

        {/* hierarchy */}
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>

          {/* CEO */}
          <Reveal direction="up" delay={0.05}>
            <div style={{ width:"clamp(min(420px,92vw),56vw,640px)" }}>
              <HUDCard person={LEADERS.ceo} avatarSize={130} />
            </div>
          </Reveal>

          {/* branch connector */}
          <BranchConnector />

          {/* two branches */}
          <div
            className="about-branches"
            style={{
              display:"flex", gap:"clamp(16px,4vw,60px)",
              width:"100%", maxWidth:920, justifyContent:"center", alignItems:"flex-start",
            }}
          >
            {/* NIOLLABS — left */}
            <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center" }}>
              <div style={{ width:"100%" }}>
                <BranchLabel label="NIOLLABS" count="02 NODES" />
              </div>
              <Reveal direction="up" delay={0.15} style={{ width:"100%" }}>
                <HUDCard person={LEADERS.cto} avatarSize={96} />
              </Reveal>
              <VPConnector />
              <Reveal direction="up" delay={0.25} style={{ width:"100%" }}>
                <HUDCard person={LEADERS.vp} avatarSize={84} />
              </Reveal>
            </div>

            {/* divider */}
            <div style={{
              width:1, alignSelf:"stretch", marginTop:42,
              background:"linear-gradient(to bottom, transparent, rgba(255,255,255,.06) 25%, rgba(255,255,255,.06) 75%, transparent)",
            }} />

            {/* NIOLLANEXA — right */}
            <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center" }}>
              <div style={{ width:"100%" }}>
                <BranchLabel label="NIOLLANEXA" count="01 NODE" align="right" />
              </div>
              <Reveal direction="up" delay={0.20} style={{ width:"100%" }}>
                <HUDCard person={LEADERS.cpo} avatarSize={96} />
              </Reveal>
            </div>
          </div>
        </div>

        {/* company legend */}
        <Reveal direction="up" delay={0.35}>
          <div style={{
            display:"flex", justifyContent:"center",
            flexWrap:"wrap", gap:10,
            marginTop:"clamp(36px,5vw,64px)",
          }}>
            {[
              { label:"NIOLLA · Parent Company",  dot:"#fff"     },
              { label:"NIOLLABS · Technology",    dot:"#a0a0a0"  },
              { label:"NIOLLANEXA · Operations",  dot:"#606060"  },
            ].map(({ label, dot }) => (
              <div key={label} style={{
                display:"flex", alignItems:"center", gap:8,
                background:"rgba(255,255,255,.03)",
                border:"1px solid rgba(255,255,255,.06)",
                padding:"7px 16px",
                fontSize:9, color:"rgba(255,255,255,.35)",
                letterSpacing:".06em", fontFamily:"var(--font-outfit)", textTransform:"uppercase",
              }}>
                <span style={{ width:5, height:5, background:dot, flexShrink:0 }} />
                {label}
              </div>
            ))}
          </div>
        </Reveal>

      </div>

      <style>{`
        @keyframes scannerBeam {
          0%   { transform: translateY(-100%); }
          100% { transform: translateY(100%);  }
        }
        @keyframes statusPulse {
          0%,100% { opacity:.4; }
          50%     { opacity:1.0; }
        }
        @keyframes dashFlow {
          from { stroke-dashoffset:0; }
          to   { stroke-dashoffset:-20; }
        }
        @media (max-width: 600px) {
          .about-branches { flex-direction: column !important; align-items: center !important; gap: 20px !important; }
          .about-branches > div:nth-child(2) { display: none; }
          .about-branches > div:first-child,
          .about-branches > div:last-child { width: 100% !important; max-width: min(420px, 92vw); }
        }
      `}</style>
    </section>
  );
}
