"use client";
import { useState } from "react";
import Reveal from "./Reveal";
import Tilt from "./Tilt";
import {
  LayoutTemplate, Server, Smartphone, Cloud, Container, Database,
  type LucideIcon,
} from "lucide-react";

type Tool = { name: string; src: string };
type Category = { title: string; Icon: LucideIcon; tools: Tool[] };

const categories: Category[] = [
  {
    title: "Web & Frontend",
    Icon: LayoutTemplate,
    tools: [
      { name: "React / Next.js", src: "/tech/react.svg" },
      { name: "TypeScript",      src: "/tech/typescript.svg" },
      { name: "GraphQL",         src: "/tech/graphql.svg" },
    ],
  },
  {
    title: "Backend & APIs",
    Icon: Server,
    tools: [
      { name: "Node.js",   src: "/tech/nodejs.svg" },
      { name: ".NET Core", src: "/tech/dotnetcore.svg" },
    ],
  },
  {
    title: "Mobile Apps",
    Icon: Smartphone,
    tools: [
      { name: "React Native", src: "/tech/reactnative.svg" },
      { name: "Flutter",      src: "/tech/flutter.svg" },
    ],
  },
  {
    title: "Cloud Platforms",
    Icon: Cloud,
    tools: [
      { name: "Amazon AWS",      src: "/tech/aws.svg" },
      { name: "Microsoft Azure", src: "/tech/azure.svg" },
    ],
  },
  {
    title: "DevOps & Containers",
    Icon: Container,
    tools: [
      { name: "Docker",     src: "/tech/docker.svg" },
      { name: "Kubernetes", src: "/tech/kubernetes.svg" },
    ],
  },
  {
    title: "Data & Storage",
    Icon: Database,
    tools: [
      { name: "PostgreSQL", src: "/tech/postgresql.svg" },
      { name: "SQL Server", src: "/tech/sqlserver.svg" },
      { name: "Firebase",   src: "/tech/firebase.svg" },
    ],
  },
];

export default function TechStack() {
  return (
    <section id="tech" style={{ background:"rgba(8,8,8,0.34)", padding:"clamp(70px,10vw,110px) clamp(24px,5vw,80px)", position:"relative", zIndex:1, overflow:"hidden" }}>
      <div style={{ maxWidth:"var(--max-w)", margin:"0 auto", textAlign:"center", position:"relative", zIndex:1 }}>
        <Reveal>
          <div style={{ width:36, height:2, background:"var(--accent)", margin:"0 auto 12px" }} />
          <span style={{ display:"block", fontSize:10, letterSpacing:4, textTransform:"uppercase",
            color:"var(--accent)", fontWeight:700, marginBottom:10 }}>Technology Stack</span>
          <h2 style={{ fontFamily:"var(--font-outfit)", fontSize:"clamp(28px,4vw,46px)", fontWeight:900,
            color:"var(--t1)", letterSpacing:-2, marginBottom:56 }}>
            Built with <span style={{ color:"var(--accent)" }}>World-Class Tech</span>
          </h2>
        </Reveal>

        <div className="tech-grid" style={{
          display:"grid",
          gridTemplateColumns:"repeat(auto-fit, minmax(280px, 1fr))",
          gap:18,
        }}>
          {categories.map((c, i) => <CategoryCard key={c.title} c={c} i={i} />)}
        </div>
      </div>
      <style>{`
        @media (max-width: 640px) {
          .tech-grid { grid-template-columns: repeat(2, 1fr) !important; gap: 12px !important; }
          .tech-card { padding: 24px 12px 20px !important; border-radius: 14px !important; }
          .tech-card h3 { font-size: 14px !important; margin-bottom: 14px !important; }
          .tech-card > div:nth-of-type(1) { margin-bottom: 14px !important; }
          .tech-card img { width: 26px; height: 26px; }
        }
      `}</style>
    </section>
  );
}

function CategoryCard({ c, i }: { c: Category; i: number }) {
  const [hov, setHov] = useState(false);
  const { Icon } = c;
  return (
    <Reveal delay={i * 0.06} direction="up" style={{ height:"100%" }}>
      <Tilt max={7}>
      <div
        className="tech-card"
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          height:"100%",
          display:"flex", flexDirection:"column", alignItems:"center",
          background:"var(--card)",
          border:`1px solid ${hov ? "rgba(255,255,255,0.22)" : "var(--border)"}`,
          borderRadius:16,
          padding:"38px 28px 32px",
          transition:"border-color .35s var(--ease), transform .35s var(--ease), box-shadow .35s var(--ease)",
          transform: hov ? "translateY(-6px)" : "none",
          boxShadow: hov ? "0 24px 50px rgba(0,0,0,0.5)" : "none",
        }}
      >
        <Icon
          size={38}
          strokeWidth={1.4}
          color="var(--t1)"
          style={{ marginBottom:18, opacity: hov ? 1 : 0.85, transition:"opacity .35s" }}
        />
        <h3 style={{ fontFamily:"var(--font-outfit)", fontSize:18, fontWeight:800,
          color:"var(--t1)", letterSpacing:"-0.02em", marginBottom:20 }}>
          {c.title}
        </h3>

        <div style={{ width:"100%", height:1, background:"var(--border)", marginBottom:22 }} />

        <div style={{ display:"flex", flexWrap:"wrap", gap:18, justifyContent:"center", alignItems:"center", marginTop:"auto" }}>
          {c.tools.map(t => (
            <img
              key={t.name}
              src={t.src}
              alt={t.name}
              title={t.name}
              width={30}
              height={30}
              draggable={false}
              style={{ display:"block", objectFit:"contain", flexShrink:0, transition:"transform .25s var(--ease)" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.18)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
            />
          ))}
        </div>
      </div>
      </Tilt>
    </Reveal>
  );
}
