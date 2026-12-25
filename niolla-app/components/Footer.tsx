"use client";
import Image from "next/image";
import Reveal from "./Reveal";
import { QUOTE_URL, NEXA_URL } from "@/lib/links";

const COLS: { title: string; links: { label: string; href: string; ext?: boolean }[] }[] = [
  { title: "Explore", links: [
    { label: "Home", href: "#hero" }, { label: "Products & process", href: "#process" }, { label: "Software we build", href: "#industries" },
    { label: "Proven results", href: "#portfolio" }, { label: "Recent launches", href: "#launches" }, { label: "Our team", href: "#about" }, { label: "Contact", href: "#contact" },
  ] },
  { title: "Our products", links: [
    { label: "InsureEase", href: "#process" }, { label: "PositiQ · NIOLLA POS", href: "#process" }, { label: "NEXACHAT", href: "#process" },
    { label: "NDE Distribution", href: "#process" }, { label: "Niolla Desk", href: "#process" }, { label: "Niolla Travels", href: "#process" },
  ] },
  { title: "What we build", links: [
    { label: "POS systems", href: "#industries" }, { label: "ERP & enterprise", href: "#industries" }, { label: "E-commerce platforms", href: "#industries" },
    { label: "Insurance & finance", href: "#industries" }, { label: "Web & mobile apps", href: "#industries" },
  ] },
];

const go = (e: React.MouseEvent, href: string) => {
  if (!href.startsWith("#")) return;
  e.preventDefault();
  document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export default function Footer() {
  return (
    <footer style={{ position: "relative", zIndex: 2, padding: "clamp(60px,8vw,110px) clamp(16px,4vw,56px) 28px", overflow: "hidden" }}>
      {/* giant outlined wordmark */}
      <div aria-hidden className="ft-mark">NIOLLA</div>

      <div style={{ maxWidth: 1320, margin: "0 auto", position: "relative" }}>
        {/* CTA panel */}
        <Reveal direction="up">
          <div className="g3d ft-cta" style={{ ["--a" as string]: "140,190,255", padding: "clamp(28px,4vw,56px)" }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <span className="g-tag">Ready to start?</span>
              <h2 style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(28px,4vw,56px)", fontWeight: 900, color: "#fff", letterSpacing: -2.2, lineHeight: 1.04, margin: "16px 0 12px", transform: "none" }}>
                We inspire <span style={{ color: "var(--accent)" }}>digital journeys.</span>
              </h2>
              <p style={{ fontSize: 14.5, color: "rgba(255,255,255,.6)", lineHeight: 1.7, maxWidth: 520, transform: "none" }}>
                Custom software, POS systems, e-commerce platforms and enterprise solutions — designed and built in Sri Lanka.
              </p>
            </div>
            <div className="ft-ctabtns">
              <a href={QUOTE_URL} target="_blank" rel="noopener noreferrer" className="ft-primary">Get a free quote <span>↗</span></a>
              <a href={NEXA_URL} target="_blank" rel="noopener noreferrer" className="ft-ghost">Login to NEXA</a>
            </div>
          </div>
        </Reveal>

        {/* link grid */}
        <div className="ft-grid">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
              <Image src="/logo.png" alt="NIOLLA" width={40} height={40} style={{ objectFit: "contain" }} />
              <span style={{ fontFamily: "var(--font-outfit)", fontWeight: 900, fontSize: 22, letterSpacing: 3, color: "var(--t1)" }}>NIOLLA</span>
            </div>
            <p style={{ fontSize: 13.5, color: "var(--t3)", lineHeight: 1.8, maxWidth: 320, marginBottom: 22 }}>
              Sri Lanka&apos;s next-gen software studio. 170+ POS deployments, 100+ e-commerce sites and 300+ customers across the island.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <a className="ft-contact" href="mailto:contact@niolla.tech">✉ contact@niolla.tech</a>
              <a className="ft-contact" href="tel:+94776651638">☏ 077 665 1638</a>
              <a className="ft-contact" href="https://wa.me/94776651638" target="_blank" rel="noopener noreferrer">💬 WhatsApp us</a>
              <span className="ft-contact" style={{ cursor: "default" }}>⌖ Kurunegala, Sri Lanka</span>
            </div>
          </div>
          {COLS.map(c => (
            <div key={c.title}>
              <div className="ft-title">{c.title}</div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                {c.links.map(l => (
                  <li key={l.label}><a className="ft-link" href={l.href} onClick={e => go(e, l.href)}>{l.label}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="ft-bottom">
          <span>© {new Date().getFullYear()} NIOLLA Solutions (Pvt) Ltd. All rights reserved.</span>
          <span style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
            <a className="ft-link" href="https://www.niolla.tech" target="_blank" rel="noopener noreferrer">www.niolla.tech</a>
            <a className="ft-link" href="#hero" onClick={e => go(e, "#hero")}>Back to top ↑</a>
          </span>
        </div>
      </div>

      <style>{`
        .ft-mark{ position:absolute; left:50%; bottom:-0.16em; transform:translateX(-50%); font-family:var(--font-outfit); font-weight:900; font-size:clamp(90px,23vw,380px);
          letter-spacing:-.04em; line-height:1; color:transparent; -webkit-text-stroke:1.5px rgba(160,200,255,.13); pointer-events:none; user-select:none; white-space:nowrap; }
        .ft-cta{ display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:28px; height:auto; }
        .ft-ctabtns{ display:flex; gap:14px; flex-wrap:wrap; }
        .ft-primary{ display:inline-flex; align-items:center; gap:10px; padding:17px 30px; border-radius:16px; text-decoration:none; color:#06070c; font-family:var(--font-outfit); font-size:13px; font-weight:900; letter-spacing:.1em; text-transform:uppercase;
          background:linear-gradient(110deg,#9fd0ff,#b9a3ff 55%,#8cf0cb); box-shadow:0 14px 44px rgba(120,160,255,.3); transition:transform .3s var(--ease), box-shadow .3s; }
        .ft-primary:hover{ transform:translateY(-3px); box-shadow:0 20px 56px rgba(120,160,255,.5); }
        .ft-primary span{ transition:transform .3s var(--ease); } .ft-primary:hover span{ transform:translate(3px,-3px); }
        .ft-ghost{ display:inline-flex; align-items:center; padding:17px 26px; border-radius:16px; text-decoration:none; color:#dbe9ff; font-size:12.5px; font-weight:800; letter-spacing:.1em; text-transform:uppercase;
          border:1px solid rgba(160,200,255,.4); background:rgba(140,190,255,.07); transition:background .3s, transform .3s var(--ease); }
        .ft-ghost:hover{ background:rgba(140,190,255,.18); transform:translateY(-3px); }
        .ft-grid{ display:grid; grid-template-columns:1.5fr 1fr 1fr 1fr; gap:clamp(28px,4vw,64px); padding:clamp(44px,6vw,80px) clamp(4px,1vw,16px) clamp(40px,5vw,70px); position:relative; }
        .ft-title{ font-size:10.5px; letter-spacing:.22em; text-transform:uppercase; font-weight:800; color:var(--accent); margin-bottom:20px; }
        .ft-link{ font-size:13.5px; color:var(--t3); text-decoration:none; transition:color .25s, padding-left .3s var(--ease); display:inline-block; }
        .ft-link:hover{ color:var(--t1); padding-left:6px; }
        .ft-contact{ font-size:13.5px; color:var(--t2); text-decoration:none; transition:color .25s; width:fit-content; }
        a.ft-contact:hover{ color:var(--accent); }
        .ft-bottom{ display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px; padding-top:22px; border-top:1px solid rgba(255,255,255,.1); font-size:12px; color:var(--t3); position:relative; }
        @media (max-width:900px){ .ft-grid{ grid-template-columns:1fr 1fr } .ft-grid > :first-child{ grid-column:1 / -1 } }
        @media (max-width:520px){ .ft-grid{ grid-template-columns:1fr } .ft-ctabtns{ width:100% } .ft-primary,.ft-ghost{ width:100%; justify-content:center } .ft-bottom{ flex-direction:column; align-items:flex-start } }
        html[data-theme="light"] .ft-mark{ -webkit-text-stroke-color:rgba(222,230,250,.5); }
      `}</style>
    </footer>
  );
}
