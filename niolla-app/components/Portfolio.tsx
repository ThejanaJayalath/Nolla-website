"use client";
import { useRef, useState, useEffect } from "react";
import ProcessMobile from "./ProcessMobile";
import { SectionLabel } from "./Services";
import { setPortalBurst, setPortalProgress } from "@/lib/sectionScroll";

/* ── Wormhole sequence ───────────────────────────────────────────────────────
   6 Niolla-owned products fly through first (glass 3-D cards), then the 5-step
   delivery process from the 2026 company portfolio. ── */
type Item = {
  kind: "product" | "phase";
  n: string; title: string; tag: string; accent: string;
  desc: string; points: string[]; meta?: string; img?: number;
};
const steps: Item[] = [
  { kind: "product", n: "01", tag: "Insurance", title: "InsureEase", img: 15, accent: "64,140,255",
    meta: "Customer · LOLC Life Assurance",
    desc: "Our life insurance management system for web and mobile — plan selection, onboarding, policies, claims and payments in one place.",
    points: ["AI plan recommendation", "Real-time claims", "24/7 AI chat"] },
  { kind: "product", n: "02", tag: "Point of sale", title: "PositiQ · NIOLLA POS", img: 1, accent: "40,190,170",
    meta: "170+ locations island-wide",
    desc: "Local-first sales and inventory for shops with unreliable power or internet. Multi-branch billing with real-time analytics.",
    points: ["Works offline", "Multi-branch", "Live analytics"] },
  { kind: "product", n: "03", tag: "CRM", title: "NEXACHAT", accent: "150,110,255",
    meta: "One shared team inbox",
    desc: "Leads, customers and one inbox for WhatsApp, Facebook, Instagram, Telegram and web chat.",
    points: ["WhatsApp", "Instagram", "Telegram"] },
  { kind: "product", n: "04", tag: "Distribution", title: "NDE", img: 8, accent: "255,170,60",
    meta: "Niolla Distributed Engine",
    desc: "Stock, orders, routes and collections for distributors and wholesalers, with secure passcode sign-in.",
    points: ["Routes", "Collections", "Orders"] },
  { kind: "product", n: "05", tag: "Internal tool", title: "Niolla Desk", img: 9, accent: "255,120,160",
    meta: "Our own management workspace",
    desc: "Inquiries, proposals, projects, tasks, work logs, meetings and team performance together in one workspace.",
    points: ["Proposals", "Projects", "Work logs"] },
  { kind: "product", n: "06", tag: "Travel", title: "Niolla Travels", img: 7, accent: "90,200,255",
    meta: "travels.niolla.tech",
    desc: "A CRM for travel agencies — bookings, customers and staff with secure sign-in for every user.",
    points: ["Bookings", "Customers", "Staff"] },

  { kind: "phase", n: "01", tag: "Phase 01", title: "Discover", accent: "64,140,255",
    desc: "We learn how your business works and what you need the system to do — before a single screen is drawn.",
    points: ["Workshops", "Goals", "Roadmap"] },
  { kind: "phase", n: "02", tag: "Phase 02", title: "Define", accent: "150,110,255",
    desc: "You receive a written requirements document (SRS) with scope, timeline and cost, so you always know what is being built and for how much.",
    points: ["SRS document", "Scope", "Cost & timeline"] },
  { kind: "phase", n: "03", tag: "Phase 03", title: "Design", accent: "40,190,170",
    desc: "Screens are designed and reviewed with you before development starts — no surprises.",
    points: ["UI / UX", "Review", "Approval"] },
  { kind: "phase", n: "04", tag: "Phase 04", title: "Build", accent: "255,170,60",
    desc: "Agile development in stages, tested as we go, with regular progress updates.",
    points: ["Agile sprints", "Testing", "Updates"] },
  { kind: "phase", n: "05", tag: "Phase 05", title: "Launch", accent: "110,235,190",
    desc: "We deploy the system and stay on to support and improve it — we're your long-term tech partner.",
    points: ["Go-live", "Support", "Improve"] },
];

type Step = Item;
const N              = steps.length;
const UNITS_PER_CARD = 1.15;  // scroll units per card — controls how long the entry feels
const SCROLL_UNITS   = N * UNITS_PER_CARD; // total scroll units for the section

function clamp01(t: number) { return Math.max(0, Math.min(1, t)); }
function easeOutQuart(t: number) { return 1 - Math.pow(1 - t, 4); }
function easeInCubic(t: number) { return t * t * t; }

/* ── Wormhole content — a single process phase, CHROMELESS so the dot-matrix and
   cosmic background show straight through. No card / box / panel — just floating
   text framed by the portal ring overlay. ── */
function ProductWormholeCard({ s, idx }: { s: Step; idx: number }) {
  return (
    <div style={{
      width: "min(640px, 88vw)", position: "relative", padding: "clamp(22px,3vw,38px)", borderRadius: 28,
      background: "linear-gradient(155deg, rgba(24,28,44,.78), rgba(8,9,16,.72))",
      border: `1px solid rgba(${s.accent},.42)`, backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
      boxShadow: `0 40px 110px rgba(0,0,0,.65), 0 0 90px rgba(${s.accent},.22), inset 0 1px 0 rgba(255,255,255,.1)`,
      overflow: "hidden", textAlign: "left",
    }}>
      {s.img && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={`/projects/${s.img}.jpg`} alt={`${s.title} screenshot`} style={{
          width: "calc(100% + 2 * clamp(22px,3vw,38px))", margin: "calc(-1 * clamp(22px,3vw,38px)) calc(-1 * clamp(22px,3vw,38px)) 18px",
          height: 150, objectFit: "cover", objectPosition: "50% 62%", display: "block", position: "relative",
          maskImage: "linear-gradient(#000 70%, transparent)", WebkitMaskImage: "linear-gradient(#000 70%, transparent)", opacity: .9,
        }} />
      )}
      <div style={{ position: "absolute", top: -90, right: -70, width: 280, height: 280, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(${s.accent},.38), transparent 65%)`, pointerEvents: "none" }} />
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase", color: `rgb(${s.accent})`,
          background: `rgba(${s.accent},.12)`, border: `1px solid rgba(${s.accent},.35)`, padding: "5px 13px", borderRadius: 99 }}>
          {s.tag}
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".2em", color: "rgba(255,255,255,.62)", fontFamily: "var(--font-outfit)" }}>
          PRODUCT {String(idx + 1).padStart(2, "0")} / 06
        </span>
      </div>
      <h3 style={{ position: "relative", fontFamily: "var(--font-outfit)", fontSize: "clamp(34px,4.6vw,60px)", fontWeight: 900,
        color: "#fff", letterSpacing: -1.6, lineHeight: 1.02, marginBottom: 8, textShadow: `0 0 50px rgba(${s.accent},.45)` }}>
        {s.title}
      </h3>
      {s.meta && <div style={{ position: "relative", fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase",
        color: `rgba(${s.accent},.95)`, marginBottom: 16 }}>{s.meta}</div>}
      <p style={{ position: "relative", fontSize: "clamp(14px,1.3vw,16px)", lineHeight: 1.8, color: "rgba(255,255,255,.72)", marginBottom: 20, maxWidth: 520 }}>
        {s.desc}
      </p>
      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 8 }}>
        {s.points.map(pt => (
          <span key={pt} style={{ fontSize: 10, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: `rgb(${s.accent})`,
            background: `rgba(${s.accent},.09)`, border: `1px solid rgba(${s.accent},.28)`, borderRadius: 99, padding: "5px 13px" }}>{pt}</span>
        ))}
      </div>
    </div>
  );
}

function WormholeCard({ s, idx }: { s: Step; idx: number }) {
  if (s.kind === "product") return <ProductWormholeCard s={s} idx={idx} />;
  return (
    <div style={{
      width: "min(760px, 86vw)",
      padding: "0 24px",
      textAlign: "center",
      position: "relative",
      /* intentionally NO background / border / boxShadow / backdropFilter */
    }}>
      {/* Top labels — phase tag · counter */}
      <div style={{
        display: "flex", justifyContent: "center", alignItems: "center", gap: 14,
        marginBottom: 22,
      }}>
        <span style={{
          fontSize: 10, fontWeight: 800, letterSpacing: ".22em", textTransform: "uppercase",
          color: `rgba(${s.accent},1)`,
          textShadow: `0 0 20px rgba(${s.accent},0.7)`,
        }}>
          {s.tag}
        </span>
        <span style={{ width: 4, height: 4, borderRadius: "50%", background: `rgba(${s.accent},0.6)` }} />
        <span style={{
          fontSize: 11, fontWeight: 700, letterSpacing: ".2em",
          color: "rgba(255,255,255,0.35)", fontFamily: "var(--font-outfit)",
        }}>
          {String(idx - 5).padStart(2, "0")} / 05
        </span>
      </div>

      {/* Giant ghost number — transparent stroke, dots stay visible through it */}
      <div style={{
        fontFamily: "var(--font-outfit)",
        fontSize: "clamp(88px, 15vw, 190px)", fontWeight: 900, lineHeight: 1,
        letterSpacing: "-0.04em",
        color: "transparent",
        WebkitTextStroke: `1.5px rgba(${s.accent},0.55)`,
        userSelect: "none",
        marginBottom: 18,
        filter: `drop-shadow(0 0 38px rgba(${s.accent},0.35))`,
      }}>
        {s.n}
      </div>

      {/* Title */}
      <h3 style={{
        fontFamily: "var(--font-outfit)",
        fontSize: "clamp(30px, 4.4vw, 52px)", fontWeight: 900,
        color: "var(--t1)", letterSpacing: -1.2, marginBottom: 18, lineHeight: 1.05,
        textShadow: "0 2px 28px rgba(0,0,0,0.92)",
      }}>
        {s.title}
      </h3>

      {/* Description */}
      <p style={{
        fontSize: "clamp(14px, 1.4vw, 17px)", color: "rgba(255,255,255,0.74)",
        lineHeight: 1.85, maxWidth: 560, margin: "0 auto",
        textShadow: "0 1px 18px rgba(0,0,0,0.9)",
      }}>
        {s.desc}
      </p>
    </div>
  );
}


/* ── Portfolio section ────────────────────────────────────────────────────── */
function ProcessDesktop() {
  const sectionRef = useRef<HTMLElement>(null);
  const [prog, setProg] = useState(0); // 0 → SCROLL_UNITS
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
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  /* Header: visible on entry, fades as card 0 begins entering the wormhole */
  const headerOpacity = clamp01(1 - prog / 0.9);

  /* Scroll hint: fades faster so it doesn't compete with the wormhole */
  const hintOpacity = clamp01(1 - prog / 0.6);

  /* ── Desktop layout: scroll-driven wormhole animation ── */
  return (
    <section
      id="process"
      ref={sectionRef}
      style={{ height: `${SCROLL_UNITS * 100}vh`, position: "relative", background: "transparent" }}
    >
      <span id="services" aria-hidden style={{ position: "absolute", top: 0, left: 0 }} />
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
        <SectionLabel label="Built by Niolla" />
        <h2 style={{
          fontFamily: "var(--font-outfit)",
          fontSize: "clamp(28px,4vw,52px)", fontWeight: 900,
          color: "var(--t1)", letterSpacing: -2, marginBottom: 12,
          textShadow: "0 2px 4px rgba(0,0,0,0.92), 0 10px 48px rgba(0,0,0,0.55)",
        }}>
          Our Products &amp;{" "}
          <span style={{ color: "var(--accent)" }}>Proven Process</span>
        </h2>
        <p style={{
          fontSize: 15, color: "var(--t3)", maxWidth: 520, lineHeight: 1.8,
          textShadow: "0 1px 3px rgba(0,0,0,0.9)",
        }}>
          Six products we own and run, then the five-step process behind every system we deliver.
        </p>
      </div>

      {/* ── Sticky viewport ─────────────────────────────────────────────── */}
      <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>

        {/* ── Process step cards ────────────────────────────────────────── */}
        {steps.map((s, i) => {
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
              key={s.kind + s.n}
              style={{
                position: "absolute",
                left: "50%", top: "50%",
                transform: `translate(-50%, -50%) scale(${scale})`,
                opacity,
                zIndex: i + 1,
                willChange: "transform, opacity",
              }}
            >
              <WormholeCard s={s} idx={i} />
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
          {steps.map((_, i) => {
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

/* ── Public component: phones get a purpose-built section, everything else
      keeps the scroll-driven wormhole. ── */
export default function Portfolio() {
  const [mode, setMode] = useState<"ssr" | "mobile" | "desktop">("ssr");
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px), (max-aspect-ratio: 1/1)");
    const apply = () => setMode(mq.matches ? "mobile" : "desktop");
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  if (mode === "mobile") return <ProcessMobile steps={steps} />;
  if (mode === "desktop") return <ProcessDesktop />;
  /* before hydration: reserve the section so scroll position doesn't jump */
  return <section id="process" style={{ height: "100svh", background: "transparent" }} />;
}
