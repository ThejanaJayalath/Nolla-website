"use client";
import Reveal from "./Reveal";
import { SectionLabel } from "./Services";
import Tilt from "./Tilt";

/* ── Product showcase data ───────────────────────────────────────────────────
   Real shipped systems — the social proof that used to live in the wormhole.
   Moved here to a clean grid so screenshots read clearly. ── */
const projects = [
  {
    title: "InsureEase — Digital Claims Portal",
    desc: "AI-powered platform that streamlines access to insurance and financial solutions — replacing complex paperwork with an intuitive, self-service experience.",
    tech: ["Vue.js", "Node.js", "PostgreSQL", "Redis"],
    tag: "Web App",
    accent: "40,190,170",
    image: "/result 2.png",
  },
  {
    title: "SIYAL FOOD — Niolla Distributed System",
    desc: "End-to-end ERP with inventory, production tracking, field sales, credit control, procurement, and real-time analytics — built to scale operations.",
    tech: [".NET Core", "React", "SQL Server", "Azure"],
    tag: "Enterprise",
    accent: "64,140,255",
    image: "/results 1.png",
  },
  {
    title: "Reliance Pay — Financing & MDM",
    desc: "Device finance management with MDM controls, merchant portal, admin dashboard, payment tracking, automated locking, and QR-based enrollment.",
    tech: ["Android MDM", "React", "Node.js", "PostgreSQL"],
    tag: "Mobile",
    accent: "150,110,255",
    image: "/results 3.png",
  },
];

type Project = typeof projects[0];

function ProductCard({ p }: { p: Project }) {
  return (
    <div
      className="prod-card"
      style={{
        background: "rgba(6,6,6,0.94)",
        border: "1px solid rgba(255,255,255,0.10)",
        borderRadius: 16, overflow: "hidden",
        boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
        display: "flex", flexDirection: "column", height: "100%",
        transition: "border-color .3s, box-shadow .3s, transform .3s",
      }}
      onMouseEnter={e => {
        const el = e.currentTarget;
        el.style.borderColor = `rgba(${p.accent},0.5)`;
        el.style.boxShadow   = `0 28px 70px rgba(0,0,0,0.7), 0 0 30px rgba(${p.accent},0.14)`;
        el.style.transform   = "translateY(-4px)";
      }}
      onMouseLeave={e => {
        const el = e.currentTarget;
        el.style.borderColor = "rgba(255,255,255,0.10)";
        el.style.boxShadow   = "0 24px 60px rgba(0,0,0,0.6)";
        el.style.transform   = "translateY(0)";
      }}
    >
      {/* Screenshot */}
      <div style={{
        position: "relative", background: "#080808",
        aspectRatio: "16/10", overflow: "hidden",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <img
          src={p.image}
          alt={p.title}
          loading="lazy"
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center", display: "block" }}
        />
        {/* Tag */}
        <span style={{
          position: "absolute", top: 14, left: 14, zIndex: 2,
          fontSize: 8, fontWeight: 800, letterSpacing: ".15em", textTransform: "uppercase",
          color: `rgba(${p.accent},1)`,
          background: "rgba(6,6,6,0.72)",
          border: `1px solid rgba(${p.accent},0.4)`,
          borderRadius: 20, padding: "4px 12px",
          backdropFilter: "blur(6px)",
        }}>
          {p.tag}
        </span>
      </div>

      {/* Info */}
      <div style={{ padding: "20px 22px 24px", display: "flex", flexDirection: "column", flex: 1 }}>
        <h3 style={{
          fontFamily: "var(--font-outfit)",
          fontSize: 18, fontWeight: 800,
          color: "var(--t1)", letterSpacing: -0.4, marginBottom: 10, lineHeight: 1.3,
        }}>
          {p.title}
        </h3>
        <p style={{ fontSize: 12.5, color: "var(--t3)", lineHeight: 1.7, marginBottom: 16, flex: 1 }}>
          {p.desc}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {p.tech.map(t => (
            <span key={t} style={{
              fontSize: 9, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase",
              color: `rgba(${p.accent},0.9)`,
              background: `rgba(${p.accent},0.08)`,
              border: `1px solid rgba(${p.accent},0.2)`,
              borderRadius: 20, padding: "3px 10px",
            }}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Process() {
  return (
    <section id="portfolio" style={{
      background: "rgba(8,8,8,0.30)", padding: "clamp(80px,12vw,140px) clamp(24px,5vw,80px)",
      position: "relative", zIndex: 1, overflow: "hidden",
    }}>
      <div style={{ maxWidth: "var(--max-w)", margin: "0 auto", position: "relative", zIndex: 1 }}>

        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <Reveal direction="clip">
            <div style={{ display: "inline-block" }}><SectionLabel label="Our Work" /></div>
            <h2 style={{
              fontFamily: "var(--font-outfit)",
              fontSize: "clamp(28px,4vw,52px)", fontWeight: 900,
              color: "var(--t1)", letterSpacing: -2, marginBottom: 14,
            }}>
              Proven Results,{" "}
              <span style={{ color: "var(--accent)" }}>Real Impact</span>
            </h2>
            <p style={{ fontSize: 15, color: "var(--t3)", maxWidth: 520, margin: "0 auto", lineHeight: 1.8 }}>
              A glimpse of the systems we&apos;ve shipped — each solving a critical business problem at scale.
            </p>
          </Reveal>
        </div>

        <div className="prod-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
          {projects.map((p, i) => (
            <Reveal key={p.title} direction="up" delay={i * 0.1}>
              <Tilt><ProductCard p={p} /></Tilt>
            </Reveal>
          ))}
        </div>
      </div>

      <style>{`
        @media(max-width:1024px){ .prod-grid{ grid-template-columns:repeat(2,1fr)!important } }
        @media(max-width:640px) { .prod-grid{ grid-template-columns:1fr!important } }
      `}</style>
    </section>
  );
}
