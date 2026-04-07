"use client";
import { useState } from "react";
import Reveal from "./Reveal";

const projects = [
  {
    wide: true,
    title: "Mata One — Insurance Management Platform",
    desc: "Enterprise insurance platform with claims processing, policy management, agent portals, and a real-time analytics dashboard. Handles 10,000+ policies across multiple branches.",
    tech: [".NET Core", "React", "SQL Server", "Azure", "N-tier Architecture"],
    bg: "linear-gradient(135deg,#0a1825,#0f2038)",
    accent: "var(--accent)",
  },
  {
    title: "InsureEase — Claims Portal",
    desc: "Digital claims management with automated workflows, customer self-service, and real-time status tracking.",
    tech: ["Vue.js", "Node.js", "PostgreSQL"],
    bg: "linear-gradient(135deg,#0c1e33,#182d48)",
    accent: "var(--accent)",
  },
  {
    title: "RetailPro — Mobile POS",
    desc: "Feature-rich POS with offline mode, inventory sync, and multi-store support across 50+ locations.",
    tech: ["React Native", "Firebase", "Stripe"],
    bg: "linear-gradient(135deg,#0a1f32,#162e46)",
    accent: "#a78bfa",
  },
];

function MockScreen({ wide }: { wide?: boolean }) {
  return (
    <div style={{
      width: wide ? "66%" : "82%",
      background:"#060F1E", borderRadius:8,
      border:"1px solid rgba(100,255,218,0.12)", overflow:"hidden",
    }}>
      <div style={{ height:24, background:"rgba(255,255,255,0.03)",
        borderBottom:"1px solid rgba(100,255,218,0.08)",
        display:"flex", alignItems:"center", padding:"0 10px", gap:5 }}>
        <div style={{ width:7, height:7, borderRadius:"50%", background:"#ff5f57" }} />
        <div style={{ width:7, height:7, borderRadius:"50%", background:"#febc2e" }} />
        <div style={{ width:7, height:7, borderRadius:"50%", background:"#28c840" }} />
      </div>
      <div style={{ padding:14 }}>
        <div style={{ height:7, background:"rgba(100,255,218,0.12)", borderRadius:3, width:"38%", marginBottom:6 }} />
        <div style={{ height:7, background:"rgba(255,255,255,0.06)", borderRadius:3, width:"70%", marginBottom:12 }} />
        <div style={{ display:"grid", gridTemplateColumns: wide ? "repeat(4,1fr)" : "1fr 1fr", gap:8 }}>
          {Array.from({ length: wide ? 4 : 4 }).map((_, i) => (
            <div key={i} style={{ height: wide ? 52 : 44,
              background:i===0?"rgba(100,255,218,0.06)":"rgba(100,255,218,0.03)",
              border:"1px solid rgba(100,255,218,0.09)", borderRadius:6 }} />
          ))}
        </div>
        <div style={{ height:7, background:"rgba(255,255,255,0.05)", borderRadius:3, width:"88%", marginTop:12, marginBottom:6 }} />
        <div style={{ height:7, background:"rgba(255,255,255,0.05)", borderRadius:3, width:"60%" }} />
      </div>
    </div>
  );
}

function PhoneMock() {
  return (
    <div style={{
      width:"22%", aspectRatio:"9/17",
      background:"#060F1E", borderRadius:18,
      border:"1px solid rgba(100,255,218,0.15)",
      overflow:"hidden", position:"absolute",
      right:"6%", top:"8%",
    }}>
      <div style={{ height:24, background:"rgba(255,255,255,0.03)", display:"flex",
        alignItems:"center", justifyContent:"center", fontSize:8,
        color:"rgba(255,255,255,0.2)", letterSpacing:1 }}>9:41</div>
      <div style={{ padding:10 }}>
        <div style={{ height:28, background:"rgba(100,255,218,0.08)", borderRadius:6, marginBottom:8 }} />
        {[0,1,2].map(i => (
          <div key={i} style={{ height:52, background:"rgba(100,255,218,0.04)",
            border:"1px solid rgba(100,255,218,0.1)", borderRadius:8,
            marginBottom:6 }} />
        ))}
      </div>
    </div>
  );
}

function PortCard({ p, delay }: { p: typeof projects[0]; delay: number }) {
  const [hov, setHov] = useState(false);
  return (
    <Reveal delay={delay}>
      <div
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          gridColumn: p.wide ? "span 2" : undefined,
          borderRadius: 12, overflow: "hidden", position: "relative",
          background: "var(--card)",
          border: `1px solid ${hov ? "rgba(100,255,218,0.3)" : "var(--border)"}`,
          transition: "border-color .3s, box-shadow .3s",
          boxShadow: hov ? "0 20px 60px rgba(0,0,0,0.4),0 0 24px rgba(100,255,218,0.18)" : "none",
          cursor: "default",
        }}
        className={p.wide ? "port-wide" : ""}
      >
        {/* Mockup */}
        <div style={{
          aspectRatio: p.wide ? "21/9" : "16/9",
          background: p.bg, display:"flex",
          alignItems:"center", justifyContent:"center",
          position:"relative", overflow:"hidden",
        }}>
          <MockScreen wide={p.wide} />
          {p.wide && <PhoneMock />}
          {/* glow */}
          <div style={{ position:"absolute", width:300, height:300, borderRadius:"50%",
            background:"radial-gradient(circle,rgba(100,255,218,0.055),transparent 70%)",
            top:"50%", left:"50%", transform:"translate(-50%,-50%)", pointerEvents:"none" }} />
        </div>

        {/* Overlay on hover */}
        <div style={{
          position:"absolute", inset:0,
          background:"linear-gradient(to top,rgba(6,15,30,0.97) 0%,rgba(6,15,30,0.5) 50%,transparent 100%)",
          display:"flex", flexDirection:"column", justifyContent:"flex-end", padding:28,
          opacity: hov ? 1 : 0, transform: hov ? "none" : "translateY(8px)",
          transition:"all .4s cubic-bezier(0.645,0.045,0.355,1)",
        }}>
          <h3 style={{ fontFamily:"var(--font-outfit)", fontSize: p.wide ? 22 : 18,
            fontWeight:800, color:"var(--t1)", marginBottom:8 }}>{p.title}</h3>
          <p style={{ fontSize:13, color:"var(--t3)", marginBottom:14, lineHeight:1.6 }}>{p.desc}</p>
          <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
            {p.tech.map(t => (
              <span key={t} style={{ fontSize:10, color:"var(--accent)",
                background:"rgba(100,255,218,0.1)", border:"1px solid rgba(100,255,218,0.2)",
                borderRadius:20, padding:"3px 10px" }}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export default function Portfolio() {
  return (
    <section id="portfolio" style={{ background:"var(--bg)", padding:"120px 60px", position:"relative", zIndex:1 }}>
      <div style={{ maxWidth:1160, margin:"0 auto" }}>
        <Reveal>
          <div style={{ width:36, height:2, background:"var(--accent)", marginBottom:12 }} />
          <span style={{ display:"block", fontSize:10, letterSpacing:4, textTransform:"uppercase",
            color:"var(--accent)", fontWeight:700, marginBottom:10 }}>Our Work</span>
          <h2 style={{ fontFamily:"var(--font-outfit)", fontSize:"clamp(30px,4vw,50px)", fontWeight:900,
            color:"var(--t1)", letterSpacing:-2, marginBottom:14 }}>
            Proven Results, <span style={{ color:"var(--accent)" }}>Real Impact</span>
          </h2>
          <p style={{ fontSize:15, color:"var(--t3)", maxWidth:580, lineHeight:1.75, marginBottom:64 }}>
            A glimpse of the systems we&apos;ve shipped — each solving a critical business problem at scale.
          </p>
        </Reveal>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:22 }} className="port-grid">
          {projects.map((p, i) => <PortCard key={p.title} p={p} delay={i * 0.12} />)}
        </div>
      </div>
      <style>{`
        @media(max-width:768px){
          .port-grid{grid-template-columns:1fr!important}
          .port-wide{grid-column:span 1!important}
        }
      `}</style>
    </section>
  );
}
