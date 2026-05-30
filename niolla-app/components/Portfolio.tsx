"use client";
import { useRef, useState, useEffect } from "react";
import { SectionLabel } from "./Services";
import Reveal from "./Reveal";
import { setPortalBurst, setPortalProgress } from "@/lib/sectionScroll";

/* ── Project data ─────────────────────────────────────────────────────────── */
const projects = [
  {
    title: "InsureEase — Digital Claims Portal",
    desc: "AI-powered platform designed to streamline how you access insurance and financial solutions. We have replaced complex paperwork and long waiting periods with an intuitive, self-service experience tailored entirely to your needs.",
    tech: ["Vue.js", "Node.js", "PostgreSQL", "Redis"],
    bg: "linear-gradient(135deg,#0a1c24 0%,#142e38 100%)",
    tag: "Web App",
    wide: false,
    accent: "40,190,170",
    image: "/result 2.png" as string | undefined,
  },
  {
    title: "SIYAL FOOD — Niolla Distributed System",
    desc: "End-to-end ERP solution with inventory management, production tracking, field sales, customer credit control, procurement, and real-time analytics. Built to streamline operations and support business growth.",
    tech: [".NET Core", "React", "SQL Server", "Azure"],
    bg: "linear-gradient(135deg,#060e1f 0%,#0d1e38 100%)",
    tag: "Enterprise",
    wide: true,
    accent: "64,140,255",
    image: "/results 1.png" as string | undefined,
  },
  {
    title: "Reliance Pay — Financing & Mobile Device Management",
    desc: "Complete device finance management solution with MDM controls, merchant portal, admin dashboard, payment tracking, automated locking, and QR-based enrollment. Built to streamline device financing operations from onboarding to payment collection.",
    tech: ["Android MDM", "React", "Node.js", "PostgreSQL", "Azure"],
    bg: "linear-gradient(135deg,#100a20 0%,#1e1040 100%)",
    tag: "Mobile",
    wide: false,
    accent: "150,110,255",
    image: "/results 3.png" as string | undefined,
  },
];

type Project = typeof projects[0];
const N              = projects.length;
const UNITS_PER_CARD = 1.5;  // scroll units per card — controls how long the entry feels
const SCROLL_UNITS   = N * UNITS_PER_CARD; // total scroll units for the section

function clamp01(t: number) { return Math.max(0, Math.min(1, t)); }
function easeOutQuart(t: number) { return 1 - Math.pow(1 - t, 4); }
function easeInCubic(t: number) { return t * t * t; }
/* overshoots to ~1.07 — used so the portal ring height briefly exceeds card height,
   creating the "something large pushing through a small opening" stretch */
function easeOutBack(t: number): number {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/* ── Mock screen ──────────────────────────────────────────────────────────── */
function MockScreen({ wide }: { wide?: boolean }) {
  return (
    <div style={{
      width: wide ? "70%" : "82%",
      background: "#04090f", borderRadius: 8,
      border: "1px solid rgba(255,255,255,0.10)", overflow: "hidden",
    }}>
      <div style={{
        height: 22, background: "rgba(255,255,255,0.025)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        display: "flex", alignItems: "center", padding: "0 10px", gap: 5,
      }}>
        {["#ff5f57","#febc2e","#28c840"].map(c => (
          <div key={c} style={{ width: 7, height: 7, borderRadius: "50%", background: c }} />
        ))}
      </div>
      <div style={{ padding: 14 }}>
        <div style={{ height: 6, background: "rgba(255,255,255,0.12)", borderRadius: 3, width: "36%", marginBottom: 6 }} />
        <div style={{ height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3, width: "68%", marginBottom: 14 }} />
        <div style={{ display: "grid", gridTemplateColumns: wide ? "repeat(4,1fr)" : "1fr 1fr", gap: 8 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{
              height: wide ? 50 : 44,
              background: i === 0 ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6,
            }} />
          ))}
        </div>
        <div style={{ height: 6, background: "rgba(255,255,255,0.04)", borderRadius: 3, width: "86%", marginTop: 14, marginBottom: 6 }} />
        <div style={{ height: 6, background: "rgba(255,255,255,0.04)", borderRadius: 3, width: "58%" }} />
      </div>
    </div>
  );
}

function PhoneMock() {
  return (
    <div style={{
      width: "18%", aspectRatio: "9/17",
      background: "#04090f", borderRadius: 14,
      border: "1px solid rgba(255,255,255,0.14)",
      overflow: "hidden", position: "absolute",
      right: "6%", top: "8%",
    }}>
      <div style={{ height: 18, background: "rgba(255,255,255,0.025)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, color: "rgba(255,255,255,0.15)", letterSpacing: 1 }}>9:41</div>
      <div style={{ padding: 8 }}>
        <div style={{ height: 22, background: "rgba(255,255,255,0.08)", borderRadius: 4, marginBottom: 6 }} />
        {[0,1,2].map(i => (
          <div key={i} style={{ height: 40, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, marginBottom: 4 }} />
        ))}
      </div>
    </div>
  );
}

/* ── Wormhole card ────────────────────────────────────────────────────────── */
function WormholeCard({ p, idx }: { p: Project; idx: number }) {
  const hasImage = !!p.image;
  return (
    <div style={{
      width: "min(860px, 88vw)",
      background: hasImage ? "rgba(6,6,6,0.94)" : "rgba(5,10,18,0.90)",
      backdropFilter: "blur(28px)",
      WebkitBackdropFilter: "blur(28px)",
      border: hasImage ? "1px solid rgba(255,255,255,0.13)" : `1px solid rgba(${p.accent},0.22)`,
      borderRadius: 16, overflow: "hidden",
      boxShadow: hasImage
        ? "0 2px 0 rgba(255,255,255,0.07) inset, 0 40px 80px rgba(0,0,0,0.92), 0 0 0 1px rgba(0,0,0,0.6)"
        : `0 0 100px rgba(${p.accent},0.14), 0 40px 80px rgba(0,0,0,0.88), inset 0 1px 0 rgba(255,255,255,0.06)`,
    }}>

      {/* Mock / Image area */}
      <div style={{
        aspectRatio: hasImage ? "16/8" : "16/6.5",
        background: hasImage ? "#080808" : p.bg,
        display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative", overflow: "hidden",
      }}>
        {hasImage ? (
          <img
            src={p.image!}
            alt={p.title}
            style={{
              display: "block",
              maxWidth: "100%", maxHeight: "100%",
              width: "auto", height: "auto",
              objectFit: "contain",
              position: "relative", zIndex: 1,
            }}
          />
        ) : (
          <>
            <MockScreen wide={p.wide} />
            {p.wide && <PhoneMock />}
          </>
        )}

        {/* Accent glow — only for mock cards */}
        {!hasImage && (
          <div style={{
            position: "absolute", width: 380, height: 380, borderRadius: "50%",
            background: `radial-gradient(circle, rgba(${p.accent},0.09) 0%, transparent 70%)`,
            top: "50%", left: "50%", transform: "translate(-50%,-50%)", pointerEvents: "none",
          }} />
        )}
        {/* Bottom fade */}
        <div style={{
          position: "absolute", inset: 0, zIndex: 2,
          background: hasImage
            ? "linear-gradient(180deg, transparent 55%, rgba(6,6,6,0.82) 100%)"
            : "linear-gradient(180deg, rgba(5,10,18,0.08) 0%, rgba(5,10,18,0.86) 100%)",
          pointerEvents: "none",
        }} />

        {/* Tag */}
        <span style={{
          position: "absolute", top: 16, left: 16, zIndex: 3,
          fontSize: 8, fontWeight: 800, letterSpacing: ".15em", textTransform: "uppercase",
          color: hasImage ? "rgba(255,255,255,0.82)" : `rgba(${p.accent},1)`,
          background: hasImage ? "rgba(255,255,255,0.09)" : `rgba(${p.accent},0.12)`,
          border: hasImage ? "1px solid rgba(255,255,255,0.18)" : `1px solid rgba(${p.accent},0.28)`,
          borderRadius: 20, padding: "4px 12px",
        }}>
          {p.tag}
        </span>

        {/* Counter */}
        <span style={{
          position: "absolute", top: 16, right: 16, zIndex: 3,
          fontSize: 11, fontWeight: 700, letterSpacing: ".2em",
          color: "rgba(255,255,255,0.22)",
          fontFamily: "var(--font-outfit)",
        }}>
          {String(idx + 1).padStart(2, "0")}&nbsp;/&nbsp;{String(N).padStart(2, "0")}
        </span>
      </div>

      {/* Info row */}
      <div className="wc-info" style={{
        padding: "20px 28px 26px",
        display: "flex", alignItems: "flex-start", gap: 20,
        borderTop: hasImage ? "1px solid rgba(255,255,255,0.07)" : "none",
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            fontFamily: "var(--font-outfit)",
            fontSize: "clamp(15px,1.6vw,20px)", fontWeight: 800,
            color: "var(--t1)", letterSpacing: -0.4, marginBottom: 8, lineHeight: 1.3,
          }}>
            {p.title}
          </h3>
          <p className="wc-desc" style={{ fontSize: 12, color: "var(--t3)", lineHeight: 1.7, marginBottom: 14 }}>
            {p.desc}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {p.tech.map(t => (
              <span key={t} style={{
                fontSize: 9, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase",
                color: hasImage ? "rgba(200,200,200,0.85)" : `rgba(${p.accent},0.9)`,
                background: hasImage ? "rgba(255,255,255,0.06)" : `rgba(${p.accent},0.08)`,
                border: hasImage ? "1px solid rgba(255,255,255,0.14)" : `1px solid rgba(${p.accent},0.2)`,
                borderRadius: 20, padding: "3px 10px",
              }}>{t}</span>
            ))}
          </div>
        </div>

        {/* CTA */}
        <button
          className="wc-btn"
          data-cursor="View →"
          style={{
            flexShrink: 0, marginTop: 2,
            padding: "11px 22px",
            background: hasImage ? "rgba(255,255,255,0.07)" : `rgba(${p.accent},0.12)`,
            border: hasImage ? "1px solid rgba(255,255,255,0.18)" : `1px solid rgba(${p.accent},0.35)`,
            borderRadius: 8, color: hasImage ? "rgba(255,255,255,0.88)" : `rgba(${p.accent},1)`,
            fontSize: 10, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase",
            cursor: "pointer", whiteSpace: "nowrap",
          }}
        >
          View Project
        </button>
      </div>
    </div>
  );
}

/* ── Wormhole portal ring ─────────────────────────────────────────────────── */
/**
 * Rendered as a full-viewport overlay OUTSIDE the card's scale transform.
 * Portal ring pre-opens ahead of the card (portalT leads cardT by ~0.055 localT),
 * height overshoots via easeOutBack (stretches taller than the card before settling),
 * then fires three staggered shockwave rings as the card pops through.
 */
function PortalEffect({ localT, accent, vpW }: { localT: number; accent: string; vpW: number }) {
  const ENTER    = 0.65; // must match card map ENTER constant
  const SNAP_DUR = 0.18;

  const entryProg = Math.min(localT / ENTER, 1);

  /* portal ring leads the card so the opening appears before the card fills it */
  const portalT = easeOutQuart(Math.min((localT + 0.055) / ENTER, 1));
  /* height uses easeOutBack → briefly taller than card, then settles */
  const heightT = Math.max(0, easeOutBack(Math.min((localT + 0.040) / ENTER, 1)));

  /* glow: ramps in fast, fades immediately after breakthrough */
  const glowIn  = Math.min(entryProg * 2.2, 1);
  const glowOut = localT > ENTER ? Math.max(0, 1 - (localT - ENTER) / SNAP_DUR) : 1;
  const glow    = glowIn * glowOut;

  /* shockwave ripples after breakthrough */
  const snapT = localT > ENTER ? Math.min((localT - ENTER) / 0.17, 1) : 0;

  if (glow <= 0.002 && snapT >= 1) return null;

  const cardW = Math.min(860, vpW * 0.88);
  const cardH = cardW * 0.66; /* approximate card visual height */
  const pad   = 30;

  /* ring grows from tiny → card-shaped; portal leads card horizontally */
  const ringW = 18 + portalT * (cardW + pad);
  /* height grows with overshoot easing — the "stretch" moment */
  const ringH = 18 + heightT * (cardH + pad);

  /* border-radius: large px (= circle when div is tiny) → 16px card shape */
  const brPx = Math.max(16, (1 - portalT) * 220);
  /* border width thicker when small, hairline at full size */
  const bw   = Math.max(1, 2.5 - portalT * 1.5);

  return (
    <div style={{
      position: "absolute", inset: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      pointerEvents: "none", zIndex: 0,
    }}>

      {/* Wide ambient nebula halo — blurred glow behind everything */}
      {glow > 0.02 && (
        <div style={{
          position:     "absolute",
          width:        Math.max(28, ringW * 1.55),
          height:       Math.max(28, ringH * 1.55),
          borderRadius: brPx + 50,
          background:   `radial-gradient(ellipse, rgba(${accent},${glow * 0.13}) 0%, transparent 65%)`,
          filter:       `blur(${28 - portalT * 20}px)`,
        }} />
      )}

      {/* Main portal ring */}
      {glow > 0.02 && (
        <div style={{
          position:     "absolute",
          width:        Math.max(18, ringW),
          height:       Math.max(18, ringH),
          borderRadius: brPx,
          border:       `${bw}px solid rgba(${accent},${glow * 0.92})`,
          boxShadow: [
            `0 0 ${14 + glow * 58}px rgba(${accent},${glow * 0.68})`,
            `0 0 ${glow * 115}px rgba(${accent},${glow * 0.26})`,
            `inset 0 0 ${glow * 28}px rgba(${accent},${glow * 0.13})`,
          ].join(","),
        }} />
      )}

      {/* Inner hot edge — white hairline just inside main ring */}
      {glow > 0.18 && (
        <div style={{
          position:     "absolute",
          width:        Math.max(10, ringW - 16),
          height:       Math.max(10, ringH - 16),
          borderRadius: Math.max(12, brPx - 8),
          border:       `1px solid rgba(255,255,255,${glow * 0.34})`,
          boxShadow:    `inset 0 0 ${glow * 16}px rgba(255,255,255,${glow * 0.07})`,
        }} />
      )}

      {/* Central vanishing-point flash — tiny bright orb that precedes the card */}
      {glow > 0.05 && entryProg < 0.55 && (
        <div style={{
          position:     "absolute",
          width:        Math.max(4, (1 - entryProg) * 22),
          height:       Math.max(4, (1 - entryProg) * 22),
          borderRadius: "50%",
          background:   `rgba(${accent},${glow * 0.90})`,
          boxShadow:    `0 0 ${(1 - entryProg) * 40}px rgba(${accent},${glow * 0.80})`,
        }} />
      )}

      {/* Three staggered shockwave rings after breakthrough */}
      {snapT > 0 && (
        <>
          <div style={{
            position:     "absolute",
            width:        cardW + pad + snapT * 280,
            height:       cardH + pad + snapT * 140,
            borderRadius: 16,
            border:       `1px solid rgba(${accent},${(1 - snapT) * 0.60})`,
            boxShadow:    `0 0 ${16 * (1 - snapT)}px rgba(${accent},${(1 - snapT) * 0.32})`,
          }} />
          {snapT > 0.11 && (
            <div style={{
              position:     "absolute",
              width:        cardW + pad + (snapT - 0.11) * 360,
              height:       cardH + pad + (snapT - 0.11) * 180,
              borderRadius: 16,
              border:       `1px solid rgba(${accent},${Math.max(0, 1 - snapT) * 0.40})`,
            }} />
          )}
          {snapT > 0.24 && (
            <div style={{
              position:     "absolute",
              width:        cardW + pad + (snapT - 0.24) * 440,
              height:       cardH + pad + (snapT - 0.24) * 220,
              borderRadius: 16,
              border:       `1px solid rgba(${accent},${Math.max(0, 1 - snapT) * 0.22})`,
            }} />
          )}
        </>
      )}
    </div>
  );
}

/* ── Portfolio section ────────────────────────────────────────────────────── */
export default function Portfolio() {
  const sectionRef = useRef<HTMLElement>(null);
  const [prog, setProg] = useState(0); // 0 → SCROLL_UNITS
  const [vpW,  setVpW]  = useState(1200); // viewport width for portal ring sizing
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    /* ENTER_T must match the ENTER constant in the card renderer below */
    const ENTER_T     = 0.65;
    const BURST_RANGE = 0.85; // burst covers full entry + brief holdover
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const totalH = el.offsetHeight - window.innerHeight;
      if (totalH <= 0) return;
      const scrolled = -el.getBoundingClientRect().top;
      const rawProg  = Math.max(0, Math.min(SCROLL_UNITS, (scrolled / totalH) * SCROLL_UNITS));
      setProg(rawProg);

      /* localT per card = (rawProg - cardIndex × UNITS_PER_CARD) / UNITS_PER_CARD
         This spreads each card's 0→1 animation over UNITS_PER_CARD scroll units,
         giving 1.5× more scroll travel per card for a slower, cinematic feel.
         Guard: scrolled > 0 so no burst fires while the section is below viewport. */
      let burstVal    = 0;
      let progressVal = 0;
      if (scrolled > 0) {
        for (let ci = 0; ci < N; ci++) {
          const lt = Math.max(0, Math.min(1, (rawProg - ci * UNITS_PER_CARD) / UNITS_PER_CARD));
          /* burst: sin envelope across entry + a bit beyond */
          if (lt > 0 && lt < BURST_RANGE) {
            burstVal = Math.max(burstVal, Math.sin((lt / BURST_RANGE) * Math.PI));
          }
          /* portalProgress — encoded as easeOutQuart so the wave ring radius
             tracks the card's ACTUAL visual scale, not a linear approximation */
          if (lt > 0 && lt < ENTER_T) {
            progressVal = Math.max(progressVal, easeOutQuart(lt / ENTER_T));
          } else if (lt >= ENTER_T) {
            progressVal = 1.0;
          }
        }
      }
      setPortalBurst(burstVal);
      setPortalProgress(progressVal);
    };
    const onResize = () => setVpW(window.innerWidth);
    onResize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  /* Header: visible on entry, fades as card 0 begins entering the wormhole */
  const headerOpacity = clamp01(1 - prog / 0.9);

  /* Scroll hint: fades faster so it doesn't compete with the wormhole */
  const hintOpacity = clamp01(1 - prog / 0.6);

  /* ── Mobile layout: simple vertical stack showing all 3 cards ── */
  if (isMobile) {
    return (
      <section
        id="portfolio"
        style={{ background: "transparent", padding: "clamp(60px,10vw,100px) clamp(16px,4vw,32px)", position: "relative", zIndex: 1 }}
      >
        {/* Header */}
        <div style={{ marginBottom: "clamp(36px,6vw,56px)" }}>
          <SectionLabel label="Our Work" />
          <h2 style={{
            fontFamily: "var(--font-outfit)",
            fontSize: "clamp(28px,7vw,44px)", fontWeight: 900,
            color: "var(--t1)", letterSpacing: -2, marginBottom: 12, lineHeight: 1.08,
          }}>
            Proven Results,{" "}
            <span style={{ color: "var(--accent)" }}>Real Impact</span>
          </h2>
          <p style={{ fontSize: 14, color: "var(--t3)", lineHeight: 1.8 }}>
            A glimpse of the systems we&apos;ve shipped — each solving a critical business problem at scale.
          </p>
        </div>

        {/* Cards — vertically stacked, same WormholeCard component */}
        <div style={{ display: "flex", flexDirection: "column", gap: 28, alignItems: "center" }}>
          {projects.map((p, i) => (
            <Reveal key={p.title} direction="up" delay={i * 0.12}>
              <WormholeCard p={p} idx={i} />
            </Reveal>
          ))}
        </div>

        <style>{`
          .wc-info {
            flex-direction: column !important;
            gap: 16px !important;
            padding: 16px 20px 20px !important;
          }
          .wc-btn {
            width: 100% !important;
            margin-top: 0 !important;
            padding: 12px !important;
            text-align: center !important;
          }
        `}</style>
      </section>
    );
  }

  /* ── Desktop layout: scroll-driven wormhole animation ── */
  return (
    <section
      id="portfolio"
      ref={sectionRef}
      style={{ height: `${SCROLL_UNITS * 100}vh`, position: "relative", background: "transparent" }}
    >
      {/* ── Header — outside sticky so portal glow cannot bleed into it.
           position:absolute inside the 300vh section; scrolls away naturally as
           the user progresses into the wormhole, and fades via headerOpacity. ── */}
      <div style={{
        position: "absolute",
        top: "clamp(40px,8vh,72px)",
        left: "clamp(24px,5vw,80px)",
        opacity: headerOpacity,
        pointerEvents: headerOpacity < 0.1 ? "none" : "auto",
        zIndex: 2,
      }}>
        <SectionLabel label="Our Work" />
        <h2 style={{
          fontFamily: "var(--font-outfit)",
          fontSize: "clamp(28px,4vw,52px)", fontWeight: 900,
          color: "var(--t1)", letterSpacing: -2, marginBottom: 12,
          textShadow: "0 2px 4px rgba(0,0,0,0.92), 0 10px 48px rgba(0,0,0,0.55)",
        }}>
          Proven Results,{" "}
          <span style={{ color: "var(--accent)" }}>Real Impact</span>
        </h2>
        <p style={{
          fontSize: 15, color: "var(--t3)", maxWidth: 520, lineHeight: 1.8,
          textShadow: "0 1px 3px rgba(0,0,0,0.9)",
        }}>
          A glimpse of the systems we&apos;ve shipped — each solving a critical business problem at scale.
        </p>
      </div>

      {/* ── Sticky viewport ─────────────────────────────────────────────── */}
      <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>

        {/* ── Portal wormhole rings — behind cards, independent of card scale ── */}
        {projects.map((p, i) => {
          const lt = clamp01((prog - i * UNITS_PER_CARD) / UNITS_PER_CARD);
          /* Render during entry + brief post-breakthrough snap phase */
          if (lt <= 0 || lt > 0.88) return null;
          return <PortalEffect key={`portal-${i}`} localT={lt} accent={p.accent} vpW={vpW} />;
        })}

        {/* ── Project cards ─────────────────────────────────────────────── */}
        {projects.map((p, i) => {
          /* localT: spread over UNITS_PER_CARD scroll units so entry feels slow and cinematic.
             At section entry (prog=0) localT=0 — card is invisible. Grows as user scrolls. */
          const localT = clamp01((prog - i * UNITS_PER_CARD) / UNITS_PER_CARD);
          if (localT <= 0) return null;

          const isLast  = i === N - 1;
          const ENTER   = 0.65;  // 0 → ENTER: slow wormhole approach from deep vanishing point
          const EXIT    = 0.88;  // EXIT → 1:  brief zoom-past exit

          let scale: number, opacity: number;

          if (localT < ENTER) {
            /* Entry: near-invisible speck → full size. Starts at 1% scale so the card
               truly appears to emerge from the wormhole's vanishing point. */
            const t = easeOutQuart(localT / ENTER);
            scale   = 0.01 + t * 0.99;
            opacity = Math.min(1, t * 1.4);
          } else if (isLast || localT < EXIT) {
            /* Hold at full size */
            scale   = 1;
            opacity = 1;
          } else {
            /* Exit: zooms past camera and fades */
            const t = easeInCubic((localT - EXIT) / (1 - EXIT));
            scale   = 1 + t * 2.4;
            opacity = 1 - t;
          }

          if (opacity < 0.005) return null;

          return (
            <div
              key={p.title}
              style={{
                position: "absolute",
                left: "50%", top: "50%",
                transform: `translate(-50%, -50%) scale(${scale})`,
                opacity,
                zIndex: i + 1,
                willChange: "transform, opacity",
              }}
            >
              <WormholeCard p={p} idx={i} />
            </div>
          );
        })}

        {/* ── Progress dots (right edge) ────────────────────────────────── */}
        <div style={{
          position: "absolute", right: "clamp(14px,3vw,36px)", top: "50%",
          transform: "translateY(-50%)",
          display: "flex", flexDirection: "column", gap: 10,
          opacity: Math.min(1, 0.5 + prog * 4),
          zIndex: 10,
        }}>
          {projects.map((_, i) => {
            const lt     = clamp01((prog - i * UNITS_PER_CARD) / UNITS_PER_CARD);
            const active = lt > 0.02 && lt < 0.90;
            const done   = lt >= 0.90;
            return (
              <div key={i} style={{
                height: 8,
                width: active ? 26 : 8,
                borderRadius: 4,
                background: active
                  ? "var(--accent)"
                  : done ? "rgba(255,255,255,0.38)" : "rgba(255,255,255,0.14)",
                boxShadow: active ? "0 0 10px var(--accent)" : "none",
                transition: "width .3s ease, background .3s ease, box-shadow .3s ease",
              }} />
            );
          })}
        </div>

        {/* ── Scroll hint ───────────────────────────────────────────────── */}
        <div style={{
          position: "absolute", bottom: "clamp(24px,5vh,48px)", left: "50%",
          transform: "translateX(-50%)",
          opacity: hintOpacity,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
          pointerEvents: "none", zIndex: 10,
        }}>
          <span style={{
            fontSize: 9, letterSpacing: ".2em", textTransform: "uppercase",
            color: "rgba(255,255,255,0.35)",
          }}>
            Scroll to explore
          </span>
          <div style={{
            width: 1, height: 28,
            background: "linear-gradient(to bottom, rgba(255,255,255,0.35), transparent)",
            animation: "portHint 1.6s ease-in-out infinite",
          }} />
        </div>

      </div>

      <style>{`
        @keyframes portHint {
          0%,100% { opacity:.35; transform:scaleY(.85); }
          50%      { opacity:1;   transform:scaleY(1); }
        }
        @media (max-width: 767px) {
          /* Stack title/desc above the button */
          .wc-info {
            flex-direction: column !important;
            gap: 16px !important;
            padding: 16px 20px 20px !important;
          }
          /* Button full width when stacked */
          .wc-btn {
            width: 100% !important;
            margin-top: 0 !important;
            padding: 12px !important;
            text-align: center !important;
          }
        }
      `}</style>
    </section>
  );
}
