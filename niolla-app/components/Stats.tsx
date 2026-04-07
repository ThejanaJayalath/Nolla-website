"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

function Counter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const dur = 2200;
    const start = performance.now();
    const run = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * target));
      if (p < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }, [inView, target]);

  return (
    <div ref={ref} style={{ fontFamily:"var(--font-outfit)", fontSize:"clamp(42px,5.5vw,68px)",
      fontWeight:900, color:"var(--t1)", letterSpacing:-3,
      display:"flex", alignItems:"baseline", justifyContent:"center", gap:2 }}>
      <span>{count}</span>
      <span style={{ color:"var(--accent)", fontSize:"0.75em" }}>{suffix}</span>
    </div>
  );
}

const stats = [
  { target:50, suffix:"+", label:"Projects Delivered" },
  { target:30, suffix:"+", label:"Happy Clients" },
  { target:5,  suffix:"+", label:"Years of Expertise" },
  { target:99, suffix:"%", label:"Client Satisfaction" },
];

export default function Stats() {
  return (
    <section style={{ background:"linear-gradient(180deg,var(--bg) 0%,var(--bg2) 100%)", padding:"80px 60px", position:"relative", zIndex:1 }}>
      <div style={{ maxWidth:1160, margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:32, textAlign:"center" }} className="stats-grid">
          {stats.map((s, i) => (
            <div key={s.label} style={{ position:"relative" }}>
              {i < stats.length - 1 && (
                <div style={{ position:"absolute", right:0, top:"15%", height:"70%", width:1, background:"var(--border)" }} />
              )}
              <Counter target={s.target} suffix={s.suffix} />
              <div style={{ fontSize:11, color:"var(--t3)", textTransform:"uppercase", letterSpacing:2, marginTop:8 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`@media(max-width:768px){.stats-grid{grid-template-columns:repeat(2,1fr)!important;gap:24px!important}}`}</style>
    </section>
  );
}
