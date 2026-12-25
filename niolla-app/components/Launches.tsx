"use client";
import Reveal from "./Reveal";
import Tilt from "./Tilt";
import { SectionLabel } from "./Services";

const LAUNCHES = [
  { name: "Niolla NEXA ERP & POS",  cat: "ERP · POS",           a: "150,110,255", img: 1,  desc: "Inventory, sales, finance and HR in one powerful dashboard.", url: "nexa.niolla.tech" },
  { name: "Reliance Capital",       cat: "Finance",             a: "64,140,255",  img: 10, desc: "Company website with customer and staff portals for a Kandy-based micro-credit company.", url: "relianceca.com" },
  { name: "ZUMRI Ceylon",           cat: "Luxury fashion",      a: "255,170,60",  img: 6,  desc: "Luxury fashion e-commerce with customer accounts, wishlists and loyalty points.", url: "zumri.niolla.tech" },
  { name: "SOLA",                   cat: "E-commerce",          a: "255,120,160", img: 5,  desc: "Online fashion store with new arrivals, deals, wishlist and gift vouchers.", url: "solawebsite.niolla.tech" },
  { name: "Leedsmart Advertising",  cat: "Print & advertising", a: "255,90,90",   img: 2,  desc: "Online ordering for printing, signage and branding — active since 2006.", url: "leedsmartads.com" },
  { name: "Al Marssa Arts LLC",     cat: "Signage · UAE",       a: "255,170,60",  img: 4,  desc: "Signage, hoardings and vehicle wraps for the UAE, with a free quote button.", url: "almarsa.niolla.tech" },
  { name: "Services Lanka",         cat: "Marketplace",         a: "64,140,255",  img: 3,  desc: "Find skilled workers you can trust, near you — in Sinhala and English.", url: "serviceslanka.com" },
  { name: "EDWA Holdings",          cat: "Group of companies",  a: "255,110,90",  img: 14, desc: "Import, export, manufacturing and trading group website with an online store.", url: "edwa.niolla.tech" },
  { name: "Niolla Travels System",  cat: "Travel CRM",          a: "170,110,255", img: 7,  desc: "Leads, packages, quotations and bookings made simple, with secure sign-in.", url: "travels.niolla.tech" },
  { name: "NDE Distribution System", cat: "Distribution",       a: "255,170,60",  img: 8,  desc: "Suppliers, invoices, stock and sales in one dashboard, with passcode sign-in.", url: "nde.niolla.tech" },
  { name: "Niolla NEXA ERP",        cat: "Internal ERP",        a: "255,150,70",  img: 9,  desc: "Projects, tickets, employees and reports in one place.", url: "nexa.niolla.tech" },
  { name: "Niolla Insurance System", cat: "Insurance",          a: "90,120,255",  img: 12, desc: "Prospects, proposals and agent teams in one dashboard.", url: "Agent portal" },
  { name: "Niolla InsureEase",      cat: "Insurance",           a: "110,100,255", img: 15, desc: "Online life insurance quote and application.", url: "InsureEase" },
  { name: "Gothic Serenity Salon",  cat: "Beauty",              a: "200,120,140", img: 13, desc: "Salon website with online appointment booking.", url: "saloon.niolla.tech" },
  { name: "Gent's Parlor",          cat: "Fashion store",       a: "220,200,120", img: 11, desc: "Online store for a cycling jersey collection.", url: "Online store" },
  { name: "FinFlow",                cat: "Finance app",         a: "40,190,200",  img: 16, desc: "Track income, expenses and credits in one place.", url: "Personal finance" },
];

const initials = (n: string) => n.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();

export default function Launches() {
  return (
    <section id="launches" style={{ position: "relative", zIndex: 1, background: "transparent", padding: "clamp(80px,10vw,130px) clamp(20px,5vw,80px)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto" }}>
        <Reveal direction="up">
          <div style={{ textAlign: "center", marginBottom: "clamp(36px,5vw,64px)" }}>
            <div style={{ display: "flex", justifyContent: "center" }}><SectionLabel label="Recent launches" /></div>
            <h2 style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(30px,4.2vw,56px)", fontWeight: 900, color: "var(--t1)", letterSpacing: -2, lineHeight: 1.06, marginBottom: 14 }}>
              Live products for{" "}
              <span style={{ color: "var(--accent)" }}>Sri Lankan businesses</span>
            </h2>
            <p style={{ fontSize: 14.5, color: "var(--t3)", lineHeight: 1.75, maxWidth: 560, margin: "0 auto" }}>
              300+ customers trust Niolla for finance, retail, travel, distribution and more. A few that are live and working today.
            </p>
          </div>
        </Reveal>

        <div className="lau-grid">
          {LAUNCHES.map((l, i) => (
            <Reveal key={l.name} direction={i % 2 ? "right" : "left"} delay={(i % 3) * 0.08}>
              <Tilt max={9}>
                <div className="g3d" style={{ ["--a" as string]: l.a, padding: 0 }}>
                  <div className="lau-banner" style={{ background: `linear-gradient(135deg, rgba(${l.a},.35), rgba(${l.a},.06))` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/projects/${l.img}.jpg`} alt={`${l.name} — project screenshot`} loading="lazy" className="lau-img" />
                    <span className="g-tag" style={{ position: "absolute", top: 12, left: 12, background: "rgba(8,10,18,.72)" }}>{l.cat}</span>
                  </div>
                  <div style={{ padding: "6px 22px 22px", display: "flex", flexDirection: "column", flex: 1 }}>
                    <h3 style={{ marginTop: 10 }}>{l.name}</h3>
                    <p style={{ flex: 1 }}>{l.desc}</p>
                    <div className="lau-url" style={{ color: `rgb(${l.a})` }}>{l.url} <b>↗</b></div>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          ))}
          <Reveal direction="up" delay={0.1}>
            <Tilt max={9}>
              <div className="g3d" style={{ ["--a" as string]: "255,200,90", justifyContent: "center", background: "linear-gradient(155deg, rgba(60,44,12,.7), rgba(14,10,4,.7))" }}>
                <span className="g-tag">Next up</span>
                <h3>Your business could be next.</h3>
                <p>Tell us what you need and we will build it.<br />contact@niolla.tech · 077 665 1638</p>
              </div>
            </Tilt>
          </Reveal>
        </div>
      </div>
      <style>{`
        .lau-grid{ display:grid; grid-template-columns:repeat(3,1fr); gap:clamp(14px,1.8vw,26px); }
        .lau-banner{ position:relative; height:200px; overflow:hidden; transform:translateZ(20px); }
        .lau-img{ position:absolute; left:0; top:0; width:100%; height:100%; object-fit:cover; object-position:50% 64%; transition:transform .8s var(--ease); }
        .g3d:hover .lau-img{ transform:scale(1.07); }
        .lau-mono{ font-family:var(--font-outfit); font-weight:900; font-size:56px; letter-spacing:-3px; text-shadow:0 0 40px currentColor; position:relative; z-index:1; animation:lauFloat 5s ease-in-out infinite; }
        @keyframes lauFloat{ 50%{ transform:translateY(-6px) } }
        .lau-grid-bg{ position:absolute; inset:0; background-image:radial-gradient(rgba(255,255,255,.18) 1px, transparent 1px); background-size:16px 16px; opacity:.5; mask-image:linear-gradient(to bottom, #000, transparent); -webkit-mask-image:linear-gradient(to bottom,#000,transparent); }
        .lau-url{ margin-top:14px; font-size:11px; font-weight:800; letter-spacing:.06em; }
        .lau-url b{ display:inline-block; transition:transform .35s var(--ease); }
        .g3d:hover .lau-url b{ transform:translate(4px,-4px); }
        @media (max-width:1000px){ .lau-grid{ grid-template-columns:repeat(2,1fr);} }
        @media (max-width:600px){ .lau-grid{ grid-template-columns:1fr;} }
      `}</style>
    </section>
  );
}
