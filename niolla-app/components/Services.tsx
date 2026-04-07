"use client";
import { useState } from "react";
import Reveal from "./Reveal";

const services = [
  {
    num: "01", icon: "⬡",
    title: "ERP Systems",
    desc: "End-to-end enterprise resource planning tailored to your workflows. Unified modules for HR, Finance, Inventory & Operations.",
    tags: ["Multi-tenant", "Real-time Analytics", "Cloud-ready"],
  },
  {
    num: "02", icon: "◈",
    title: "POS Solutions",
    desc: "Lightning-fast point-of-sale for retail & hospitality. Offline-first with cloud sync, multi-store, and inventory integration.",
    tags: ["Offline Mode", "Multi-store", "Inventory Sync"],
  },
  {
    num: "03", icon: "◻",
    title: "Mobile Applications",
    desc: "Cross-platform iOS & Android apps with beautiful UX. From customer-facing products to internal business tools.",
    tags: ["React Native", "Flutter", "Push Notifications"],
  },
  {
    num: "04", icon: "◈",
    title: "Cloud Architecture",
    desc: "Scalable, secure infrastructure on AWS & Azure. Microservices, containerization, and CI/CD pipelines built for scale.",
    tags: ["AWS / Azure", "Kubernetes", "DevOps"],
  },
  {
    num: "05", icon: "◇",
    title: "CRM & Analytics",
    desc: "Custom CRM with AI-powered insights. Track leads, automate follow-ups, and make data-driven decisions in real time.",
    tags: ["AI Insights", "Dashboards", "Automation"],
  },
  {
    num: "06", icon: "⬡",
    title: "FinTech Solutions",
    desc: "Secure platforms for insurance, banking & payments. N-tier architecture with enterprise-grade encryption and compliance.",
    tags: ["N-tier Arch", "Encryption", "Compliance"],
  },
];

const ICONS = ["🔗", "🖥️", "📱", "☁️", "📊", "🔒"];

function ServiceCard({ s, icon, i }: { s: typeof services[0]; icon: string; i: number }) {
  const [hov, setHov] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    setPos({ x, y });
    const rx = (e.clientY - r.top - r.height/2) / r.height * -10;
    const ry = (e.clientX - r.left - r.width/2) / r.width * 10;
    e.currentTarget.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
  };
  const onLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    setHov(false);
    e.currentTarget.style.transform = "perspective(900px) rotateX(0) rotateY(0) translateY(0)";
  };

  return (
    <Reveal delay={i * 0.1}>
      <div
        onMouseEnter={() => setHov(true)}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{
          background: "var(--card)",
          border: `1px solid ${hov ? "rgba(100,255,218,0.3)" : "var(--border)"}`,
          borderRadius: 12, padding: "40px 32px 32px",
          position: "relative", overflow: "hidden",
          transition: "border-color .4s, box-shadow .4s",
          boxShadow: hov ? "0 24px 60px rgba(0,0,0,0.4),0 0 28px rgba(100,255,218,0.2)" : "none",
          cursor: "default",
        }}
      >
        {/* Top accent line */}
        <div style={{ position:"absolute", top:0, left:0, right:0, height:2,
          background:"linear-gradient(90deg,transparent,var(--accent),transparent)",
          opacity: hov ? 1 : 0, transition:"opacity .3s" }} />

        {/* Radial mouse glow */}
        <div style={{ position:"absolute", inset:0, pointerEvents:"none",
          background: `radial-gradient(circle at ${pos.x}% ${pos.y}%, rgba(100,255,218,0.06), transparent 55%)`,
          opacity: hov ? 1 : 0, transition:"opacity .3s" }} />

        <span style={{ position:"absolute", top:28, right:28, fontSize:10,
          color:"rgba(100,255,218,0.2)", fontFamily:"monospace", fontWeight:700 }}>
          {s.num}
        </span>

        {/* Icon */}
        <div style={{
          width:52, height:52, borderRadius:10,
          background: hov ? "var(--accent)" : "rgba(100,255,218,0.07)",
          border: `1px solid ${hov ? "var(--accent)" : "var(--border)"}`,
          display:"flex", alignItems:"center", justifyContent:"center",
          marginBottom:22, fontSize:22,
          boxShadow: hov ? "0 0 20px rgba(100,255,218,0.35)" : "none",
          transition:"all .3s",
        }}>
          {icon}
        </div>

        <h3 style={{ fontFamily:"var(--font-outfit)", fontSize:19, fontWeight:800,
          color:"var(--t1)", marginBottom:10 }}>{s.title}</h3>
        <p style={{ fontSize:13, color:"var(--t3)", lineHeight:1.7 }}>{s.desc}</p>

        <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginTop:18 }}>
          {s.tags.map(t => (
            <span key={t} style={{ fontSize:10, color:"var(--accent)",
              background:"rgba(100,255,218,0.07)", border:"1px solid rgba(100,255,218,0.15)",
              borderRadius:20, padding:"4px 12px", letterSpacing:.5 }}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

export default function Services() {
  return (
    <section id="services" style={{ background:"var(--bg2)", padding:"120px 60px", position:"relative", zIndex:1 }}>
      <div style={{ maxWidth:1160, margin:"0 auto" }}>
        <Reveal>
          <div style={{ width:36, height:2, background:"var(--accent)", marginBottom:12 }} />
          <span style={{ display:"block", fontSize:10, letterSpacing:4, textTransform:"uppercase",
            color:"var(--accent)", fontWeight:700, marginBottom:10 }}>What We Build</span>
          <h2 style={{ fontFamily:"var(--font-outfit)", fontSize:"clamp(30px,4vw,50px)", fontWeight:900,
            color:"var(--t1)", letterSpacing:-2, marginBottom:14, lineHeight:1.1 }}>
            Powerful Solutions for <span style={{ color:"var(--accent)" }}>Modern Business</span>
          </h2>
          <p style={{ fontSize:15, color:"var(--t3)", maxWidth:580, lineHeight:1.75, marginBottom:64 }}>
            From enterprise-grade ERP to sleek mobile apps — we engineer software that scales with your ambition.
          </p>
        </Reveal>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:22 }} className="srv-grid">
          {services.map((s, i) => <ServiceCard key={s.num} s={s} icon={ICONS[i]} i={i} />)}
        </div>
      </div>
      <style>{`@media(max-width:1024px){.srv-grid{grid-template-columns:repeat(2,1fr)!important}}@media(max-width:640px){.srv-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}
