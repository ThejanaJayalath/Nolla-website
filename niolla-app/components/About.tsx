"use client";
import Reveal from "./Reveal";
import Image from "next/image";

const values = [
  { icon: "⚡", title: "Performance First",   desc: "Every system optimized for speed, reliability, and zero downtime under load." },
  { icon: "🔒", title: "Security by Design",  desc: "Enterprise-grade security baked in from day one — never patched on later." },
  { icon: "📐", title: "Built to Scale",       desc: "Architecture that grows with you, from MVP to enterprise without rewrites." },
  { icon: "🎧", title: "Lifetime Support",     desc: "Dedicated support team. We're your long-term technology partner, always." },
];

export default function About() {
  return (
    <section id="about" style={{ background:"var(--bg)", padding:"120px 60px", position:"relative", zIndex:1 }}>
      {/* bg glow */}
      <div style={{ position:"absolute", width:500, height:500, borderRadius:"50%",
        background:"radial-gradient(circle,rgba(100,255,218,0.04) 0%,transparent 70%)",
        top:"10%", right:"5%", pointerEvents:"none" }} />

      <div style={{ maxWidth:1160, margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:72, alignItems:"center" }} className="about-grid">

          {/* Left */}
          <Reveal direction="left">
            <div style={{ width:36, height:2, background:"var(--accent)", marginBottom:12 }} />
            <span style={{ display:"block", fontSize:10, letterSpacing:4, textTransform:"uppercase",
              color:"var(--accent)", fontWeight:700, marginBottom:10 }}>About Niolla</span>
            <h2 style={{ fontFamily:"var(--font-outfit)", fontSize:"clamp(28px,3.5vw,44px)",
              fontWeight:900, color:"var(--t1)", letterSpacing:-2, lineHeight:1.15, marginBottom:20 }}>
              We Build Software That{" "}
              <span style={{ color:"var(--accent)" }}>Actually Works</span>{" "}
              for Your Business
            </h2>
            <p style={{ fontSize:14, color:"var(--t3)", lineHeight:1.8, marginBottom:14 }}>
              Niolla is a Sri Lankan software engineering company built by engineers who understand real-world
              business challenges. We don&apos;t sell templates — we build custom systems designed around your
              exact workflows.
            </p>
            <p style={{ fontSize:14, color:"var(--t3)", lineHeight:1.8, marginBottom:32 }}>
              Our team combines deep technical expertise with domain knowledge across Finance, Retail, and
              Insurance sectors. Every solution is secure, scalable, and built to last.
            </p>
            <div style={{ display:"flex", alignItems:"center", gap:20, marginBottom:36 }}>
              <Image src="/logo.png" alt="NIOLLA" width={52} height={52}
                style={{ filter:"invert(1) sepia(1) saturate(3) hue-rotate(120deg)" }} />
              <div>
                <div style={{ fontFamily:"var(--font-outfit)", fontSize:22, fontWeight:900,
                  color:"var(--t1)", letterSpacing:-1 }}>NIOLLA</div>
                <div style={{ fontSize:11, color:"var(--t3)", letterSpacing:2 }}>
                  SOFTWARE ENGINEERING
                </div>
              </div>
            </div>
            <a
              href="#contact"
              onClick={e => { e.preventDefault(); document.querySelector("#contact")?.scrollIntoView({ behavior:"smooth" }); }}
              style={{
                display:"inline-flex", alignItems:"center", gap:10,
                background:"var(--accent)", color:"var(--bg)",
                padding:"14px 28px", borderRadius:6, fontSize:13, fontWeight:700,
                textDecoration:"none", border:"2px solid var(--accent)",
                transition:"all .3s",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 0 30px rgba(100,255,218,0.3)"; (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.boxShadow = "none"; (e.currentTarget as HTMLAnchorElement).style.transform = "none"; }}
            >
              Start a Project
            </a>
          </Reveal>

          {/* Right — values card */}
          <Reveal direction="right" delay={0.15}>
            <div style={{
              background:"var(--card)", border:"1px solid var(--border)",
              borderRadius:16, padding:36, position:"relative", overflow:"hidden",
            }}>
              {/* top gradient bar */}
              <div style={{ position:"absolute", top:0, left:0, right:0, height:2,
                background:"linear-gradient(90deg,var(--accent),var(--accent2))" }} />
              <div style={{ display:"flex", flexDirection:"column", gap:22 }}>
                {values.map(v => (
                  <div key={v.title} style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
                    <div style={{ width:38, height:38, flexShrink:0, background:"rgba(100,255,218,0.07)",
                      borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:16, marginTop:2 }}>
                      {v.icon}
                    </div>
                    <div>
                      <h4 style={{ fontSize:14, fontWeight:700, color:"var(--t1)", marginBottom:4 }}>
                        {v.title}
                      </h4>
                      <p style={{ fontSize:12, color:"var(--t3)", lineHeight:1.6 }}>{v.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
      <style>{`@media(max-width:768px){.about-grid{grid-template-columns:1fr!important;gap:40px!important}}`}</style>
    </section>
  );
}
