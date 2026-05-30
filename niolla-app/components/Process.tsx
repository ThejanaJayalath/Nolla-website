"use client";
import { useRef } from "react";
import { useInView, motion } from "framer-motion";
import Reveal from "./Reveal";
import { SectionLabel } from "./Services";

const steps = [
  { n: "01", title: "Discovery",   desc: "Deep-dive into your business goals and technical needs. We map every workflow and define measurable KPIs before writing a single line of code." },
  { n: "02", title: "Design",      desc: "UI/UX wireframes, system architecture, and database schema. You approve every screen before development starts — no surprises." },
  { n: "03", title: "Development", desc: "Agile sprints with weekly demos. Clean, documented code with automated testing and security reviews at every milestone." },
  { n: "04", title: "Deployment",  desc: "Smooth production launch with staff training and full handover. We don't vanish after go-live — we're your long-term tech partner." },
];

function Step({ s, i }: { s: typeof steps[0]; i: number }) {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity:0, y:36 }}
      animate={inView ? { opacity:1, y:0, transition:{ duration:.7, delay: i * 0.18, ease:[0.16,1,0.3,1] } } : {}}
      style={{ textAlign:"center", position:"relative", zIndex:1 }}
    >
      {/* Connector line */}
      {i < steps.length - 1 && (
        <motion.div
          className="proc-connector"
          initial={{ scaleX:0 }}
          animate={inView ? { scaleX:1, transition:{ duration:.8, delay: i * 0.18 + .4, ease:[0.16,1,0.3,1] } } : {}}
          style={{
            position:"absolute", top:35, left:"60%", right:"-40%", height:1,
            background:"linear-gradient(90deg,rgba(255,255,255,0.35),transparent)",
            zIndex:0, transformOrigin:"left",
          }}
        />
      )}

      {/* Circle */}
      <motion.div
        animate={inView ? {
          boxShadow:["0 0 0 rgba(255,255,255,0)","0 0 32px rgba(255,255,255,0.4)","0 0 0 rgba(255,255,255,0)"],
          transition:{ delay: i * 0.18 + .5, duration:1.6, repeat:0 },
        } : {}}
        style={{
          width:68, height:68, borderRadius:"50%",
          background: inView ? "var(--accent)" : "var(--card)",
          border:"1px solid var(--accent)",
          display:"flex", alignItems:"center", justifyContent:"center",
          margin:"0 auto 24px", position:"relative", zIndex:1,
          transition:"background .5s",
          transitionDelay:`${i * 0.18 + .3}s`,
        }}
      >
        <span style={{
          fontFamily:"var(--font-outfit)", fontSize:20, fontWeight:900,
          color: inView ? "var(--bg)" : "var(--accent)",
          transition:"color .5s", transitionDelay:`${i * 0.18 + .3}s`,
        }}>
          {s.n}
        </span>
        {/* outer pulse ring */}
        <span style={{
          position:"absolute", inset:-6, borderRadius:"50%",
          border:"1px solid rgba(255,255,255,0.2)",
          animation: inView ? `pulseRing 2.5s ${i * .4}s ease-out infinite` : "none",
        }}/>
      </motion.div>

      <h3 style={{ fontFamily:"var(--font-outfit)", fontSize:17, fontWeight:800,
        color:"var(--t1)", marginBottom:10, letterSpacing:-.3 }}>{s.title}</h3>
      <p style={{ fontSize:12.5, color:"var(--t3)", lineHeight:1.7 }}>{s.desc}</p>
    </motion.div>
  );
}

export default function Process() {
  return (
    <section id="process" style={{
      background:"var(--bg)", padding:"clamp(80px,12vw,140px) clamp(24px,5vw,80px)",
      position:"relative", zIndex:1, overflow:"hidden",
    }}>
      <div style={{ maxWidth:"var(--max-w)", margin:"0 auto", position:"relative", zIndex:1 }}>

        <div style={{ textAlign:"center", marginBottom:64 }}>
          <Reveal direction="clip">
            <SectionLabel label="How We Work" />
            <h2 style={{ fontFamily:"var(--font-outfit)",
              fontSize:"clamp(28px,4vw,52px)", fontWeight:900,
              color:"var(--t1)", letterSpacing:-2, marginBottom:14 }}>
              Our <span style={{ color:"var(--accent)" }}>Proven Process</span>
            </h2>
            <p style={{ fontSize:15, color:"var(--t3)", maxWidth:520, margin:"0 auto", lineHeight:1.8 }}>
              Every project follows our battle-tested methodology — on time, on budget, zero surprises.
            </p>
          </Reveal>
        </div>

        <div className="proc-grid" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:32 }}>
          {steps.map((s, i) => <Step key={s.n} s={s} i={i} />)}
        </div>
      </div>

      <style>{`
        @media(max-width:1024px){.proc-grid{grid-template-columns:repeat(2,1fr)!important}}
        @media(max-width:640px) {
          .proc-grid{grid-template-columns:1fr!important}
          .proc-connector{display:none!important}
        }
      `}</style>
    </section>
  );
}
