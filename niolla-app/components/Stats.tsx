"use client";
import React, { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import Reveal from "./Reveal";
import { SectionLabel } from "./Services";

/* ── Animated counter ─────────────────────────────────────────────────── */
function Counter({ target, suffix, inView }: { target: number; suffix: string; inView: boolean }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const dur = 2400, start = performance.now();
    let raf = 0;
    const run = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      setCount(Math.round((1 - Math.pow(1 - p, 4)) * target));
      if (p < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);
  return (
    <span className="tc-num">
      {count}<span className="tc-suffix">{suffix}</span>
    </span>
  );
}

const CARDS = [
  { num: 170, suffix: "+", tag: "ISLAND-WIDE", label: "POS deployments",   sub: "PositiQ · NIOLLA POS",
    desc: "Point-of-sale systems running in 170+ locations across Sri Lanka — billing, stock and multi-branch sales.",
    accent: "120,190,255", fill: 0.72, bars: [38, 55, 42, 70, 60, 88, 76] },
  { num: 300, suffix: "+", tag: "CUSTOMERS",  label: "Customers in Sri Lanka", sub: "Finance · retail · travel",
    desc: "Businesses that trust Niolla for finance, retail, travel, distribution and more.",
    accent: "170,140,255", fill: 0.9,  bars: [30, 44, 58, 52, 74, 82, 96] },
  { num: 100, suffix: "+", tag: "E-COMMERCE", label: "Websites delivered", sub: "Fashion · retail · services",
    desc: "Online stores with accounts, wishlists, loyalty points, vouchers, payments and order tracking.",
    accent: "255,190,110", fill: 0.55, bars: [20, 34, 46, 58, 66, 78, 90] },
  { num: 10,  suffix: "+", tag: "PRODUCTS",   label: "Products we own & run", sub: "InsureEase · NDE · NEXACHAT",
    desc: "Insurance, distribution, CRM, POS, travel and internal tools — built, hosted and supported by us.",
    accent: "110,235,190", fill: 0.99, bars: [80, 86, 90, 88, 94, 97, 99] },
];

/* ── progress ring ───────────────────────────────────────────────────── */
function Ring({ fill, accent, on }: { fill: number; accent: string; on: boolean }) {
  const R = 22, C = 2 * Math.PI * R;
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" className="tc-ring" aria-hidden>
      <circle cx="27" cy="27" r={R} fill="none" stroke={`rgba(${accent},.16)`} strokeWidth="3" />
      <circle
        cx="27" cy="27" r={R} fill="none" stroke={`rgb(${accent})`} strokeWidth="3" strokeLinecap="round"
        strokeDasharray={C} strokeDashoffset={on ? C * (1 - fill) : C}
        transform="rotate(-90 27 27)"
        style={{ transition: "stroke-dashoffset 2.2s cubic-bezier(.16,1,.3,1) .2s", filter: `drop-shadow(0 0 5px rgba(${accent},.8))` }}
      />
      <circle cx="27" cy="27" r="3" fill={`rgb(${accent})`} className="tc-ring-dot" />
    </svg>
  );
}

/* ── 3-D glass stat card ─────────────────────────────────────────────── */
function StatCard({ card, delay, side }: { card: typeof CARDS[0]; delay: number; side: "l" | "r" }) {
  const { num, suffix, tag, label, sub, desc, accent, fill, bars } = card;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const onLeave = () => {
    const el = ref.current; if (!el) return;
    el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
  };

  return (
    <Reveal direction={side === "l" ? "left" : "right"} delay={delay} style={{ height: "100%" }}>
      <div
        ref={ref} className="tcard" onPointerMove={onMove} onPointerLeave={onLeave}
        style={{ ["--a" as string]: accent }}
      >
        <div className="tc-border" />
        <div className="tc-glare" />
        <div className="tc-scan" />

        <div className="tc-top">
          <span className="tc-tag">{tag}</span>
          <Ring fill={fill} accent={accent} on={inView} />
        </div>

        <div className="tc-main">
          <Counter target={num} suffix={suffix} inView={inView} />
          <div className="tc-label">{label}</div>
          <div className="tc-sub"><i />{sub}</div>
        </div>

        <p className="tc-desc">{desc}</p>

        <div className="tc-bars" aria-hidden>
          {bars.map((h, i) => (
            <b key={i} style={{ height: inView ? `${h}%` : "6%", transitionDelay: `${0.25 + i * 0.07}s` }} />
          ))}
        </div>
      </div>
    </Reveal>
  );
}

/* ── Section ─────────────────────────────────────────────────────────────── */
export default function Stats() {
  return (
    <section id="stats" style={{
      background: "transparent",
      padding:    "clamp(80px,10vw,120px) clamp(20px,5vw,80px)",
      position:   "relative", zIndex: 1, overflow: "hidden",
    }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", position: "relative", zIndex: 1 }}>

        <Reveal direction="up">
          <div style={{ marginBottom: "clamp(30px,4vw,56px)", textAlign: "center" }}>
            <div style={{ display: "flex", justifyContent: "center" }}><SectionLabel label="By The Numbers" /></div>
            <h2 style={{
              fontFamily: "var(--font-outfit)", fontSize: "clamp(30px,4vw,54px)",
              fontWeight: 900, color: "var(--t1)", letterSpacing: -2, lineHeight: 1.08, marginBottom: 14,
            }}>
              Built on trust,{" "}
              <span style={{ background: "linear-gradient(90deg,#9fd0ff,#c3a6ff,#8cf0cb)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                driven by results
              </span>
            </h2>
            <p style={{ fontSize: 14, color: "var(--t3)", lineHeight: 1.75, maxWidth: 520, margin: "0 auto" }}>
              Every number here is a commitment — to quality, scale, and the businesses that depend on what we build.
            </p>
          </div>
        </Reveal>

        {/* Orbit layout: [card card] · particle Earth · [card card] */}
        <div className="orbit-layout">
          <div id="globe-stage" aria-hidden className="globe-slot" />
          <div className="ol-left">
            <StatCard card={CARDS[0]} delay={0}    side="l" />
            <StatCard card={CARDS[2]} delay={0.12} side="l" />
          </div>
          <div className="ol-right">
            <StatCard card={CARDS[1]} delay={0.06} side="r" />
            <StatCard card={CARDS[3]} delay={0.18} side="r" />
          </div>
        </div>
      </div>

      <style>{`
        .orbit-layout{ position:relative; display:grid; grid-template-columns: 1fr minmax(320px,1.25fr) 1fr; gap: clamp(14px,2vw,28px); align-items:stretch; min-height: 620px; }
        .globe-slot{ position:absolute; left:50%; top:0; bottom:0; width:min(58%,720px); transform:translateX(-50%); pointer-events:none; }
        .ol-left,.ol-right{ position:relative; z-index:2; display:grid; grid-template-rows:1fr 1fr; gap:clamp(14px,2vw,28px); }
        .ol-left{ grid-column:1; } .ol-right{ grid-column:3; }
        .ol-left > *:nth-child(2){ transform: translateX(clamp(0px,2.4vw,34px)); }
        .ol-right > *:nth-child(1){ transform: translateX(calc(-1 * clamp(0px,2.4vw,34px))); }

        .tcard{ --rx:0deg; --ry:0deg; --mx:50%; --my:30%;
          position:relative; height:100%; min-height:270px; border-radius:24px; padding:22px 22px 20px;
          display:flex; flex-direction:column; overflow:hidden; isolation:isolate;
          background:linear-gradient(155deg, rgba(22,26,40,.72), rgba(8,10,18,.62));
          backdrop-filter:blur(14px) saturate(1.3); -webkit-backdrop-filter:blur(14px) saturate(1.3);
          box-shadow:0 30px 80px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.08);
          transform: perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry));
          transform-style:preserve-3d; transition: transform .5s cubic-bezier(.16,1,.3,1), box-shadow .4s;
          will-change:transform; }
        .tcard:hover{ transition: transform .08s ease-out, box-shadow .4s; box-shadow:0 40px 110px rgba(0,0,0,.7), 0 0 70px rgba(var(--a),.22), inset 0 1px 0 rgba(255,255,255,.14); }
        .tc-border{ position:absolute; inset:0; border-radius:inherit; padding:1px; pointer-events:none; z-index:3;
          background:conic-gradient(from var(--ang,0deg), rgba(var(--a),.0), rgba(var(--a),.95) 18%, rgba(var(--a),.0) 38%, rgba(var(--a),.0) 62%, rgba(var(--a),.55) 80%, rgba(var(--a),0));
          -webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite:xor; mask-composite:exclude;
          animation:tcSpin 7s linear infinite; }
        @property --ang{ syntax:'<angle>'; initial-value:0deg; inherits:false; }
        @keyframes tcSpin{ to{ --ang:360deg; } }
        .tc-glare{ position:absolute; inset:0; pointer-events:none; z-index:1; opacity:.0; transition:opacity .3s;
          background:radial-gradient(420px circle at var(--mx) var(--my), rgba(var(--a),.22), transparent 55%); }
        .tcard:hover .tc-glare{ opacity:1; }
        .tc-scan{ position:absolute; left:0; right:0; height:90px; top:-90px; pointer-events:none; z-index:1;
          background:linear-gradient(to bottom, transparent, rgba(var(--a),.10), transparent); animation:tcScan 6s ease-in-out infinite; }
        @keyframes tcScan{ 0%{ top:-90px } 60%,100%{ top:110% } }

        .tc-top{ display:flex; justify-content:space-between; align-items:center; position:relative; z-index:2; transform:translateZ(30px); }
        .tc-tag{ font-size:9px; font-weight:800; letter-spacing:.2em; color:rgb(var(--a)); background:rgba(var(--a),.1);
          border:1px solid rgba(var(--a),.3); padding:5px 11px; border-radius:99px; }
        .tc-ring-dot{ animation:tcPulse 2s ease-in-out infinite; transform-origin:center; }
        @keyframes tcPulse{ 0%,100%{ opacity:.35; r:2.5 } 50%{ opacity:1; r:4 } }
        .tc-main{ position:relative; z-index:2; margin-top:10px; transform:translateZ(55px); }
        .tc-num{ display:flex; align-items:baseline; font-family:var(--font-outfit); font-weight:900; font-size:clamp(54px,5.4vw,78px);
          line-height:1; letter-spacing:-3px; color:#fff; text-shadow:0 0 38px rgba(var(--a),.55); }
        .tc-suffix{ font-size:.38em; letter-spacing:0; color:rgb(var(--a)); margin-left:3px; }
        .tc-label{ font-family:var(--font-outfit); font-weight:800; font-size:clamp(16px,1.5vw,20px); color:#fff; margin-top:8px; letter-spacing:-.3px; }
        .tc-sub{ display:flex; align-items:center; gap:7px; margin-top:6px; font-size:10px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:rgba(var(--a),.8); }
        .tc-sub i{ width:5px; height:5px; border-radius:50%; background:rgb(var(--a)); box-shadow:0 0 8px rgb(var(--a)); animation:tcPulse2 1.8s infinite; }
        @keyframes tcPulse2{ 50%{ opacity:.3 } }
        .tc-desc{ position:relative; z-index:2; margin:12px 0 0; font-size:12.5px; line-height:1.65; color:rgba(255,255,255,.5); transform:translateZ(18px); }
        .tc-bars{ position:relative; z-index:2; margin-top:auto; padding-top:14px; height:62px; display:flex; align-items:flex-end; gap:6px; transform:translateZ(10px); }
        .tc-bars b{ flex:1; border-radius:4px 4px 1px 1px; min-height:3px; transition:height 1.3s cubic-bezier(.16,1,.3,1);
          background:linear-gradient(to top, rgba(var(--a),.15), rgba(var(--a),.85)); box-shadow:0 0 12px rgba(var(--a),.25); }

        @media (max-width: 1000px){
          .orbit-layout{ display:block; min-height:0; }
          .globe-slot{ position:relative; left:auto; top:auto; bottom:auto; transform:none; width:100%; height:clamp(300px,82vw,520px); margin-bottom:18px; }
          .ol-left,.ol-right{ grid-template-rows:none; grid-template-columns:1fr 1fr; margin-bottom:clamp(14px,2vw,22px); }
          .ol-left > *, .ol-right > *{ transform:none !important; }
        }
        @media (max-width: 560px){
          .ol-left,.ol-right{ grid-template-columns:1fr; }
          .tcard{ min-height:240px; }
        }
        @media (prefers-reduced-motion: reduce){ .tc-border,.tc-scan{ animation:none } }
      `}</style>
    </section>
  );
}
