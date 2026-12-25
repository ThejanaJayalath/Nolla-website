"use client";
/**
 * ProcessMobile — "Our Proven Process" built from scratch for phones.
 *
 * It does NOT share anything with the desktop wormhole (global particle tube +
 * ring overlay).  It owns:
 *   • a sticky full-screen stage (svh units → no jump when the URL bar hides)
 *   • its own lightweight Three.js dot-tunnel that flies forward with scroll
 *     and re-tints itself to the accent colour of the active phase
 *   • four glass 3-D cards that fly out of the tunnel (translateZ + tilt),
 *     hold, then whoosh past the camera
 *   • a tappable step rail that jumps between phases
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLenis } from "./LenisProvider";

export type MobileStep = {
  n: string; title: string; desc: string; tag: string; accent: string;
  points: string[];
};

const PRE   = 0.7;   // intro units before card 1 starts (header + tunnel only)
const PER   = 1.0;   // scroll units per card
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp  = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn  = (t: number) => t * t * t;

const rgb = (s: string) => s.split(",").map(Number) as [number, number, number];

/* ═════════════ tunnel ═════════════ */
const RINGS = 34, PER_RING = 60, COUNT = RINGS * PER_RING;
const R = 5.2, FAR = -34, NEAR = 5, LEN = NEAR - FAR;

const vert = /* glsl */ `
  attribute float aSeed;
  uniform float uPx;
  uniform float uTime;
  uniform float uBoost;
  varying float vA;
  varying float vSeed;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float d = max(-mv.z, 0.4);
    float depthT = clamp((position.z + 34.0) / 39.0, 0.0, 1.0);
    // near points fade out so they never blob over the card
    float nearFade = 1.0 - smoothstep(0.80, 1.0, depthT);
    float farFade  = smoothstep(0.0, 0.18, depthT);
    vA = nearFade * farFade * (0.6 + 0.4 * depthT);
    vSeed = aSeed;
    float tw = 0.75 + 0.25 * sin(uTime * 2.0 + aSeed * 40.0);
    gl_PointSize = min((2.6 + aSeed * 2.4 + uBoost * 1.4) * tw * (15.0 / d), 9.0) * uPx;
    gl_Position = projectionMatrix * mv;
  }
`;
const frag = /* glsl */ `
  precision mediump float;
  uniform vec3 uColor;
  varying float vA;
  varying float vSeed;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = dot(c, c);
    if (r > 0.25) discard;
    float soft = 1.0 - smoothstep(0.02, 0.25, r);
    float core = exp(-r * 22.0);
    vec3 col = mix(vec3(1.0), uColor, 0.55 + 0.35 * vSeed);
    gl_FragColor = vec4(col * (0.7 + core), (soft * 0.8 + core) * vA);
  }
`;

type Shared = { p: number; color: THREE.Color; boost: number };

function Tunnel({ shared }: { shared: React.MutableRefObject<Shared> }) {
  const { geo, mat, seeds } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const seed = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) seed[i] = Math.random();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag,
      uniforms: {
        uPx: { value: 1 }, uTime: { value: 0 }, uBoost: { value: 0 },
        uColor: { value: new THREE.Color(1, 1, 1) },
      },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    return { geo: g, mat: m, seeds: seed };
  }, []);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  useFrame(({ clock, gl, camera }) => {
    const t = clock.getElapsedTime();
    const sh = shared.current;
    mat.uniforms.uPx.value = gl.getPixelRatio();
    mat.uniforms.uTime.value = t;
    mat.uniforms.uBoost.value = sh.boost;
    (mat.uniforms.uColor.value as THREE.Color).lerp(sh.color, 0.08);

    const travel = sh.p * 9 + t * 0.9;
    const arr = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < COUNT; i++) {
      const ring = (i / PER_RING) | 0;
      const k = i % PER_RING;
      let z = FAR + (ring / RINGS) * LEN + travel;
      z = (((z - FAR) % LEN) + LEN) % LEN + FAR;
      const dT = (z - FAR) / LEN;
      const ang = (k / PER_RING) * Math.PI * 2 + ring * 0.21 + t * 0.05 + sh.p * 0.6;
      const rad = R + 0.22 * Math.sin(dT * 12 - t * 1.6 + seeds[i] * 6) + (1 - dT) * 0.6;
      // the tunnel snakes: offset grows with distance → feels like a curved wormhole
      const sway = (1 - dT) * (1 - dT);
      arr[i * 3]     = rad * Math.cos(ang) + Math.sin(t * 0.35 + sh.p) * 1.6 * sway;
      arr[i * 3 + 1] = rad * Math.sin(ang) + Math.cos(t * 0.27 + sh.p * 1.3) * 1.2 * sway;
      arr[i * 3 + 2] = z;
    }
    geo.attributes.position.needsUpdate = true;
    camera.rotation.z = Math.sin(t * 0.12 + sh.p * 2) * 0.05;
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/* ═════════════ section ═════════════ */
export default function ProcessMobile({ steps, wide = false }: { steps: MobileStep[]; wide?: boolean }) {
  const N = steps.length;
  const TOTAL = PRE + N * PER;              // scroll units
  const heightSvh = (TOTAL + 1) * 100;      // + one screen for the pinned stage

  const sectionRef = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const [p, setP] = useState(0);
  const target = useRef(0);
  const shown  = useRef(0);
  const raf    = useRef(0);
  const shared = useRef<Shared>({ p: 0, color: new THREE.Color(1, 1, 1), boost: 0 });

  useEffect(() => {
    const read = () => {
      const el = sectionRef.current;
      if (!el) return;
      const room = el.offsetHeight - window.innerHeight;
      if (room <= 0) return;
      const scrolled = -el.getBoundingClientRect().top;
      target.current = clamp(scrolled / room) * TOTAL;
    };
    const loop = () => {
      const diff = target.current - shown.current;
      shown.current += diff * 0.14;
      if (Math.abs(diff) < 0.0008) shown.current = target.current;
      shared.current.p = shown.current;
      shared.current.boost = clamp(Math.abs(diff) * 3, 0, 1.4);
      setP(shown.current);
      if (shown.current !== target.current) raf.current = requestAnimationFrame(loop);
      else raf.current = 0;
    };
    const kick = () => { read(); if (!raf.current) raf.current = requestAnimationFrame(loop); };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    kick();
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [TOTAL]);

  /* active phase → tunnel colour */
  const active = clamp(Math.floor(p - PRE + 0.55), 0, N - 1);
  useEffect(() => {
    const [r, g, b] = rgb(steps[active].accent);
    shared.current.color.setRGB(r / 255, g / 255, b / 255);
  }, [active, steps]);
  const accent = steps[active].accent;

  const goTo = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const room = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + ((PRE + i + 0.5) / TOTAL) * room;
    if (lenis) lenis.scrollTo(y, { duration: 1.3 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const intro = clamp(1 - p / (PRE * 0.9));          // header visibility
  const hint  = clamp(1 - p / 0.5);

  return (
    <section
      id="process"
      ref={sectionRef}
      style={{ height: `${heightSvh}svh`, position: "relative", background: "#050505", zIndex: 2 }}
    >
      {/* soft entry / exit so the dedicated wormhole fades in from the particle page */}
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: "-22vh", height: "22vh", pointerEvents: "none", background: "linear-gradient(to bottom, rgba(5,5,5,0), #050505)" }} />
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: "-22vh", height: "22vh", pointerEvents: "none", background: "linear-gradient(to top, rgba(5,5,5,0), #050505)" }} />
      <div style={{
        position: "sticky", top: 0, height: "100svh", overflow: "hidden",
        perspective: "820px", perspectiveOrigin: "50% 46%",
      }}>
        {/* tunnel canvas */}
        <div style={{ position: "absolute", inset: 0 }}>
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, 6], fov: 72 }}
            gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
            style={{ width: "100%", height: "100%" }}
          >
            <Tunnel shared={shared} />
          </Canvas>
        </div>

        {/* vanishing-point glow, tinted by the active phase */}
        <div style={{
          position: "absolute", left: "50%", top: "46%", width: "120vw", height: "120vw",
          transform: "translate(-50%,-50%)", pointerEvents: "none",
          background: `radial-gradient(circle, rgba(${accent},0.20) 0%, rgba(${accent},0.06) 28%, transparent 60%)`,
          transition: "background .8s ease",
        }} />
        {/* edge vignette */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: "radial-gradient(ellipse 90% 70% at 50% 46%, transparent 40%, rgba(5,5,5,0.92) 100%)",
        }} />

        {/* intro header */}
        <div style={{
          position: "absolute", left: 0, right: 0, top: "50%", padding: "0 24px",
          textAlign: "center", pointerEvents: "none",
          opacity: intro,
          transform: `translate3d(0, calc(-50% - ${(1 - intro) * 40}px), ${(1 - intro) * 260}px) scale(${1 + (1 - intro) * 0.25})`,
          filter: `blur(${(1 - intro) * 6}px)`,
        }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 16,
            fontSize: 10, fontWeight: 800, letterSpacing: ".22em", textTransform: "uppercase",
            color: "var(--t2)",
          }}>
            <span style={{ width: 22, height: 1, background: "rgba(255,255,255,.4)" }} />
            How We Work
            <span style={{ width: 22, height: 1, background: "rgba(255,255,255,.4)" }} />
          </div>
          <h2 style={{
            fontFamily: "var(--font-outfit)", fontSize: "clamp(34px, 10.5vw, 48px)",
            fontWeight: 900, color: "#fff", letterSpacing: -1.5, lineHeight: 1.05, marginBottom: 14,
          }}>
            Our <span style={{ display: "block" }}>Proven Process</span>
          </h2>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,.6)", lineHeight: 1.7, maxWidth: 300, margin: "0 auto" }}>
            Four phases. On time, on budget, zero surprises.
          </p>
        </div>

        {/* cards */}
        {steps.map((s, i) => {
          const lt = p - PRE - i * PER;          // -∞ … +∞, card lives in 0…1
          if (lt <= 0 || lt >= (i === N - 1 ? 99 : 1)) return null;
          const last = i === N - 1;
          const side = i % 2 === 0 ? 1 : -1;

          let z = 0, rx = 0, ry = 0, op = 1, blur = 0, sc = 1;
          if (lt < 0.34) {
            const e = easeOut(lt / 0.34);
            z = lerp(-900, 0, e); rx = lerp(22, 0, e); ry = lerp(26 * side, 0, e);
            op = clamp(e * 1.6); blur = (1 - e) * 5; sc = lerp(0.5, 1, e);
          } else if (last || lt < 0.78) {
            const h = (lt - 0.34) / 0.44;         // slow floating tilt while reading
            ry = Math.sin(h * Math.PI) * -5 * side;
            rx = Math.cos(h * Math.PI) * 2.5;
          } else {
            const e = easeIn((lt - 0.78) / 0.22);
            z = lerp(0, 700, e); rx = lerp(0, -14, e); ry = lerp(0, -20 * side, e);
            op = 1 - e; blur = e * 8; sc = 1;
          }
          const a = s.accent;
          return (
            <div
              key={s.n}
              style={{
                position: "absolute", left: "50%", top: "44%", width: wide ? "min(86vw, 640px)" : "min(88vw, 460px)",
                transform: `translate(-50%, -50%) translate3d(0,0,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`,
                opacity: op, filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
                willChange: "transform, opacity", zIndex: 5 + i, pointerEvents: "none",
              }}
            >
              <div style={{
                position: "relative", overflow: "hidden", borderRadius: 24, padding: "22px 22px 24px",
                background: "linear-gradient(155deg, rgba(24,24,28,.82), rgba(8,8,10,.80))",
                border: `1px solid rgba(${a},.38)`,
                boxShadow: `0 30px 70px rgba(0,0,0,.65), 0 0 50px rgba(${a},.18), inset 0 1px 0 rgba(255,255,255,.08)`,
                backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
              }}>
                {/* accent sheen */}
                <div style={{
                  position: "absolute", top: -80, right: -60, width: 220, height: 220, borderRadius: "50%",
                  background: `radial-gradient(circle, rgba(${a},.35), transparent 65%)`, pointerEvents: "none",
                }} />
                <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{
                    fontSize: 10, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase",
                    color: `rgb(${a})`, background: `rgba(${a},.12)`, border: `1px solid rgba(${a},.35)`,
                    padding: "5px 12px", borderRadius: 20,
                  }}>{s.tag}</span>
                  <span style={{ fontFamily: "var(--font-outfit)", fontSize: 11, fontWeight: 700, letterSpacing: ".18em", color: "rgba(255,255,255,.4)" }}>
                    {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
                  </span>
                </div>

                <div style={{
                  position: "relative", fontFamily: "var(--font-outfit)", fontWeight: 900, lineHeight: .95,
                  fontSize: wide ? "clamp(100px, 11vw, 150px)" : "clamp(84px, 26vw, 116px)", letterSpacing: "-0.05em", margin: "14px 0 6px",
                  color: "transparent", WebkitTextStroke: `1.5px rgba(${a},.7)`,
                  filter: `drop-shadow(0 0 22px rgba(${a},.4))`,
                }}>{s.n}</div>

                <h3 style={{
                  position: "relative", fontFamily: "var(--font-outfit)", fontSize: "clamp(26px, 7.6vw, 32px)",
                  fontWeight: 900, color: "#fff", letterSpacing: -.8, marginBottom: 10,
                }}>{s.title}</h3>
                <p style={{ position: "relative", fontSize: wide ? 15.5 : 13.5, lineHeight: 1.7, color: "rgba(255,255,255,.72)" }}>
                  {s.desc}
                </p>

                <ul style={{ position: "relative", listStyle: "none", display: "flex", flexWrap: "wrap", gap: 6, marginTop: 16 }}>
                  {s.points.map(pt => (
                    <li key={pt} style={{
                      fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase",
                      color: `rgba(${a},1)`, background: `rgba(${a},.08)`, border: `1px solid rgba(${a},.22)`,
                      borderRadius: 20, padding: "4px 10px",
                    }}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}

        {/* step rail — tap to jump */}
        <div style={{
          position: "absolute", left: 20, right: 20, bottom: "max(104px, calc(env(safe-area-inset-bottom) + 96px))",
          zIndex: 20, display: "flex", gap: 8,
          opacity: clamp((p - PRE * 0.6) * 3), pointerEvents: p > PRE * 0.6 ? "auto" : "none",
        }}>
          {steps.map((s, i) => {
            const fill = clamp(p - PRE - i * PER + 0.15) ;
            const on = i === active;
            return (
              <button
                key={s.n} onClick={() => goTo(i)} aria-label={`Go to ${s.title}`}
                style={{ flex: 1, background: "none", border: 0, padding: "10px 0 0", textAlign: "left", cursor: "pointer" }}
              >
                <div style={{ height: 3, borderRadius: 2, background: "rgba(255,255,255,.14)", overflow: "hidden" }}>
                  <div style={{
                    height: "100%", width: `${fill * 100}%`, borderRadius: 2,
                    background: `rgb(${s.accent})`, boxShadow: on ? `0 0 10px rgb(${s.accent})` : "none",
                  }} />
                </div>
                <div style={{
                  marginTop: 7, fontSize: 9, fontWeight: 800, letterSpacing: ".14em", textTransform: "uppercase",
                  color: on ? "#fff" : "rgba(255,255,255,.35)", transition: "color .3s",
                }}>{s.n} {s.title}</div>
              </button>
            );
          })}
        </div>

        {/* scroll hint */}
        <div style={{
          position: "absolute", bottom: "max(130px, calc(env(safe-area-inset-bottom) + 122px))", left: "50%",
          transform: "translateX(-50%)", opacity: hint, pointerEvents: "none",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 6, zIndex: 10,
        }}>
          <span style={{ fontSize: 9, letterSpacing: ".22em", textTransform: "uppercase", color: "rgba(255,255,255,.45)" }}>
            Scroll to enter
          </span>
          <div style={{ width: 1, height: 26, background: "linear-gradient(to bottom, rgba(255,255,255,.5), transparent)", animation: "portHint 1.6s ease-in-out infinite" }} />
        </div>
      </div>

      <style>{`
        @keyframes portHint { 0%,100%{opacity:.35;transform:scaleY(.85)} 50%{opacity:1;transform:scaleY(1)} }
      `}</style>
    </section>
  );
}
