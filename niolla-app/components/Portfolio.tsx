"use client";
import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { SectionLabel } from "./Services";
import Reveal from "./Reveal";
import { setPortalBurst, setPortalProgress } from "@/lib/sectionScroll";

/* ── Process step data ────────────────────────────────────────────────────── */
const steps = [
  {
    n: "01",
    title: "Discovery",
    desc: "Deep-dive into your business goals and technical needs. We map every workflow and define measurable KPIs before writing a single line of code.",
    tag: "Phase 01",
    accent: "64,140,255",
  },
  {
    n: "02",
    title: "Design",
    desc: "UI/UX wireframes, system architecture, and database schema. You approve every screen before development starts — no surprises.",
    tag: "Phase 02",
    accent: "150,110,255",
  },
  {
    n: "03",
    title: "Development",
    desc: "Agile sprints with weekly demos. Clean, documented code with automated testing and security reviews at every milestone.",
    tag: "Phase 03",
    accent: "40,190,170",
  },
  {
    n: "04",
    title: "Deployment",
    desc: "Smooth production launch with staff training and full handover. We don't vanish after go-live — we're your long-term tech partner.",
    tag: "Phase 04",
    accent: "255,170,60",
  },
];

type Step = typeof steps[0];
const N              = steps.length;
const UNITS_PER_CARD = 1.5;  // scroll units per card — controls how long the entry feels
const SCROLL_UNITS   = N * UNITS_PER_CARD; // total scroll units for the section

function clamp01(t: number) { return Math.max(0, Math.min(1, t)); }
function easeOutQuart(t: number) { return 1 - Math.pow(1 - t, 4); }
function easeInCubic(t: number) { return t * t * t; }

/* ── Wormhole content — a single process phase, CHROMELESS so the dot-matrix and
   cosmic background show straight through. No card / box / panel — just floating
   text framed by the portal ring overlay. ── */
function WormholeCard({ s, idx }: { s: Step; idx: number }) {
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
          {String(idx + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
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


/* ── Mobile wormhole card — scroll-driven scale emergence + particle burst ── */
function MobileWormholeCard({ s, idx }: { s: Step; idx: number }) {
  const wrapRef    = useRef<HTMLDivElement>(null);
  const cardRef    = useRef<HTMLDivElement>(null);
  const enteredRef = useRef(false);
  const [entered, setEntered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start 92%", "center 54%"],
  });

  const scale   = useTransform(scrollYProgress, [0, 0.72], [0.015, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.35], [0, 1]);

  useEffect(() => {
    const unsub = scrollYProgress.on("change", v => {
      /* drive the existing 3-D particle wave-ring system */
      if (v > 0 && v < 1) {
        const t = Math.min(v / 0.72, 1);
        setPortalBurst(Math.sin(t * Math.PI) * 0.78);
        setPortalProgress(t);
      }

      /* chromatic aberration — red/blue shadow split during entry, clears on arrival */
      if (cardRef.current) {
        const offset = Math.max(0, (1 - Math.min(v / 0.70, 1)) * 5);
        cardRef.current.style.filter = offset > 0.15
          ? `drop-shadow(${offset.toFixed(2)}px 0 2px rgba(255,40,140,0.55)) drop-shadow(-${offset.toFixed(2)}px 0 2px rgba(0,200,255,0.55))`
          : "";
      }

      /* one-shot ring burst trigger */
      if (v > 0.08 && !enteredRef.current) {
        enteredRef.current = true;
        setEntered(true);
      }
    });
    return unsub;
  }, [scrollYProgress]);

  return (
    <div ref={wrapRef} style={{
      position: "relative", minHeight: "76vh",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>

      {/* Portal ring burst — fires once on first entry */}
      {entered && (
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          pointerEvents: "none",
        }}>
          {[62, 128, 206, 296].map((r, i) => (
            <div key={i} style={{
              position: "absolute",
              width: r * 2, height: r * 2,
              borderRadius: "50%",
              border: `1px solid rgba(${s.accent},${0.88 - i * 0.17})`,
              boxShadow: `0 0 ${Math.round(r * 0.2)}px rgba(${s.accent},0.45)`,
              animation: `mRingBurst 1.4s cubic-bezier(.15,.85,.25,1) ${(i * 0.11).toFixed(2)}s forwards`,
            }} />
          ))}
          {/* Event horizon disc */}
          <div style={{
            position: "absolute",
            width: 54, height: 54,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(${s.accent},0.92) 0%, rgba(${s.accent},0.28) 44%, transparent 70%)`,
            boxShadow: `0 0 32px rgba(${s.accent},0.55), 0 0 70px rgba(${s.accent},0.20)`,
            animation: "mHorizonBurst 1.0s ease-out forwards",
          }} />
        </div>
      )}

      {/* Card — scale from vanishing point + chromatic aberration ref */}
      <motion.div ref={cardRef} style={{ scale, opacity }}>
        <WormholeCard s={s} idx={idx} />
      </motion.div>
    </div>
  );
}

/* ── Portfolio section ────────────────────────────────────────────────────── */
export default function Portfolio() {
  const sectionRef = useRef<HTMLElement>(null);
  const [prog, setProg] = useState(0); // 0 → SCROLL_UNITS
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

  /* ── Mobile layout: simple vertical stack showing all steps ── */
  if (isMobile) {
    return (
      <section
        id="process"
        style={{ background: "transparent", padding: "clamp(60px,10vw,100px) clamp(16px,4vw,32px)", position: "relative", zIndex: 1 }}
      >
        {/* Header */}
        <div style={{ marginBottom: "clamp(36px,6vw,56px)" }}>
          <SectionLabel label="How We Work" />
          <h2 style={{
            fontFamily: "var(--font-outfit)",
            fontSize: "clamp(28px,7vw,44px)", fontWeight: 900,
            color: "var(--t1)", letterSpacing: -2, marginBottom: 12, lineHeight: 1.08,
          }}>
            Our{" "}
            <span style={{ color: "var(--accent)" }}>Proven Process</span>
          </h2>
          <p style={{ fontSize: 14, color: "var(--t3)", lineHeight: 1.8 }}>
            Every project follows our battle-tested methodology — on time, on budget, zero surprises.
          </p>
        </div>

        {/* Wormhole cards — each emerges from vanishing point on scroll */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {steps.map((s, i) => (
            <MobileWormholeCard key={s.n} s={s} idx={i} />
          ))}
        </div>

        <style>{`
          @keyframes mRingBurst {
            0%   { transform: scale(0.08); opacity: 1; }
            65%  { opacity: 0.55; }
            100% { transform: scale(1);    opacity: 0; }
          }
          @keyframes mHorizonBurst {
            0%   { opacity: 1;   transform: scale(0.25); }
            55%  { opacity: 0.75; }
            100% { opacity: 0;   transform: scale(1.8);  }
          }
        `}</style>
      </section>
    );
  }

  /* ── Desktop layout: scroll-driven wormhole animation ── */
  return (
    <section
      id="process"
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
        <SectionLabel label="How We Work" />
        <h2 style={{
          fontFamily: "var(--font-outfit)",
          fontSize: "clamp(28px,4vw,52px)", fontWeight: 900,
          color: "var(--t1)", letterSpacing: -2, marginBottom: 12,
          textShadow: "0 2px 4px rgba(0,0,0,0.92), 0 10px 48px rgba(0,0,0,0.55)",
        }}>
          Our{" "}
          <span style={{ color: "var(--accent)" }}>Proven Process</span>
        </h2>
        <p style={{
          fontSize: 15, color: "var(--t3)", maxWidth: 520, lineHeight: 1.8,
          textShadow: "0 1px 3px rgba(0,0,0,0.9)",
        }}>
          Every project follows our battle-tested methodology — on time, on budget, zero surprises.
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
              key={s.n}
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
