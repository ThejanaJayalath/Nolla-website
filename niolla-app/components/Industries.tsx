"use client";
import {
  Truck, ShoppingCart, Network, Factory, Pill, HardHat, Scissors, Dumbbell, Ship, ShieldCheck, Landmark,
  Store, Package, Car, Wrench, Users, Plane, GraduationCap, Smartphone, Lightbulb,
} from "lucide-react";
import Reveal from "./Reveal";
import Tilt from "./Tilt";
import { SectionLabel } from "./Services";

const ITEMS = [
  { Icon: Truck,         cat: "Distribution", title: "Distribution management", a: "64,140,255",  desc: "Stock, orders, routes and collections for distributors and wholesalers.", chips: ["NDE"] },
  { Icon: ShoppingCart,  cat: "Point of sale", title: "POS systems",           a: "40,190,170",  desc: "Fast billing, inventory and multi-branch sales that keep working offline.", chips: ["PositiQ", "NIOLLA POS"] },
  { Icon: Network,       cat: "CRM",           title: "CRM & team inbox",      a: "150,110,255", desc: "Leads, customers and one shared inbox for WhatsApp, Facebook, Instagram, Telegram and web chat.", chips: ["NEXACHAT"] },
  { Icon: Factory,       cat: "ERP",           title: "ERP systems",           a: "255,170,60",  desc: "Sales, stock, purchasing, accounts and staff in one connected system.", chips: ["NEXA ERP"] },
  { Icon: Pill,          cat: "Healthcare",    title: "Pharmacy management",   a: "110,235,190", desc: "Stock with batch and expiry tracking, billing, suppliers and reports.", chips: ["Batch & expiry"] },
  { Icon: HardHat,       cat: "Construction",  title: "Construction & maintenance", a: "255,140,90", desc: "Contracts, jobs, maintenance schedules and an employee database.", chips: ["AMC contracts"] },
  { Icon: Scissors,      cat: "Beauty",        title: "Salon booking",         a: "255,120,160", desc: "Online appointments, staff schedules, services and payments.", chips: ["Bookings"] },
  { Icon: Dumbbell,      cat: "Fitness",       title: "Gym management",        a: "120,220,120", desc: "Members, payments and fingerprint door access linked to fees.", chips: ["Fingerprint"] },
  { Icon: Ship,          cat: "Maritime",      title: "Maritime service systems", a: "90,200,255", desc: "Client management, operational tracking and administrative reporting.", chips: ["Greek Lanka"] },
  { Icon: ShieldCheck,   cat: "Insurance",     title: "Insurance systems",     a: "64,140,255",  desc: "Plans, onboarding, policies, claims, payments and agent leads.", chips: ["InsureEase", "Leads"] },
  { Icon: Landmark,      cat: "Banking",       title: "Banking & micro-credit", a: "150,110,255", desc: "Loans, deposits, SMS alerts and linked branches in one system.", chips: ["Reliance Capital"] },
  { Icon: Store,         cat: "Retail",        title: "E-commerce stores",     a: "255,120,160", desc: "Accounts, wishlists, loyalty points, vouchers, payments and order tracking.", chips: ["ZUMRI", "SOLA", "100+ sites"] },
  { Icon: Package,       cat: "Marketplace",   title: "Marketplaces & classifieds", a: "40,190,170", desc: "Online shops and classified ads together on one platform.", chips: ["Services Lanka"] },
  { Icon: Truck,         cat: "Logistics",     title: "Courier & delivery",    a: "255,170,60",  desc: "Admin dashboard, seller portal, rider app and customer tracking.", chips: ["Order management"] },
  { Icon: Car,           cat: "Automotive",    title: "Vehicle import & stock", a: "90,200,255", desc: "Chassis-based tracking, customs timelines and sales records.", chips: ["Chassis tracking"] },
  { Icon: Wrench,        cat: "Automotive",    title: "Garage & auto parts",   a: "255,140,90",  desc: "Parts catalogue, web portal, POS and mobile app for garages.", chips: ["Parts catalogue"] },
  { Icon: Users,         cat: "Resellers",     title: "Reseller management",   a: "110,235,190", desc: "Reseller accounts, orders, stock and performance in one platform.", chips: ["Accounts", "Stock"] },
  { Icon: Plane,         cat: "Travel",        title: "Travel agency systems", a: "64,140,255",  desc: "Bookings, customers and staff in a CRM with secure sign-in.", chips: ["Niolla Travels"] },
  { Icon: GraduationCap, cat: "Education",     title: "eLearning platforms",   a: "150,110,255", desc: "Courses, learners and progress tracking on the web.", chips: ["Courses"] },
  { Icon: Smartphone,    cat: "Web & mobile",  title: "Websites & mobile apps", a: "40,190,170", desc: "Multilingual websites and Android apps for any business.", chips: ["Reliance Capital MDM"] },
];

export default function Industries() {
  return (
    <section id="industries" style={{ position: "relative", zIndex: 1, background: "transparent", padding: "clamp(80px,10vw,130px) clamp(20px,5vw,80px)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto" }}>
        <Reveal direction="up">
          <div style={{ textAlign: "center", marginBottom: "clamp(36px,5vw,64px)" }}>
            <div style={{ display: "flex", justifyContent: "center" }}><SectionLabel label="Software we build" /></div>
            <h2 style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(30px,4.2vw,56px)", fontWeight: 900, color: "var(--t1)", letterSpacing: -2, lineHeight: 1.06, marginBottom: 14 }}>
              Software for every{" "}
              <span style={{ color: "var(--accent)" }}>kind of business</span>
            </h2>
            <p style={{ fontSize: 14.5, color: "var(--t3)", lineHeight: 1.75, maxWidth: 600, margin: "0 auto" }}>
              From shops and distributors to banks, gyms and shipping companies, we build the system your business runs on.
            </p>
          </div>
        </Reveal>

        <div className="ind-grid">
          {ITEMS.map(({ Icon, cat, title, a, desc, chips }, i) => (
            <Reveal key={title} direction="up" delay={(i % 4) * 0.07}>
              <Tilt max={10}>
                <div className="g3d" style={{ ["--a" as string]: a }}>
                  <span className="g-tag">{cat}</span>
                  <div className="ind-icon" style={{ color: `rgb(${a})` }}><Icon size={22} strokeWidth={1.8} /></div>
                  <h3>{title}</h3>
                  <p style={{ flex: 1 }}>{desc}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
                    {chips.map(c => <span key={c} className="g-chip">{c}</span>)}
                  </div>
                </div>
              </Tilt>
            </Reveal>
          ))}
          <Reveal direction="up" delay={0.1}>
            <Tilt max={10}>
              <div className="g3d" style={{ ["--a" as string]: "255,200,90", justifyContent: "center", background: "linear-gradient(155deg, rgba(60,44,12,.7), rgba(14,10,4,.7))" }}>
                <span className="g-tag">Your idea</span>
                <h3>Don&apos;t see your industry?</h3>
                <p>If a business runs on software, we can build it. Tell us what you need.</p>
                <button
                  onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
                  style={{ marginTop: 16, alignSelf: "flex-start", cursor: "pointer", border: "none", borderRadius: 99, padding: "11px 22px",
                    background: "linear-gradient(110deg,#ffd27a,#ff9d5c)", color: "#1a1004", fontFamily: "var(--font-outfit)", fontWeight: 900, fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase" }}
                >Tell us what you need →</button>
              </div>
            </Tilt>
          </Reveal>
        </div>
      </div>
      <style>{`
        .ind-grid{ display:grid; grid-template-columns:repeat(4,1fr); gap:clamp(14px,1.6vw,22px); }
        .ind-icon{ margin-top:16px; width:44px; height:44px; border-radius:14px; display:grid; place-items:center; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); transform:translateZ(44px); }
        @media (max-width:1100px){ .ind-grid{ grid-template-columns:repeat(3,1fr);} }
        @media (max-width:800px){ .ind-grid{ grid-template-columns:repeat(2,1fr);} }
        @media (max-width:520px){ .ind-grid{ grid-template-columns:1fr;} }
      `}</style>
    </section>
  );
}
