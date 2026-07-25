"use client";
import { useState } from "react";
import Reveal from "./Reveal";

const tech = [
  { label: "React / Next.js",  icon: "/tech/react.svg" },
  { label: "Node.js",          icon: "/tech/nodejs.svg" },
  { label: ".NET Core",        icon: "/tech/dotnetcore.svg" },
  { label: "React Native",     icon: "/tech/reactnative.svg" },
  { label: "Flutter",          icon: "/tech/flutter.svg" },
  { label: "Amazon AWS",       icon: "/tech/aws.svg" },
  { label: "Microsoft Azure",  icon: "/tech/azure.svg" },
  { label: "Firebase",         icon: "/tech/firebase.svg" },
  { label: "PostgreSQL",       icon: "/tech/postgresql.svg" },
  { label: "SQL Server",       icon: "/tech/sqlserver.svg" },
  { label: "Docker",           icon: "/tech/docker.svg" },
  { label: "Kubernetes",       icon: "/tech/kubernetes.svg" },
  { label: "TypeScript",       icon: "/tech/typescript.svg" },
  { label: "GraphQL",          icon: "/tech/graphql.svg" },
];

export default function TechStack() {
  return (
    <section id="tech" style={{ background:"var(--bg)", padding:"clamp(70px,10vw,110px) clamp(24px,5vw,80px)", position:"relative", zIndex:1, overflow:"hidden" }}>
      <div style={{ maxWidth:"var(--max-w)", margin:"0 auto", textAlign:"center", position:"relative", zIndex:1 }}>
        <Reveal>
          <div style={{ width:36, height:2, background:"var(--accent)", margin:"0 auto 12px" }} />
          <span style={{ display:"block", fontSize:10, letterSpacing:4, textTransform:"uppercase",
            color:"var(--accent)", fontWeight:700, marginBottom:10 }}>Technology Stack</span>
          <h2 style={{ fontFamily:"var(--font-outfit)", fontSize:"clamp(28px,4vw,46px)", fontWeight:900,
            color:"var(--t1)", letterSpacing:-2, marginBottom:48 }}>
            Built with <span style={{ color:"var(--accent)" }}>World-Class Tech</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <div style={{ display:"flex", flexWrap:"wrap", gap:14, justifyContent:"center" }}>
            {tech.map((t, i) => <TechItem key={t.label} t={t} i={i} />)}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function TechItem({ t, i }: { t: { label: string; icon: string }; i: number }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display:"flex", alignItems:"center", gap:9,
        background: hov ? "rgba(255,255,255,0.07)" : "var(--card)",
        border: `1px solid ${hov ? "var(--accent)" : "var(--border)"}`,
        borderRadius:8, padding:"11px 18px",
        fontSize:13, color: hov ? "var(--accent)" : "var(--t2)", fontWeight:500,
        transition:"all .3s", cursor:"default",
        transform: hov ? "translateY(-4px)" : "none",
        boxShadow: hov ? "0 8px 24px rgba(0,0,0,0.3)" : "none",
        animationDelay: `${i * 0.05}s`,
      }}
    >
      <img
        src={t.icon}
        alt={t.label}
        width={18}
        height={18}
        draggable={false}
        style={{ display:"block", objectFit:"contain", flexShrink:0 }}
      />
      {t.label}
    </div>
  );
}
