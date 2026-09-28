"use client";
import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SectionLabel } from "./Services";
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


/* ══════════════════════════════════════════════════════════════════════════
   MOBILE DOT TUNNEL — lightweight Three.js wormhole.
   600 white dot-rings in a tube, same aesthetic as the global ParticleSystem.
   Module-level singleton avoids React re-renders inside the animation loop.
   ══════════════════════════════════════════════════════════════════════════ */
let _mobProg = 0; // updated by Portfolio scroll handler

const MOB_COUNT    = 600;
const MOB_RINGS    = 15;
const MOB_PER_RING = Math.ceil(MOB_COUNT / MOB_RINGS); // 40
const MOB_R        = 9.0;
const MOB_FAR      = -16.0;
const MOB_NEAR     =   5.5;
const MOB_LEN      = MOB_NEAR - MOB_FAR;  // 21.5
const MOB_TRAVEL   = 22.0;
const MOB_AUTO     =  0.10;

const mobVert = /* glsl */`
  attribute float aBri;
  varying   float vBri;
  void main() {
    vBri         = aBri;
    vec4  mv     = modelViewMatrix * vec4(position, 1.0);
    float depth  = max(-mv.z, 0.3);
    gl_PointSize = min((1.6 + vBri * 1.4) * (11.0 / depth), 5.0);
    gl_Position  = projectionMatrix * mv;
  }
`;

const mobFrag = /* glsl */`
  varying float vBri;
  void main() {
    vec2  c    = gl_PointCoord - 0.5;
    float r    = dot(c, c);
    if (r > 0.25) discard;
    float edge = 1.0 - smoothstep(0.06, 0.25, r);
    float core = exp(-r * 20.0) * vBri * 2.0;
    gl_FragColor = vec4(1.0, 1.0, 1.0, edge * (0.25 + vBri * 0.85) + core);
  }
`;

function MobDotScene() {
  const phases = useMemo(() => {
    const p = new Float32Array(MOB_COUNT);
    for (let i = 0; i < MOB_COUNT; i++) p[i] = Math.random() * Math.PI * 2;
    return p;
  }, []);

  const geo = useMemo(() => {
    const pos = new Float32Array(MOB_COUNT * 3);
    const bri = new Float32Array(MOB_COUNT);
    for (let i = 0; i < MOB_COUNT; i++) {
      const ring   = Math.floor(i / MOB_PER_RING);
      const inRing = i % MOB_PER_RING;
      const angle  = (inRing / MOB_PER_RING) * Math.PI * 2 + ring * 0.18;
      pos[i*3]   = MOB_R * Math.cos(angle);
      pos[i*3+1] = MOB_R * Math.sin(angle);
      pos[i*3+2] = MOB_FAR + (ring / MOB_RINGS) * MOB_LEN;
      bri[i]     = 0.3 + Math.random() * 0.4;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aBri",     new THREE.BufferAttribute(bri, 1));
    return g;
  }, []);

  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader:   mobVert,
    fragmentShader: mobFrag,
    uniforms:       {},
    transparent:    true,
    depthWrite:     false,
    blending:       THREE.AdditiveBlending,
  }), []);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  useFrame(({ clock }) => {
    const t      = clock.getElapsedTime();
    const zOff   = (_mobProg / SCROLL_UNITS) * MOB_TRAVEL + t * MOB_AUTO;
    const posArr = geo.attributes.position.array as Float32Array;
    const briArr = geo.attributes.aBri.array    as Float32Array;

    for (let i = 0; i < MOB_COUNT; i++) {
      const ring   = Math.floor(i / MOB_PER_RING);
      const inRing = i % MOB_PER_RING;

      const baseAng = (inRing / MOB_PER_RING) * Math.PI * 2 + ring * 0.18;
      const ang     = baseAng + t * 0.007;

      const baseZ  = MOB_FAR + (ring / MOB_RINGS) * MOB_LEN;
      let   worldZ = baseZ + zOff;
      worldZ = ((worldZ - MOB_FAR) % MOB_LEN + MOB_LEN) % MOB_LEN + MOB_FAR;

      const wobble = 0.07 * Math.sin(t * 1.6 + phases[i]);
      posArr[i*3]   = (MOB_R + wobble) * Math.cos(ang);
      posArr[i*3+1] = (MOB_R + wobble) * Math.sin(ang);
      posArr[i*3+2] = worldZ;

      const depthT   = (worldZ - MOB_FAR) / MOB_LEN;
      const depthB   = depthT * depthT * (3 - 2 * depthT);
      const shimmer  = Math.sin(t * 1.8 + ring * 0.55) * 0.07;
      const rawPulse = Math.sin(depthT * Math.PI * 5.0 - t * 3.5);
      const pulse    = rawPulse > 0 ? rawPulse * rawPulse * 0.4 : 0;
      briArr[i] = Math.max(0, Math.min(1, depthB * 0.88 + shimmer * depthT + pulse * depthT));
    }

    geo.attributes.position.needsUpdate = true;
    geo.attributes.aBri.needsUpdate     = true;
  });

  return <points geometry={geo} material={mat} />;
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
      _mobProg = rawProg;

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

  /* ── Mobile layout: sticky wormhole with dedicated dot-tunnel canvas ── */
  if (isMobile) {
    return (
      <section
        id="process"
        ref={sectionRef}
        style={{ height: `${SCROLL_UNITS * 100}vh`, position: "relative", background: "transparent" }}
      >
        {/* Header — absolute, scrolls away as wormhole begins */}
        <div style={{
          position: "absolute",
          top: "clamp(32px,6vh,56px)",
          left: "clamp(16px,4vw,32px)",
          opacity: headerOpacity,
          pointerEvents: headerOpacity < 0.1 ? "none" : "auto",
          zIndex: 2,
        }}>
          <SectionLabel label="How We Work" />
          <h2 style={{
            fontFamily: "var(--font-outfit)",
            fontSize: "clamp(26px,7vw,42px)", fontWeight: 900,
            color: "var(--t1)", letterSpacing: -2, marginBottom: 10, lineHeight: 1.08,
            textShadow: "0 2px 4px rgba(0,0,0,0.92)",
          }}>
            Our{" "}
            <span style={{ color: "var(--accent)" }}>Proven Process</span>
          </h2>
          <p style={{ fontSize: 13, color: "var(--t3)", maxWidth: 300, lineHeight: 1.8,
            textShadow: "0 1px 3px rgba(0,0,0,0.9)" }}>
            Every project follows our battle-tested methodology — on time, on budget, zero surprises.
          </p>
        </div>

        {/* Sticky viewport */}
        <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>

          {/* Three.js dot-tunnel canvas */}
          <div style={{ position: "absolute", inset: 0 }}>
            <Canvas
              camera={{ position: [0, 0, 6], fov: 70 }}
              gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
              style={{ width: "100%", height: "100%" }}
            >
              <MobDotScene />
            </Canvas>
          </div>

          {/* Cards — same scale-from-vanishing-point logic as desktop */}
          {steps.map((s, i) => {
            const localT = clamp01((prog - i * UNITS_PER_CARD) / UNITS_PER_CARD);
            if (localT <= 0) return null;

            const isLast = i === N - 1;
            const ENTER  = 0.65;
            const EXIT   = 0.88;

            let scale: number, opacity: number;
            if (localT < ENTER) {
              const t = easeOutQuart(localT / ENTER);
              scale   = 0.01 + t * 0.99;
              opacity = Math.min(1, t * 1.4);
            } else if (isLast || localT < EXIT) {
              scale   = 1;
              opacity = 1;
            } else {
              const t = easeInCubic((localT - EXIT) / (1 - EXIT));
              scale   = 1 + t * 2.4;
              opacity = 1 - t;
            }

            if (opacity < 0.005) return null;

            return (
              <div
                key={s.n}
                style={{
                  position: "absolute", left: "50%", top: "50%",
                  transform: `translate(-50%, -50%) scale(${scale})`,
                  opacity, zIndex: i + 1,
                  willChange: "transform, opacity",
                }}
              >
                <WormholeCard s={s} idx={i} />
              </div>
            );
          })}

          {/* Progress dots */}
          <div style={{
            position: "absolute", right: 14, top: "50%",
            transform: "translateY(-50%)",
            display: "flex", flexDirection: "column", gap: 8,
            opacity: Math.min(1, 0.5 + prog * 4), zIndex: 10,
          }}>
            {steps.map((_, i) => {
              const lt     = clamp01((prog - i * UNITS_PER_CARD) / UNITS_PER_CARD);
              const active = lt > 0.02 && lt < 0.90;
              const done   = lt >= 0.90;
              return (
                <div key={i} style={{
                  height: 7, width: active ? 22 : 7,
                  borderRadius: 4,
                  background: active ? "var(--accent)"
                    : done ? "rgba(255,255,255,0.38)" : "rgba(255,255,255,0.14)",
                  boxShadow: active ? "0 0 8px var(--accent)" : "none",
                  transition: "width .3s ease, background .3s ease",
                }} />
              );
            })}
          </div>

          {/* Scroll hint */}
          <div style={{
            position: "absolute", bottom: "clamp(20px,4vh,36px)", left: "50%",
            transform: "translateX(-50%)",
            opacity: hintOpacity,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
            pointerEvents: "none", zIndex: 10,
          }}>
            <span style={{ fontSize: 8, letterSpacing: ".2em", textTransform: "uppercase",
              color: "rgba(255,255,255,0.35)" }}>
              Scroll to explore
            </span>
            <div style={{
              width: 1, height: 22,
              background: "linear-gradient(to bottom, rgba(255,255,255,0.35), transparent)",
              animation: "portHint 1.6s ease-in-out infinite",
            }} />
          </div>
        </div>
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
