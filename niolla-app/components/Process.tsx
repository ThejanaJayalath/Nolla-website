"use client";
import { useRef } from "react";
import { useInView } from "framer-motion";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

const steps = [
  { n: "01", title: "Discovery",   desc: "Deep-dive into your business goals and technical needs. We map every workflow and define measurable KPIs before writing a single line of code." },
  { n: "02", title: "Design",      desc: "UI/UX wireframes, system architecture, and database schema. You approve every screen before development starts — no surprises." },
  { n: "03", title: "Development", desc: "Agile sprints with weekly demos. Clean, documented code with automated testing and security reviews at every milestone." },
  { n: "04", title: "Deployment",  desc: "Smooth production launch with staff training and full handover. We don't vanish after go-live — we're your long-term tech partner." },
];

function Step({ s, i }: { s: typeof steps[0]; i: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.18 } } : {}}
      style={{ textAlign: "center", position: "relative" }}
    >
      {/* Connector line (not on last) */}
      {i < steps.length - 1 && (
        <div style={{ position:"absolute", top:35, left:"60%", right:"-40%", height:1,
          background:"linear-gradient(90deg,rgba(100,255,218,0.3),transparent)",
          zIndex:0 }} />
      )}

      <motion.div
        animate={inView ? { boxShadow: ["0 0 0 rgba(100,255,218,0)", "0 0 28px rgba(100,255,218,0.35)", "0 0 0 rgba(100,255,218,0)"],
          transition: { delay: i * 0.18 + 0.5, duration: 1.5, repeat: 0 } } : {}}
        style={{
          width:70, height:70, borderRadius:"50%",
          background: inView ? "var(--accent)" : "var(--card)",
          border: "1px solid var(--accent)",
          display:"flex", alignItems:"center", justifyContent:"center",
          margin:"0 auto 22px", position:"relative", zIndex:1,
          transition: "background 0.5s, box-shadow 0.5s",
          transitionDelay: `${i * 0.18 + 0.3}s`,
        }}
      >
        <span style={{ fontFamily:"var(--font-outfit)", fontSize:22, fontWeight:900,
          color: inView ? "var(--bg)" : "var(--accent)",
          transition:"color 0.5s", transitionDelay:`${i * 0.18 + 0.3}s` }}>
          {s.n}
        </span>
      </motion.div>

      <h3 style={{ fontFamily:"var(--font-outfit)", fontSize:18, fontWeight:800,
        color:"var(--t1)", marginBottom:10 }}>{s.title}</h3>
      <p style={{ fontSize:13, color:"var(--t3)", lineHeight:1.65 }}>{s.desc}</p>
    </motion.div>
  );
}

export default function Process() {
  return (
    <section id="process" style={{ background:"var(--bg2)", padding:"120px 60px", position:"relative", zIndex:1 }}>
      <div style={{ maxWidth:1160, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:64 }}>
          <Reveal>
            <div style={{ width:36, height:2, background:"var(--accent)", margin:"0 auto 12px" }} />
            <span style={{ display:"block", fontSize:10, letterSpacing:4, textTransform:"uppercase",
              color:"var(--accent)", fontWeight:700, marginBottom:10 }}>How We Work</span>
            <h2 style={{ fontFamily:"var(--font-outfit)", fontSize:"clamp(30px,4vw,50px)", fontWeight:900,
              color:"var(--t1)", letterSpacing:-2, marginBottom:14 }}>
              Our <span style={{ color:"var(--accent)" }}>Proven Process</span>
            </h2>
            <p style={{ fontSize:15, color:"var(--t3)", maxWidth:540, margin:"0 auto", lineHeight:1.75 }}>
              Every project follows our battle-tested methodology — on time, on budget, zero surprises.
            </p>
          </Reveal>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:32 }} className="proc-grid">
          {steps.map((s, i) => <Step key={s.n} s={s} i={i} />)}
        </div>
      </div>
      <style>{`@media(max-width:1024px){.proc-grid{grid-template-columns:repeat(2,1fr)!important}}@media(max-width:640px){.proc-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}
