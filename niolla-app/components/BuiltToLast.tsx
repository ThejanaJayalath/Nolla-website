"use client";
import { ShieldCheck, Smartphone, Zap, KeyRound, TrendingUp, Languages, DatabaseBackup, LayoutDashboard } from "lucide-react";
import Reveal from "./Reveal";
import Tilt from "./Tilt";
import { SectionLabel } from "./Services";

const PRINCIPLES = [
  { Icon: ShieldCheck,     a: "64,140,255",  t: "Secure & compliant",       d: "Secure and compliant architecture from day one." },
  { Icon: Smartphone,      a: "40,190,170",  t: "Mobile responsive",        d: "Works beautifully on every screen." },
  { Icon: Zap,             a: "255,170,60",  t: "Local-first",              d: "Designed for unreliable power and internet." },
  { Icon: KeyRound,        a: "150,110,255", t: "Secure sign-in",           d: "Secure sign-in for every user." },
  { Icon: TrendingUp,      a: "110,235,190", t: "Startup to enterprise",    d: "Scales from one idea to many branches." },
  { Icon: Languages,       a: "255,120,160", t: "Sinhala · English · Tamil", d: "Support in the languages your customers use." },
  { Icon: DatabaseBackup,  a: "90,200,255",  t: "Automated backups",        d: "Scheduled backups of live servers." },
  { Icon: LayoutDashboard, a: "255,140,90",  t: "Dashboards & reports",     d: "Admin dashboards and reporting built in." },
];
const TECH = ["React", "Vite", "Tailwind CSS", "Node.js", "Android apps", "Cloud & VPS hosting", "AI integration", "Payment gateways"];

export default function BuiltToLast() {
  return (
    <section id="builtlast" style={{ position: "relative", zIndex: 1, background: "transparent", padding: "clamp(80px,10vw,130px) clamp(20px,5vw,80px)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto" }}>
        <Reveal direction="up">
          <div style={{ textAlign: "center", marginBottom: "clamp(36px,5vw,64px)" }}>
            <div style={{ display: "flex", justifyContent: "center" }}><SectionLabel label="Why Niolla" /></div>
            <h2 style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(30px,4.2vw,56px)", fontWeight: 900, color: "var(--t1)", letterSpacing: -2, lineHeight: 1.06, marginBottom: 14 }}>
              Built to last,{" "}
              <span style={{ color: "var(--accent)" }}>proven across industries</span>
            </h2>
            <p style={{ fontSize: 14.5, color: "var(--t3)", lineHeight: 1.75, maxWidth: 640, margin: "0 auto" }}>
              Through strategic planning, agile development and a client-focused approach, we turn complex challenges into efficient digital systems that deliver measurable results.
            </p>
          </div>
        </Reveal>

        <div className="btl-grid">
          {PRINCIPLES.map(({ Icon, a, t, d }, i) => (
            <Reveal key={t} direction="up" delay={(i % 4) * 0.07}>
              <Tilt max={11}>
                <div className="g3d" style={{ ["--a" as string]: a, minHeight: 190 }}>
                  <div className="btl-ico" style={{ color: `rgb(${a})`, borderColor: `rgba(${a},.35)`, background: `rgba(${a},.1)` }}><Icon size={24} strokeWidth={1.7} /></div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>

        <Reveal direction="up" delay={0.1}>
          <div className="btl-tech">
            <span className="btl-label">Technology we use</span>
            {TECH.map(x => <span key={x} className="btl-pill">{x}</span>)}
          </div>
        </Reveal>
      </div>
      <style>{`
        .btl-grid{ display:grid; grid-template-columns:repeat(4,1fr); gap:clamp(14px,1.8vw,24px); }
        .btl-ico{ width:52px; height:52px; border-radius:16px; display:grid; place-items:center; border:1px solid; transform:translateZ(40px); }
        .btl-tech{ margin-top:clamp(28px,4vw,48px); display:flex; flex-wrap:wrap; gap:10px; justify-content:center; align-items:center; }
        .btl-label{ font-size:10px; font-weight:800; letter-spacing:.2em; text-transform:uppercase; color:var(--t3); margin-right:8px; }
        .btl-pill{ font-size:12px; font-weight:700; color:var(--t1); padding:9px 18px; border-radius:99px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.14);
          transition:transform .35s var(--ease), border-color .3s, background .3s; }
        .btl-pill:hover{ transform:translateY(-4px) scale(1.05); border-color:rgba(160,200,255,.6); background:rgba(160,200,255,.12); }
        @media (max-width:1000px){ .btl-grid{ grid-template-columns:repeat(2,1fr);} }
        @media (max-width:520px){ .btl-grid{ grid-template-columns:1fr;} }
      `}</style>
    </section>
  );
}
