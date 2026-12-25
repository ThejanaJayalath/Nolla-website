"use client";
import React, { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import Reveal from "./Reveal";
import { SectionLabel } from "./Services";

/* ── Animated counter ─────────────────────────────────────────────────── */
function Counter({ target, suffix, accent }: { target: number; suffix: string; accent: string }) {
  const [count, setCount] = useState(0);
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const dur = 2600, start = performance.now();
    const run = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      setCount(Math.round((1 - Math.pow(1 - p, 4)) * target));
      if (p < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }, [inView, target]);

  return (
    <div ref={ref} style={{
      fontFamily:    "var(--font-outfit)",
      fontSize:      "clamp(56px,5.5vw,80px)",
      fontWeight:    900,
      lineHeight:    1,
      letterSpacing: -4,
      display:       "flex",
      alignItems:    "baseline",
      gap:           2,
      textShadow:    `0 0 40px rgba(${accent},0.55), 0 0 100px rgba(${accent},0.18)`,
      pointerEvents: "none",
    }}>
      <span style={{ color: "#fff" }}>{count}</span>
      <span style={{ fontSize: "0.28em", color: `rgba(${accent},0.90)`, letterSpacing: -1 }}>{suffix}</span>
    </div>
  );
}

/* ── Cardinal-point tick marks (static SVG, not affected by ring rotation) */
function CardinalTicks({ D, accent }: { D: number; accent: string }) {
  return (
    <svg
      width={D} height={D} viewBox={`0 0 ${D} ${D}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
    >
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
        const rad = (deg - 90) * (Math.PI / 180);
        const r   = D / 2 - 4;
        const cx  = D / 2 + Math.cos(rad) * r;
        const cy  = D / 2 + Math.sin(rad) * r;
        const big = idx % 2 === 0;
        return (
          <circle key={deg} cx={cx} cy={cy} r={big ? 2.2 : 1.2}
            fill={`rgba(${accent},${big ? 0.80 : 0.35})`}
            style={{ filter: big ? `drop-shadow(0 0 3px rgba(${accent},0.80))` : "none" }} />
        );
      })}
    </svg>
  );
}

/* ── Orbital ring system + centred number ─────────────────────────────── */
function OrbitalRings({ accent, num, suffix }: { accent: string; num: number; suffix: string }) {
  const D = 184;

  return (
    <div style={{
      position:  "relative",
      width:     D,
      height:    D,
      margin:    "0 auto 30px",
      flexShrink: 0,
    }}>
      {/* Outer pulsing halo — behind the rings */}
      <div className="orbit-glow" style={{
        position:     "absolute",
        inset:        -28,
        borderRadius: "50%",
        background:   `radial-gradient(circle, rgba(${accent},0.16) 0%, transparent 68%)`,
        pointerEvents: "none",
      }} />

      {/* Ring A — outermost, slowest CW rotation */}
      <div className="orbit-A" style={{
        position:         "absolute", inset: 0,
        borderRadius:     "50%",
        border:           `1px solid rgba(${accent},0.13)`,
        borderTopColor:   `rgba(${accent},0.88)`,
        borderRightColor: `rgba(${accent},0.22)`,
      }} />

      {/* Ring B — middle, CCW */}
      <div className="orbit-B" style={{
        position:          "absolute", inset: 24,
        borderRadius:      "50%",
        border:            `1px solid rgba(${accent},0.09)`,
        borderRightColor:  `rgba(${accent},0.75)`,
        borderBottomColor: `rgba(${accent},0.16)`,
      }} />

      {/* Ring C — innermost, fast CW */}
      <div className="orbit-C" style={{
        position:          "absolute", inset: 47,
        borderRadius:      "50%",
        border:            `1.5px solid rgba(${accent},0.07)`,
        borderBottomColor: `rgba(${accent},0.70)`,
        borderLeftColor:   `rgba(${accent},0.14)`,
      }} />

      {/* Radial fill glow at centre */}
      <div style={{
        position:     "absolute", inset: 60,
        borderRadius: "50%",
        background:   `radial-gradient(circle, rgba(${accent},0.36) 0%, rgba(${accent},0.06) 55%, transparent 100%)`,
        pointerEvents: "none",
      }} />

      {/* Static tick marks — not part of rotating rings */}
      <CardinalTicks D={D} accent={accent} />

      {/* Number centred over all rings */}
      <div style={{
        position:       "absolute", inset: 0,
        display:        "flex",
        alignItems:     "center",
        justifyContent: "center",
      }}>
        <Counter target={num} suffix={suffix} accent={accent} />
      </div>
    </div>
  );
}

/* ── Corner HUD bracket ───────────────────────────────────────────────── */
function Bracket({ pos, accent, active }: {
  pos: "tl" | "tr" | "bl" | "br";
  accent: string;
  active: boolean;
}) {
  const top    = pos.startsWith("t") ? 14 : undefined;
  const bottom = pos.startsWith("b") ? 14 : undefined;
  const left   = pos.endsWith("l")   ? 14 : undefined;
  const right  = pos.endsWith("r")   ? 14 : undefined;
  const op = active ? 0.75 : 0.30;
  return (
    <div style={{
      position:    "absolute",
      top, bottom, left, right,
      width:       20, height: 20,
      borderTop:    pos.startsWith("t") ? `1.5px solid rgba(${accent},${op})` : undefined,
      borderBottom: pos.startsWith("b") ? `1.5px solid rgba(${accent},${op})` : undefined,
      borderLeft:   pos.endsWith("l")   ? `1.5px solid rgba(${accent},${op})` : undefined,
      borderRight:  pos.endsWith("r")   ? `1.5px solid rgba(${accent},${op})` : undefined,
      transition:  "border-color 0.35s",
      pointerEvents: "none",
    }} />
  );
}

/* ── Card data ────────────────────────────────────────────────────────── */
const CARDS = [
  {
    num: 10, suffix: "+", tag: "DELIVERED",
    label: "Products",
    sub: "Across 8 industries",
    desc: "Enterprise-grade products shipped across insurance, retail, healthcare, and logistics — each engineered for real-world scale and security.",
    accent: "220,220,228",
  },
  {
    num: 300, suffix: "+", tag: "WORLDWIDE",
    label: "Customers",
    sub: "Sri Lanka & beyond",
    desc: "Trusted by fast-growing startups and established enterprises worldwide. Every partnership is built on results, transparency, and long-term trust.",
    accent: "190,190,200",
  },
  {
    num: 5, suffix: "+", tag: "EXPERIENCE",
    label: "Years",
    sub: "Building enterprise systems",
    desc: "Half a decade engineering distributed systems, cloud-native architecture, and mobile platforms that scale with ambition.",
    accent: "210,210,220",
  },
  {
    num: 99, suffix: "%", tag: "VERIFIED",
    label: "Satisfaction",
    sub: "Measured post-delivery",
    desc: "Post-delivery scores and long-term retention rates confirm every project ends with a client who recommends us.",
    accent: "200,200,212",
  },
];

/* ── 3-D holographic stat card ────────────────────────────────────────── */
function StatCard({ card, delay }: { card: typeof CARDS[0]; delay: number }) {
  const { num, suffix, tag, label, sub, desc, accent } = card;
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt]       = useState({ x: 0, y: 0 });
  /* inner spotlight tracks mouse within card */
  const [spot, setSpot]       = useState({ x: 50, y: 30 });

  const onMove = (e: React.MouseEvent) => {
    const r = cardRef.current?.getBoundingClientRect();
    if (!r) return;
    const cx = (e.clientX - r.left) / r.width;
    const cy = (e.clientY - r.top)  / r.height;
    setTilt({ x: (cy - 0.5) * -13, y: (cx - 0.5) * 13 });
    setSpot({ x: cx * 100, y: cy * 100 });
  };

  return (
    <Reveal direction="up" delay={delay} style={{ height: "100%" }}>
      <div
        ref={cardRef}
        className="stat-card"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); setSpot({ x: 50, y: 30 }); }}
        onMouseMove={onMove}
        style={{
          position:      "relative",
          borderRadius:  20,
          overflow:      "hidden",
          background:    `linear-gradient(155deg, rgba(4,9,26,0.72) 0%, rgba(2,5,18,0.76) 100%)`,
          border:        `1px solid rgba(${accent},${hovered ? 0.48 : 0.16})`,
          padding:       "clamp(26px,2.8vw,38px) clamp(22px,2.4vw,34px)",
          transform:     hovered
            ? `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.028,1.028,1.028)`
            : "perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)",
          transition:    hovered
            ? "transform 0.09s ease-out, border-color 0.30s, box-shadow 0.30s"
            : "transform 0.60s cubic-bezier(0.16,1,0.3,1), border-color 0.30s, box-shadow 0.30s",
          boxShadow:     hovered
            ? `0 44px 130px rgba(0,0,0,0.94), 0 0 90px rgba(${accent},0.12), inset 0 1px 0 rgba(${accent},0.20)`
            : `0 22px 75px rgba(0,0,0,0.78), 0 0 50px rgba(${accent},0.05), inset 0 1px 0 rgba(${accent},0.08)`,
          height:        "100%",
          minHeight:     400,
          display:       "flex",
          flexDirection: "column",
          cursor:        "default",
          willChange:    "transform",
        }}
      >
        {/* Mouse-tracked inner spotlight — gives the card a 3-D illumination feel */}
        <div style={{
          position:     "absolute", inset: 0, pointerEvents: "none",
          background:   `radial-gradient(circle at ${spot.x}% ${spot.y}%, rgba(${accent},${hovered ? 0.09 : 0.04}) 0%, transparent 55%)`,
          transition:   hovered ? "none" : "background 0.6s",
        }} />

        {/* Fine dot-grid texture */}
        <div style={{
          position:   "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: `radial-gradient(rgba(${accent},0.22) 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
          opacity:    hovered ? 0.55 : 0.25, transition: "opacity 0.35s",
        }} />

        {/* Top accent glow bar */}
        <div style={{
          position:   "absolute", top: 0, left: 0, right: 0, height: 2,
          background: `linear-gradient(90deg, transparent, rgba(${accent},0.92) 20%, rgba(${accent},0.92) 80%, transparent)`,
          boxShadow:  hovered ? `0 0 24px rgba(${accent},0.65)` : `0 0 10px rgba(${accent},0.28)`,
          transition: "box-shadow 0.30s", pointerEvents: "none",
        }} />

        {/* HUD corner brackets */}
        <Bracket pos="tl" accent={accent} active={hovered} />
        <Bracket pos="tr" accent={accent} active={hovered} />
        <Bracket pos="bl" accent={accent} active={hovered} />
        <Bracket pos="br" accent={accent} active={hovered} />

        {/* Tag badge — top-right inside brackets */}
        <div style={{
          position:      "absolute",
          top:           38,
          right:         38,
          padding:       "2px 8px",
          borderRadius:  3,
          background:    `rgba(${accent},0.09)`,
          border:        `1px solid rgba(${accent},0.20)`,
          fontSize:      8,
          fontWeight:    700,
          letterSpacing: ".14em",
          color:         `rgba(${accent},0.65)`,
          zIndex:        2,
        }}>
          {tag}
        </div>

        {/* ── Orbital ring system ── */}
        <OrbitalRings accent={accent} num={num} suffix={suffix} />

        {/* ── Text area below rings ── */}
        <div style={{ position: "relative", zIndex: 1, flex: 1, display: "flex", flexDirection: "column" }}>

          {/* Stat name */}
          <div style={{
            fontFamily:    "var(--font-outfit)",
            fontSize:      "clamp(18px,1.9vw,25px)",
            fontWeight:    800,
            letterSpacing: -0.5,
            color:         "#fff",
            marginBottom:  7,
          }}>
            {label}
          </div>

          {/* Sub-label */}
          <div style={{
            display:      "flex", alignItems: "center", gap: 6,
            marginBottom: 14,
            fontSize:     10, fontWeight: 700, textTransform: "uppercase",
            letterSpacing: ".13em", color: `rgba(${accent},0.62)`,
          }}>
            <span style={{
              width: 4, height: 4, borderRadius: "50%", flexShrink: 0,
              background: `rgb(${accent})`,
              boxShadow:  `0 0 6px rgba(${accent},0.82)`,
            }} />
            {sub}
          </div>

          {/* Separator */}
          <div style={{ height: 1, background: `linear-gradient(90deg, rgba(${accent},0.28), transparent)`, marginBottom: 14 }} />

          {/* Description */}
          <p style={{ fontSize: 12.5, color: "rgba(255,255,255,0.35)", lineHeight: 1.76, margin: 0, marginTop: "auto" }}>
            {desc}
          </p>
        </div>

        {/* Bottom pulse bar */}
        <div className="stat-bottom-bar" style={{
          position:   "absolute", bottom: 0, left: 0, right: 0, height: 2,
          background: `linear-gradient(90deg, transparent, rgba(${accent},${hovered ? 0.92 : 0.45}), transparent)`,
          boxShadow:  `0 0 12px rgba(${accent},0.45)`,
          transition: "background 0.30s",
        }} />
      </div>
    </Reveal>
  );
}

/* ── Section ─────────────────────────────────────────────────────────────── */
export default function Stats() {
  return (
    <section id="stats" style={{
      background: "transparent",
      padding:    "clamp(80px,10vw,120px) clamp(24px,5vw,80px)",
      position:   "relative", zIndex: 1, overflow: "hidden",
    }}>
      {/* Ambient glow centred on starburst */}
      <div style={{
        position:     "absolute", top: "50%", left: "50%",
        transform:    "translate(-50%,-50%)",
        width: "78vw", height: "78vw", maxWidth: 1040, maxHeight: 1040,
        borderRadius: "50%",
        background:   "radial-gradient(circle, rgba(255,255,255,0.028) 0%, transparent 65%)",
        pointerEvents: "none", zIndex: 0,
      }} />

      <div style={{ maxWidth: "var(--max-w)", margin: "0 auto", position: "relative", zIndex: 1 }}>

        {/* Header */}
        <Reveal direction="up">
          <div style={{ marginBottom: "clamp(44px,5.5vw,72px)" }}>
            <SectionLabel label="By The Numbers" />
            <h2 style={{
              fontFamily: "var(--font-outfit)", fontSize: "clamp(30px,3.8vw,50px)",
              fontWeight: 900, color: "var(--t1)", letterSpacing: -2, lineHeight: 1.08, marginBottom: 14,
            }}>
              Built on trust,{" "}
              <span style={{ color: "var(--accent)" }}>driven by results</span>
            </h2>
            <p style={{ fontSize: 14, color: "var(--t3)", lineHeight: 1.75, maxWidth: 500, margin: 0 }}>
              Every number here is a commitment — to quality, scale, and the businesses that depend on what we build.
            </p>
          </div>
        </Reveal>

        {/* Particle Earth lives here — ParticleSystem tracks this element */}
        <div id="globe-stage" aria-hidden style={{
          height: "clamp(300px, 58vw, 540px)", margin: "0 auto clamp(28px,4vw,48px)",
          maxWidth: 760, pointerEvents: "none",
        }} />

        {/* 2 × 2 grid */}
        <div className="stats-grid" style={{
          display: "grid", gridTemplateColumns: "1fr 1fr",
          gap: "clamp(16px,2vw,28px)", alignItems: "stretch",
        }}>
          {CARDS.map((card, i) => <StatCard key={card.label} card={card} delay={i * 0.10} />)}
        </div>

      </div>

      <style>{`
        @keyframes orbitCW  { from{transform:rotate(0deg)}    to{transform:rotate(360deg)}  }
        @keyframes orbitCCW { from{transform:rotate(0deg)}    to{transform:rotate(-360deg)} }
        @keyframes orbitGlow{ 0%,100%{opacity:0.38} 50%{opacity:1.0} }
        @keyframes statBarPulse{ 0%,100%{opacity:0.24} 50%{opacity:0.78} }

        .orbit-A     { animation: orbitCW   13s linear      infinite; }
        .orbit-B     { animation: orbitCCW   7s linear      infinite; }
        .orbit-C     { animation: orbitCW   4.2s linear     infinite; }
        .orbit-glow  { animation: orbitGlow  3.0s ease-in-out infinite; }
        .stat-bottom-bar { animation: statBarPulse 3.4s ease-in-out infinite; }

        @media (max-width: 760px){
          .stats-grid{ grid-template-columns: 1fr !important; }
        }
        @media (max-width: 520px){
          .stats-grid .stat-card{ min-height: 340px !important; padding: 24px 22px !important; }
        }
      `}</style>
    </section>
  );
}
