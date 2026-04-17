"use client";
import React, { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import Reveal from "./Reveal";

function Counter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const dur   = 2000;
    const start = performance.now();
    const run   = (now: number) => {
      const p     = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setCount(Math.round(eased * target));
      if (p < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }, [inView, target]);

  return (
    <div ref={ref} style={{
      fontFamily: "var(--font-outfit)",
      fontSize: "clamp(44px,6vw,72px)",
      fontWeight: 900, letterSpacing: -3,
      color: "var(--t1)",
      display: "flex", alignItems: "baseline", justifyContent: "center", gap: 2,
      lineHeight: 1,
    }}>
      <span>{count}</span>
      <span style={{ color: "var(--accent)", fontSize: "0.6em" }}>{suffix}</span>
    </div>
  );
}

const stats = [
  { target: 50, suffix: "+", label: "Projects Delivered",  sub: "across 8 industries" },
  { target: 30, suffix: "+", label: "Happy Clients",       sub: "across Sri Lanka & beyond" },
  { target: 5,  suffix: "+", label: "Years of Expertise",  sub: "building enterprise systems" },
  { target: 99, suffix: "%", label: "Client Satisfaction", sub: "measured & verified" },
];

export default function Stats() {
  return (
    <section
      id="stats"
      style={{
        background: "transparent",
        padding: "clamp(60px,8vw,100px) clamp(24px,5vw,80px)",
        position: "relative", zIndex: 1, overflow: "hidden",
      }}
    >
      <div style={{ maxWidth: "var(--max-w)", margin: "0 auto" }}>

        <Reveal direction="scale">
          <div style={{
            height: 1,
            background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent)",
            marginBottom: "clamp(48px,7vw,80px)",
          }}/>
        </Reveal>

        <div className="stats-grid" style={{
          display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 0,
        }}>
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.1} direction="up">
              <div style={{
                textAlign: "center", padding: "0 24px",
                borderRight: i < stats.length - 1 ? "1px solid var(--border)" : "none",
                position: "relative",
              }}>
                <Counter target={s.target} suffix={s.suffix} />
                <div style={{
                  fontSize: 11, fontWeight: 700, color: "var(--t2)",
                  textTransform: "uppercase", letterSpacing: ".1em",
                  marginTop: 8, marginBottom: 4,
                }}>
                  {s.label}
                </div>
                <div style={{ fontSize: 10, color: "var(--t3)", letterSpacing: ".05em" }}>
                  {s.sub}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal direction="scale" delay={0.3}>
          <div style={{
            height: 1,
            background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent)",
            marginTop: "clamp(48px,7vw,80px)",
          }}/>
        </Reveal>
      </div>

      <style>{`
        @media(max-width:768px){
          .stats-grid{ grid-template-columns:repeat(2,1fr)!important; }
          .stats-grid > div { border-right:none!important; border-bottom:1px solid var(--border); padding:24px!important; }
          .stats-grid > div:nth-child(odd){ border-right:1px solid var(--border)!important; }
        }
        @media(max-width:400px){
          .stats-grid{ grid-template-columns:1fr!important; }
          .stats-grid > div { border-right:none!important; }
        }
      `}</style>
    </section>
  );
}
