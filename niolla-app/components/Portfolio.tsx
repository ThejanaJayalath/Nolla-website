"use client";
import { useState } from "react";
import Reveal from "./Reveal";
import { SectionLabel } from "./Services";

const projects = [
  {
    wide: true,
    title: "Mata One — Insurance Management Platform",
    desc: "Enterprise insurance platform with claims processing, policy management, agent portals, and a real-time analytics dashboard. Handles 10,000+ policies across multiple branches.",
    tech: [".NET Core", "React", "SQL Server", "Azure", "N-tier Architecture"],
    bg: "linear-gradient(135deg,#060e1f,#0d1e38)",
    tag: "Enterprise",
  },
  {
    title: "InsureEase — Claims Portal",
    desc: "Digital claims management with automated workflows, customer self-service, and real-time status tracking.",
    tech: ["Vue.js", "Node.js", "PostgreSQL"],
    bg: "linear-gradient(135deg,#0b1524,#152338)",
    tag: "Web App",
  },
  {
    title: "RetailPro — Mobile POS",
    desc: "Feature-rich POS with offline mode, inventory sync, and multi-store support across 50+ locations.",
    tech: ["React Native", "Firebase", "Stripe"],
    bg: "linear-gradient(135deg,#091520,#122030)",
    tag: "Mobile",
  },
];

/* ── Mock screen ─────────────────────────────────────────────────────────── */
function MockScreen({ wide }: { wide?: boolean }) {
  return (
    <div style={{
      width: wide ? "64%" : "80%",
      background:"#04090f", borderRadius:8,
      border:"1px solid rgba(255,255,255,0.10)", overflow:"hidden",
    }}>
      <div style={{ height:22, background:"rgba(255,255,255,0.025)",
        borderBottom:"1px solid rgba(255,255,255,0.07)",
        display:"flex", alignItems:"center", padding:"0 10px", gap:5 }}>
        {["#ff5f57","#febc2e","#28c840"].map(c => (
          <div key={c} style={{ width:7, height:7, borderRadius:"50%", background:c }}/>
        ))}
      </div>
      <div style={{ padding:14 }}>
        <div style={{ height:6, background:"rgba(255,255,255,0.12)", borderRadius:3, width:"36%", marginBottom:6 }}/>
        <div style={{ height:6, background:"rgba(255,255,255,0.05)", borderRadius:3, width:"68%", marginBottom:14 }}/>
        <div style={{ display:"grid", gridTemplateColumns: wide ? "repeat(4,1fr)" : "1fr 1fr", gap:8 }}>
          {Array.from({ length:4 }).map((_,i) => (
            <div key={i} style={{ height: wide ? 50 : 44,
              background: i===0 ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)",
              border:"1px solid rgba(255,255,255,0.08)", borderRadius:6 }}/>
          ))}
        </div>
        <div style={{ height:6, background:"rgba(255,255,255,0.04)", borderRadius:3, width:"86%", marginTop:14, marginBottom:6 }}/>
        <div style={{ height:6, background:"rgba(255,255,255,0.04)", borderRadius:3, width:"58%" }}/>
      </div>
    </div>
  );
}

function PhoneMock() {
  return (
    <div style={{
      width:"20%", aspectRatio:"9/17",
      background:"#04090f", borderRadius:16,
      border:"1px solid rgba(255,255,255,0.14)",
      overflow:"hidden", position:"absolute",
      right:"5%", top:"7%",
    }}>
      <div style={{ height:20, background:"rgba(255,255,255,0.025)", display:"flex",
        alignItems:"center", justifyContent:"center", fontSize:8,
        color:"rgba(255,255,255,0.15)", letterSpacing:1 }}>9:41</div>
      <div style={{ padding:8 }}>
        <div style={{ height:26, background:"rgba(255,255,255,0.08)", borderRadius:5, marginBottom:7 }}/>
        {[0,1,2].map(i => (
          <div key={i} style={{ height:46, background:"rgba(255,255,255,0.03)",
            border:"1px solid rgba(255,255,255,0.08)", borderRadius:7, marginBottom:5 }}/>
        ))}
      </div>
    </div>
  );
}

/* ── Portfolio card ──────────────────────────────────────────────────────── */
function PortCard({ p, delay }: { p: typeof projects[0]; delay: number }) {
  const [hov, setHov] = useState(false);

  return (
    <Reveal delay={delay} direction="up">
      <div
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        data-cursor="View →"
        style={{
          gridColumn: p.wide ? "span 2" : undefined,
          borderRadius:10, overflow:"hidden", position:"relative",
          background:"var(--card)",
          border:`1px solid ${hov ? "rgba(255,255,255,0.28)" : "var(--border)"}`,
          transition:"border-color .35s var(--ease), box-shadow .35s var(--ease), transform .35s var(--ease)",
          boxShadow: hov
            ? "0 24px 64px rgba(0,0,0,0.5), 0 0 28px rgba(255,255,255,0.12)"
            : "none",
          transform: hov ? "translateY(-4px)" : "none",
          cursor:"none",
        }}
        className={p.wide ? "port-wide" : ""}
      >
        {/* mockup area */}
        <div style={{
          aspectRatio: p.wide ? "21/9" : "16/9",
          background: p.bg,
          display:"flex", alignItems:"center", justifyContent:"center",
          position:"relative", overflow:"hidden",
        }}>
          <MockScreen wide={p.wide} />
          {p.wide && <PhoneMock />}
          {/* ambient glow */}
          <div style={{ position:"absolute", width:280, height:280, borderRadius:"50%",
            background:"radial-gradient(circle,rgba(255,255,255,0.05),transparent 70%)",
            top:"50%", left:"50%", transform:"translate(-50%,-50%)", pointerEvents:"none" }}/>
          {/* top gradient overlay */}
          <div style={{ position:"absolute", inset:0,
            background:"linear-gradient(180deg,rgba(6,9,15,0.3) 0%,transparent 60%)" }}/>

          {/* tag badge */}
          <span style={{
            position:"absolute", top:14, left:14,
            fontSize:8, fontWeight:800, letterSpacing:".15em", textTransform:"uppercase",
            color:"var(--accent)", background:"rgba(255,255,255,0.1)",
            border:"1px solid rgba(255,255,255,0.2)",
            borderRadius:20, padding:"4px 12px",
          }}>
            {p.tag}
          </span>
        </div>

        {/* Info overlay — slides up on hover */}
        <div style={{
          position:"absolute", inset:0,
          background:"linear-gradient(to top, rgba(4,9,15,0.97) 0%, rgba(4,9,15,0.6) 45%, transparent 100%)",
          display:"flex", flexDirection:"column", justifyContent:"flex-end",
          padding:28,
          opacity: hov ? 1 : 0,
          transform: hov ? "none" : "translateY(10px)",
          transition:"opacity .4s var(--ease), transform .4s var(--ease)",
        }}>
          <h3 style={{ fontFamily:"var(--font-outfit)", fontSize: p.wide ? 21 : 17,
            fontWeight:800, color:"var(--t1)", marginBottom:8, letterSpacing:-.5 }}>
            {p.title}
          </h3>
          <p style={{ fontSize:12, color:"var(--t3)", marginBottom:16, lineHeight:1.65 }}>{p.desc}</p>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {p.tech.map(t => (
              <span key={t} style={{
                fontSize:9, color:"var(--accent)",
                background:"rgba(255,255,255,0.09)",
                border:"1px solid rgba(255,255,255,0.18)",
                borderRadius:20, padding:"3px 10px",
                letterSpacing:".08em",
              }}>{t}</span>
            ))}
          </div>
        </div>

        {/* arrow icon — always visible bottom-right */}
        <div style={{
          position:"absolute", bottom:14, right:14,
          width:32, height:32, borderRadius:"50%",
          background:"rgba(255,255,255,0.1)",
          border:"1px solid rgba(255,255,255,0.2)",
          display:"flex", alignItems:"center", justifyContent:"center",
          opacity: hov ? 1 : 0.4,
          transform: hov ? "rotate(0deg)" : "rotate(-45deg)",
          transition:"all .35s var(--ease)",
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5">
            <path d="M7 17L17 7M7 7h10v10"/>
          </svg>
        </div>
      </div>
    </Reveal>
  );
}

/* ── Section ─────────────────────────────────────────────────────────────── */
export default function Portfolio() {
  return (
    <section id="portfolio" style={{ position:"relative", background:"transparent", padding:"clamp(80px,12vw,140px) clamp(24px,5vw,80px)", overflow:"hidden" }}>
      <div style={{ maxWidth:"var(--max-w)", margin:"0 auto", position:"relative", zIndex:1 }}>

        <Reveal direction="clip">
          <SectionLabel label="Our Work" />
          <h2 style={{ fontFamily:"var(--font-outfit)",
            fontSize:"clamp(28px,4vw,52px)", fontWeight:900,
            color:"var(--t1)", letterSpacing:-2, marginBottom:14,
            textShadow:"0 2px 4px rgba(0,0,0,0.92), 0 10px 48px rgba(0,0,0,0.55)" }}>
            Proven Results,{" "}
            <span style={{ color:"var(--accent)" }}>Real Impact</span>
          </h2>
          <p style={{ fontSize:15, color:"var(--t3)", maxWidth:560, lineHeight:1.8, marginBottom:64,
            textShadow:"0 1px 3px rgba(0,0,0,0.9), 0 6px 36px rgba(0,0,0,0.5)" }}>
            A glimpse of the systems we&apos;ve shipped — each solving a critical
            business problem at scale.
          </p>
        </Reveal>

        <div className="port-grid" style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:20 }}>
          {projects.map((p, i) => <PortCard key={p.title} p={p} delay={i * 0.1} />)}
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
