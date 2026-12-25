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
    <div className="pcard" style={{ ["--a" as string]: p.accent }}>
      <div className="pc-border" />
      <div className="pc-shine" />
      <div className="pc-shot">
        <img src={p.image} alt={p.title} loading="lazy" />
        <span className="pc-tag">{p.tag}</span>
        <div className="pc-fade" />
      </div>
      <div className="pc-body">
        <h3>{p.title}</h3>
        <p>{p.desc}</p>
        <div className="pc-tech">
          {p.tech.map(t => <span key={t}>{t}</span>)}
        </div>
        <div className="pc-cta"><span>View case</span><i>→</i></div>
      </div>
    </div>
  );
}

export default function Process() {
  return (
    <section id="portfolio" style={{
      background: "rgba(8,8,8,0.14)", padding: "clamp(80px,12vw,140px) clamp(24px,5vw,80px)",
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
        .pcard{ position:relative; height:100%; display:flex; flex-direction:column; border-radius:24px; overflow:hidden; isolation:isolate;
          background:linear-gradient(160deg, rgba(20,22,34,.78), rgba(6,7,12,.7)); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px);
          box-shadow:0 30px 80px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.08); transition:box-shadow .4s; transform-style:preserve-3d; }
        .pcard:hover{ box-shadow:0 44px 110px rgba(0,0,0,.75), 0 0 80px rgba(var(--a),.25), inset 0 1px 0 rgba(255,255,255,.16); }
        .pc-border{ position:absolute; inset:0; border-radius:inherit; padding:1.2px; pointer-events:none; z-index:4;
          background:conic-gradient(from var(--ang,0deg), transparent, rgba(var(--a),.95) 16%, transparent 34%, transparent 66%, rgba(var(--a),.5) 82%, transparent);
          -webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite:xor; mask-composite:exclude;
          animation:pcSpin 8s linear infinite; }
        @property --ang{ syntax:'<angle>'; initial-value:0deg; inherits:false; }
        @keyframes pcSpin{ to{ --ang:360deg } }
        .pc-shine{ position:absolute; top:0; bottom:0; width:40%; left:-60%; z-index:3; pointer-events:none; transform:skewX(-18deg);
          background:linear-gradient(90deg, transparent, rgba(255,255,255,.12), transparent); }
        .pcard:hover .pc-shine{ left:130%; transition:left .9s cubic-bezier(.16,1,.3,1); }
        .pc-shot{ position:relative; aspect-ratio:16/10; overflow:hidden; background:#06070b; transform:translateZ(24px); }
        .pc-shot img{ width:100%; height:100%; object-fit:cover; object-position:top center; display:block; transition:transform 1.1s cubic-bezier(.16,1,.3,1); }
        .pcard:hover .pc-shot img{ transform:scale(1.07) translateY(-2%); }
        .pc-fade{ position:absolute; inset:auto 0 0 0; height:45%; background:linear-gradient(to top, rgba(6,7,12,.95), transparent); }
        .pc-tag{ position:absolute; top:14px; left:14px; z-index:2; font-size:9px; font-weight:800; letter-spacing:.16em; text-transform:uppercase;
          color:rgb(var(--a)); background:rgba(6,7,12,.7); border:1px solid rgba(var(--a),.45); border-radius:99px; padding:5px 12px; backdrop-filter:blur(6px); }
        .pc-body{ display:flex; flex-direction:column; flex:1; padding:6px 24px 24px; margin-top:-28px; position:relative; z-index:2; transform:translateZ(40px); }
        .pc-body h3{ font-family:var(--font-outfit); font-size:19px; font-weight:800; color:#fff; letter-spacing:-.4px; line-height:1.3; margin-bottom:10px; }
        .pc-body p{ font-size:12.5px; color:rgba(255,255,255,.55); line-height:1.7; margin-bottom:16px; flex:1; }
        .pc-tech{ display:flex; flex-wrap:wrap; gap:6px; }
        .pc-tech span{ font-size:9px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:rgb(var(--a)); background:rgba(var(--a),.09);
          border:1px solid rgba(var(--a),.24); border-radius:99px; padding:4px 11px; transition:transform .3s, background .3s; }
        .pcard:hover .pc-tech span{ background:rgba(var(--a),.18); }
        .pc-cta{ display:inline-flex; align-items:center; gap:8px; margin-top:18px; font-size:11px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:rgb(var(--a)); }
        .pc-cta i{ font-style:normal; display:inline-block; transition:transform .35s cubic-bezier(.16,1,.3,1); }
        .pcard:hover .pc-cta i{ transform:translateX(7px); }
        @media(max-width:1024px){ .prod-grid{ grid-template-columns:repeat(2,1fr)!important } }
        @media(max-width:640px) { .prod-grid{ grid-template-columns:1fr!important } }
      `}</style>
    </section>
  );
}
