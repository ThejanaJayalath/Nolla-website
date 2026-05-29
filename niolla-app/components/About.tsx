"use client";
import { useRef, useState, useEffect } from "react";
import Reveal from "./Reveal";
import { SectionLabel } from "./Services";

/* ────────────────────────────────────────────────────────────────
   Team data — add `image: "/team/name.jpg"` when photos are ready
   ──────────────────────────────────────────────────────────────── */
interface Member {
  id: string; initials: string; name: string;
  role: string; badge: string; rgb: string;
  company: string; companyRgb: string; image?: string;
}

const M: Record<string, Member> = {
  ceo: {
    id: "ceo", initials: "HK", name: "Hemaka Kalupahana",
    role: "Chief Executive Officer", badge: "CEO",
    rgb: "0,180,255", company: "NIOLLA", companyRgb: "0,180,255",
  },
  cto: {
    id: "cto", initials: "SS", name: "Sathira Sathsara",
    role: "Chief Technology Officer", badge: "CTO",
    rgb: "124,58,237", company: "NIOLLABS", companyRgb: "124,58,237",
  },
  vp: {
    id: "vp", initials: "KM", name: "Kalana Manupiya",
    role: "Vice President", badge: "VP",
    rgb: "124,58,237", company: "NIOLLABS", companyRgb: "124,58,237",
  },
  cpo: {
    id: "cpo", initials: "TJ", name: "Thejana Jayalath",
    role: "Chief Product Officer", badge: "CPO",
    rgb: "236,72,153", company: "NIOLLANEXA", companyRgb: "236,72,153",
  },
};

/* ────────────────────────────────────────────────────────────────
   Particle canvas — drifting dot-field + 3 colored nebula orbs
   ──────────────────────────────────────────────────────────────── */
function ParticleBg() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;

    interface Dot { x: number; y: number; vx: number; vy: number; r: number; ph: number; }
    let dots: Dot[] = [];

    const ORBS = [
      { rx: 0.50, ry: 0.15, rgb: "0,180,255",  op: 0.060 },
      { rx: 0.20, ry: 0.75, rgb: "124,58,237", op: 0.055 },
      { rx: 0.80, ry: 0.75, rgb: "236,72,153", op: 0.055 },
    ];

    const init = (W: number, H: number) => {
      dots = Array.from({ length: 500 }, () => ({
        x:  Math.random() * W,
        y:  Math.random() * H,
        vx: (Math.random() - 0.5) * 0.17,
        vy: (Math.random() - 0.5) * 0.17,
        r:  0.45 + Math.random() * 1.05,
        ph: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      cv.width  = cv.offsetWidth;
      cv.height = cv.offsetHeight;
      init(cv.width, cv.height);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    let raf: number, t = 0;

    const draw = () => {
      t += 0.007;
      const W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);

      /* Ambient colored nebula orbs */
      for (const o of ORBS) {
        const pulse = 0.86 + Math.sin(t * 0.32 + o.rx * 8) * 0.14;
        const R = Math.min(W, H) * 0.30 * pulse;
        const cx = o.rx * W, cy = o.ry * H;
        const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        grd.addColorStop(0,   `rgba(${o.rgb},${o.op})`);
        grd.addColorStop(0.4, `rgba(${o.rgb},${o.op * 0.45})`);
        grd.addColorStop(1,   "transparent");
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();
      }

      /* Drifting micro-dots */
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0) d.x = W; else if (d.x > W) d.x = 0;
        if (d.y < 0) d.y = H; else if (d.y > H) d.y = 0;
        const bri = 0.05 + Math.abs(Math.sin(t * 0.14 + d.ph)) * 0.11;
        ctx.globalAlpha = bri;
        ctx.fillStyle = "#b8d0ff";
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <canvas
      ref={ref}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    />
  );
}

/* ────────────────────────────────────────────────────────────────
   Avatar orbit — 3 spinning rings + scan line + glow pulse
   ──────────────────────────────────────────────────────────────── */
function AvatarOrbit({ m, D, hovered }: { m: Member; D: number; hovered: boolean }) {
  const { rgb, image, initials, name } = m;

  /* Ring speed changes on hover via animation property rebuild */
  const ringA = `aboutCW ${hovered ? "2.2s" : "8s"} linear infinite`;
  const ringB = `aboutCCW ${hovered ? "3.6s" : "11s"} linear infinite`;
  const ringC = `aboutCW ${hovered ? "5.5s" : "18s"} linear infinite`;

  return (
    <div style={{ position: "relative", width: D, height: D, flexShrink: 0 }}>

      {/* Ring C — outermost, very slow */}
      <div style={{
        position: "absolute", inset: -20, borderRadius: "50%",
        border: "0.5px solid transparent",
        borderTopColor: `rgba(${rgb},0.42)`,
        borderRightColor: `rgba(${rgb},0.08)`,
        animation: ringC,
        willChange: "transform",
      }} />

      {/* Ring B — middle, CCW */}
      <div style={{
        position: "absolute", inset: -11, borderRadius: "50%",
        border: "1px solid transparent",
        borderRightColor: `rgba(${rgb},0.78)`,
        borderBottomColor: `rgba(${rgb},0.12)`,
        animation: ringB,
        willChange: "transform",
      }} />

      {/* Ring A — innermost, fastest CW */}
      <div style={{
        position: "absolute", inset: -5, borderRadius: "50%",
        border: "1.5px solid transparent",
        borderTopColor: `rgba(${rgb},0.94)`,
        borderLeftColor: `rgba(${rgb},0.18)`,
        animation: ringA,
        willChange: "transform",
      }} />

      {/* Ambient glow pulse */}
      <div style={{
        position: "absolute", inset: -28, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(${rgb},${hovered ? 0.24 : 0.11}) 0%, transparent 65%)`,
        animation: "aboutGlowPulse 3.2s ease-in-out infinite",
        transition: "background 0.40s",
        pointerEvents: "none",
      }} />

      {/* Cardinal tick marks (8 dots on the outer ring path) */}
      <svg
        width={D + 40} height={D + 40}
        viewBox={`0 0 ${D + 40} ${D + 40}`}
        style={{ position: "absolute", top: -20, left: -20, pointerEvents: "none" }}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
          const rad = (deg - 90) * (Math.PI / 180);
          const r   = (D / 2) + 18;
          const cx  = (D / 2) + 20 + Math.cos(rad) * r;
          const cy  = (D / 2) + 20 + Math.sin(rad) * r;
          const big = idx % 2 === 0;
          return (
            <circle key={deg} cx={cx} cy={cy} r={big ? 2.2 : 1.2}
              fill={`rgba(${rgb},${big ? 0.72 : 0.28})`}
              style={{ filter: big ? `drop-shadow(0 0 3px rgba(${rgb},0.7))` : "none" }}
            />
          );
        })}
      </svg>

      {/* Avatar circle */}
      <div style={{
        position: "absolute", inset: 0, borderRadius: "50%",
        background: image
          ? "transparent"
          : `linear-gradient(145deg, rgba(${rgb},0.30) 0%, rgba(2,4,16,0.96) 70%)`,
        border: `2px solid rgba(${rgb},${hovered ? 0.60 : 0.30})`,
        display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden", zIndex: 2,
        boxShadow: [
          `inset 0 0 ${hovered ? 36 : 18}px rgba(${rgb},${hovered ? 0.42 : 0.20})`,
          `0 0 ${hovered ? 32 : 14}px rgba(${rgb},${hovered ? 0.38 : 0.14})`,
        ].join(","),
        transition: "box-shadow 0.38s, border-color 0.38s",
      }}>
        {image ? (
          <img src={image} alt={name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <span style={{
            fontFamily: "var(--font-outfit)", fontWeight: 900,
            fontSize: D * 0.265, color: "#fff",
            letterSpacing: -0.5, position: "relative", zIndex: 1, userSelect: "none",
          }}>
            {initials}
          </span>
        )}

        {/* Highlight sheen */}
        <div style={{
          position: "absolute", inset: 0, borderRadius: "50%",
          background: "radial-gradient(circle at 34% 22%, rgba(255,255,255,0.21) 0%, transparent 55%)",
          pointerEvents: "none", zIndex: 3,
        }} />

        {/* Scan line — clipped to circle by parent overflow:hidden */}
        <div style={{
          position: "absolute", left: 0, right: 0, height: 2, zIndex: 4,
          background: `linear-gradient(90deg, transparent, rgba(${rgb},0.72) 28%, rgba(${rgb},0.72) 72%, transparent)`,
          filter: "blur(0.6px)",
          boxShadow: `0 0 8px rgba(${rgb},0.55)`,
          animation: "aboutScan 3.0s ease-in-out infinite",
        }} />
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────
   Person card — 3-D tilt, glow, holographic glass
   ──────────────────────────────────────────────────────────────── */
function PersonCard({ m, avatarD = 84 }: { m: Member; avatarD?: number }) {
  const [hovered, setHovered] = useState(false);
  const [tilt,    setTilt]    = useState({ x: 0, y: 0 });
  const [spot,    setSpot]    = useState({ x: 50, y: 28 });
  const cardRef = useRef<HTMLDivElement>(null);
  const { rgb, companyRgb } = m;

  const onMove = (e: React.MouseEvent) => {
    const r = cardRef.current?.getBoundingClientRect();
    if (!r) return;
    const cx = (e.clientX - r.left) / r.width;
    const cy = (e.clientY - r.top)  / r.height;
    setTilt({ x: (cy - 0.5) * -14, y: (cx - 0.5) * 14 });
    setSpot({ x: cx * 100, y: cy * 100 });
  };

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); setSpot({ x: 50, y: 28 }); }}
      onMouseMove={onMove}
      style={{
        position: "relative", overflow: "hidden",
        display: "flex", flexDirection: "column", alignItems: "center",
        gap: 10, padding: "30px 24px 22px",
        borderRadius: 22,
        background: `linear-gradient(158deg, rgba(${rgb},0.11) 0%, rgba(2,5,18,0.90) 100%)`,
        border: `1px solid rgba(${rgb},${hovered ? 0.62 : 0.26})`,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        width: "100%",
        transform: hovered
          ? `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.045,1.045,1.045)`
          : "perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)",
        transition: hovered
          ? "transform 0.08s ease-out, border-color 0.28s, box-shadow 0.28s"
          : "transform 0.60s cubic-bezier(0.16,1,0.3,1), border-color 0.28s, box-shadow 0.28s",
        boxShadow: hovered
          ? `0 38px 90px rgba(0,0,0,0.92), 0 0 72px rgba(${rgb},0.20), inset 0 1px 0 rgba(${rgb},0.28)`
          : `0 18px 55px rgba(0,0,0,0.78), inset 0 1px 0 rgba(${rgb},0.12)`,
        cursor: "default",
        willChange: "transform",
      }}
    >
      {/* Top accent line */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 2, pointerEvents: "none",
        background: `linear-gradient(90deg, transparent, rgba(${rgb},0.96) 28%, rgba(${rgb},0.96) 72%, transparent)`,
        boxShadow: hovered ? `0 0 22px rgba(${rgb},0.78)` : `0 0 9px rgba(${rgb},0.32)`,
        transition: "box-shadow 0.28s",
      }} />

      {/* Mouse-tracked inner spotlight */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: `radial-gradient(circle at ${spot.x}% ${spot.y}%, rgba(${rgb},${hovered ? 0.11 : 0.04}) 0%, transparent 58%)`,
        transition: hovered ? "none" : "background 0.65s",
      }} />

      {/* Dot-grid overlay */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: `radial-gradient(rgba(${rgb},0.22) 1px, transparent 1px)`,
        backgroundSize: "22px 22px",
        opacity: hovered ? 0.52 : 0.18, transition: "opacity 0.32s",
      }} />

      {/* HUD corner brackets */}
      {(["tl", "tr", "bl", "br"] as const).map(pos => {
        const isTop    = pos.startsWith("t");
        const isLeft   = pos.endsWith("l");
        const op = hovered ? 0.80 : 0.28;
        return (
          <div key={pos} style={{
            position: "absolute",
            top:    isTop  ? 12 : undefined,
            bottom: !isTop ? 12 : undefined,
            left:   isLeft  ? 12 : undefined,
            right:  !isLeft ? 12 : undefined,
            width: 14, height: 14,
            borderTop:    isTop  ? `1.5px solid rgba(${rgb},${op})` : undefined,
            borderBottom: !isTop ? `1.5px solid rgba(${rgb},${op})` : undefined,
            borderLeft:   isLeft  ? `1.5px solid rgba(${rgb},${op})` : undefined,
            borderRight:  !isLeft ? `1.5px solid rgba(${rgb},${op})` : undefined,
            transition: "border-color 0.28s",
            pointerEvents: "none",
          }} />
        );
      })}

      {/* Company label */}
      <div style={{
        fontSize: 7, letterSpacing: "0.24em", textTransform: "uppercase",
        fontWeight: 800, color: `rgba(${companyRgb},0.90)`,
        background: `rgba(${companyRgb},0.10)`,
        border: `1px solid rgba(${companyRgb},0.32)`,
        borderRadius: 20, padding: "3px 12px",
        position: "relative", zIndex: 1,
      }}>
        {m.company}
      </div>

      {/* Avatar */}
      <div style={{ position: "relative", zIndex: 1, padding: "12px 0 4px" }}>
        <AvatarOrbit m={m} D={avatarD} hovered={hovered} />
      </div>

      {/* Badge */}
      <div style={{
        fontSize: 8, letterSpacing: "0.22em", textTransform: "uppercase",
        fontWeight: 800, color: `rgba(${rgb},0.96)`,
        background: `rgba(${rgb},0.14)`,
        border: `1px solid rgba(${rgb},0.34)`,
        borderRadius: 20, padding: "4px 16px",
        position: "relative", zIndex: 1,
      }}>
        {m.badge}
      </div>

      {/* Name */}
      <div style={{
        fontFamily: "var(--font-outfit)",
        fontSize: avatarD >= 100 ? 17 : avatarD >= 80 ? 14 : 12,
        fontWeight: 800, color: "#e8f4ff",
        textAlign: "center", letterSpacing: -0.3, lineHeight: 1.22,
        position: "relative", zIndex: 1,
      }}>
        {m.name}
      </div>

      {/* Role */}
      <div style={{
        fontSize: 8, letterSpacing: "0.14em", textTransform: "uppercase",
        color: `rgba(${rgb},0.54)`, fontWeight: 600,
        textAlign: "center", position: "relative", zIndex: 1,
        lineHeight: 1.5,
      }}>
        {m.role}
      </div>

      {/* Bottom pulse bar */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: 2, pointerEvents: "none",
        background: `linear-gradient(90deg, transparent, rgba(${rgb},${hovered ? 0.96 : 0.42}), transparent)`,
        boxShadow: `0 0 12px rgba(${rgb},0.42)`,
        animation: "aboutBottomPulse 3.4s ease-in-out infinite",
        transition: "background 0.28s",
      }} />
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────
   Branch connector SVG  (CEO → CTO left, CEO → CPO right)
   ViewBox 680×80; columns centered at ≈25% (170) and ≈75% (510)
   ──────────────────────────────────────────────────────────────── */
function BranchConnector() {
  const CX = 340, MY = 30;
  const LX = 168, RX = 512, BY = 80;

  const pL = `M${CX},0 L${CX},${MY} L${LX},${MY} L${LX},${BY}`;
  const pR = `M${CX},0 L${CX},${MY} L${RX},${MY} L${RX},${BY}`;

  return (
    <svg
      viewBox="0 0 680 80"
      preserveAspectRatio="none"
      style={{ width: "100%", maxWidth: 680, height: 80, display: "block", overflow: "visible" }}
    >
      <defs>
        <filter id="bcGlow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Left (purple) — dim track */}
      <path d={pL} fill="none" stroke="rgba(124,58,237,0.20)" strokeWidth="1" strokeDasharray="5,5" />
      {/* Left — glowing flow */}
      <path d={pL} fill="none" stroke="rgba(124,58,237,0.75)" strokeWidth="1.5"
        strokeDasharray="5,5" strokeDashoffset="0"
        filter="url(#bcGlow)"
        style={{ animation: "dashFlow 2.0s linear infinite" }} />
      {[0, 0.65].map((delay, i) => (
        <circle key={i} r="4" fill="rgba(167,139,250,0.92)" filter="url(#bcGlow)">
          <animateMotion dur="1.9s" repeatCount="indefinite" begin={`${delay}s`} path={pL} />
          <animate attributeName="opacity" values="0;0.9;0.9;0" dur="1.9s" repeatCount="indefinite" begin={`${delay}s`} />
        </circle>
      ))}

      {/* Right (pink) — dim track */}
      <path d={pR} fill="none" stroke="rgba(236,72,153,0.20)" strokeWidth="1" strokeDasharray="5,5" />
      {/* Right — glowing flow */}
      <path d={pR} fill="none" stroke="rgba(236,72,153,0.75)" strokeWidth="1.5"
        strokeDasharray="5,5" strokeDashoffset="0"
        filter="url(#bcGlow)"
        style={{ animation: "dashFlow 2.0s linear infinite reverse" }} />
      {[0.35, 0.95].map((delay, i) => (
        <circle key={i} r="4" fill="rgba(249,168,212,0.92)" filter="url(#bcGlow)">
          <animateMotion dur="1.9s" repeatCount="indefinite" begin={`${delay}s`} path={pR} />
          <animate attributeName="opacity" values="0;0.9;0.9;0" dur="1.9s" repeatCount="indefinite" begin={`${delay}s`} />
        </circle>
      ))}

      {/* CEO tap-point pulse */}
      <circle cx={CX} cy={0} r={7} fill="rgba(0,180,255,0.25)" filter="url(#bcGlow)">
        <animate attributeName="r" values="5;11;5" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.8;0.2;0.8" dur="2.4s" repeatCount="indefinite" />
      </circle>
      <circle cx={CX} cy={0} r={3.5} fill="#00d4ff" filter="url(#bcGlow)" />
    </svg>
  );
}

/* ── VP connector (vertical line, within NIOLLABS column) ──────── */
function VPConnector() {
  const path = "M30,0 L30,54";
  return (
    <svg viewBox="0 0 60 54" style={{ width: 60, height: 54, display: "block", overflow: "visible" }}>
      <defs>
        <filter id="vpGlow" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <line x1="30" y1="0" x2="30" y2="54" stroke="rgba(124,58,237,0.20)" strokeWidth="1" strokeDasharray="5,4" />
      <line x1="30" y1="0" x2="30" y2="54" stroke="rgba(124,58,237,0.75)" strokeWidth="1.5"
        strokeDasharray="5,4" strokeDashoffset="0"
        filter="url(#vpGlow)"
        style={{ animation: "dashFlow 1.6s linear infinite" }} />
      {[0, 0.5].map((delay, i) => (
        <circle key={i} r="3.2" fill="rgba(167,139,250,0.92)" filter="url(#vpGlow)">
          <animateMotion dur="1.4s" repeatCount="indefinite" begin={`${delay}s`} path={path} />
          <animate attributeName="opacity" values="0;0.95;0" dur="1.4s" repeatCount="indefinite" begin={`${delay}s`} />
        </circle>
      ))}
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────────
   Section
   ──────────────────────────────────────────────────────────────── */
export default function About() {
  return (
    <section
      id="about"
      style={{
        position: "relative", zIndex: 1,
        background: "transparent",
        padding: "clamp(80px,10vw,130px) clamp(20px,5vw,60px)",
        overflow: "hidden",
      }}
    >
      <ParticleBg />

      <div style={{ maxWidth: "min(820px,100%)", margin: "0 auto", position: "relative", zIndex: 1 }}>

        {/* ── Section header ────────────────────────────────────── */}
        <Reveal direction="clip">
          <div style={{ textAlign: "center", marginBottom: "clamp(44px,6vw,80px)" }}>
            <SectionLabel label="Leadership" />
            <h2 style={{
              fontFamily: "var(--font-outfit)",
              fontSize: "clamp(28px,4vw,52px)",
              fontWeight: 900, color: "var(--t1)",
              letterSpacing: -2, lineHeight: 1.08, marginBottom: 14,
            }}>
              The Minds Behind{" "}
              <span style={{ color: "var(--accent)" }}>NIOLLA</span>
            </h2>
            <p style={{
              fontSize: 14, color: "var(--t3)", lineHeight: 1.80,
              maxWidth: 460, margin: "0 auto",
            }}>
              A lean, senior team with one mission — engineering software that outlasts trends
              and scales with your ambition.
            </p>
          </div>
        </Reveal>

        {/* ── Hierarchy ─────────────────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>

          {/* CEO */}
          <Reveal direction="up" delay={0.08}>
            <div style={{ width: "clamp(200px,38vw,240px)" }}>
              <PersonCard m={M.ceo} avatarD={108} />
            </div>
          </Reveal>

          {/* Branch connector — CEO → CTO / CPO */}
          <BranchConnector />

          {/* Two branch columns */}
          <div
            className="about-branches"
            style={{
              display: "flex",
              gap: "clamp(12px,4vw,40px)",
              width: "100%", maxWidth: 680,
              justifyContent: "center",
              alignItems: "flex-start",
            }}
          >
            {/* ── NIOLLABS (left) ── */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <Reveal direction="up" delay={0.20}>
                <div style={{ width: "100%" }}>
                  <PersonCard m={M.cto} avatarD={84} />
                </div>
              </Reveal>

              <VPConnector />

              <Reveal direction="up" delay={0.32}>
                <div style={{ width: "100%" }}>
                  <PersonCard m={M.vp} avatarD={66} />
                </div>
              </Reveal>
            </div>

            {/* Divider */}
            <div style={{
              width: 1, alignSelf: "stretch", marginTop: 44,
              background: "linear-gradient(to bottom, transparent, rgba(255,255,255,0.07) 25%, rgba(255,255,255,0.07) 75%, transparent)",
            }} />

            {/* ── NIOLLANEXA (right) ── */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <Reveal direction="up" delay={0.26}>
                <div style={{ width: "100%" }}>
                  <PersonCard m={M.cpo} avatarD={84} />
                </div>
              </Reveal>
            </div>
          </div>

        </div>

        {/* ── Company legend ────────────────────────────────────── */}
        <Reveal direction="up" delay={0.40}>
          <div style={{
            display: "flex", justifyContent: "center",
            flexWrap: "wrap", gap: 10,
            marginTop: "clamp(36px,5vw,72px)",
          }}>
            {[
              { label: "NIOLLA · Parent Company",  rgb: "0,180,255"  },
              { label: "NIOLLABS · Technology",    rgb: "124,58,237" },
              { label: "NIOLLANEXA · Operations",  rgb: "236,72,153" },
            ].map(({ label, rgb }) => (
              <div key={label} style={{
                display: "flex", alignItems: "center", gap: 8,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 30, padding: "8px 18px",
                fontSize: 10, color: "rgba(185,205,255,0.62)",
                letterSpacing: "0.06em",
              }}>
                <span style={{
                  width: 7, height: 7, borderRadius: "50%", flexShrink: 0,
                  background: `rgb(${rgb})`,
                  boxShadow: `0 0 8px rgba(${rgb},0.82)`,
                }} />
                {label}
              </div>
            ))}
          </div>
        </Reveal>

      </div>

      {/* ── Keyframes ─────────────────────────────────────────────── */}
      <style>{`
        @keyframes aboutCW    { from { transform: rotate(0deg);    } to { transform: rotate(360deg);  } }
        @keyframes aboutCCW   { from { transform: rotate(0deg);    } to { transform: rotate(-360deg); } }
        @keyframes aboutGlowPulse { 0%,100% { opacity: 0.32; } 50% { opacity: 1.0; } }
        @keyframes aboutScan  {
          0%   { top: 8%;  opacity: 0;    }
          18%  {            opacity: 0.80; }
          82%  {            opacity: 0.80; }
          100% { top: 90%; opacity: 0;    }
        }
        @keyframes aboutBottomPulse { 0%,100% { opacity: 0.28; } 50% { opacity: 0.88; } }
        @keyframes dashFlow   { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -20; } }

        @media (max-width: 560px) {
          .about-branches {
            flex-direction: column !important;
            align-items: center !important;
          }
          .about-branches > div:nth-child(2) { display: none; }
        }
      `}</style>
    </section>
  );
}
