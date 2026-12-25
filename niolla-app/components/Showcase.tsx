"use client";
/**
 * Showcase — five self-playing product demos (POS, distribution, WhatsApp bot,
 * ERP, CRM). Each one is a tiny state machine that only ticks while it is on
 * screen, wrapped in the shared 3-D glass card + tilt.
 */
import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import Tilt from "./Tilt";
import { SectionLabel } from "./Services";

/* ── shared: loop a counter while the element is visible ───────────────── */
function useLoop(total: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.25 });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setStep(s => (s + 1) % total), ms);
    return () => clearInterval(id);
  }, [on, total, ms]);
  return { ref, step };
}
const fmt = (n: number) => n.toLocaleString("en-US");

/* ═════════════════ 1 · POS ═════════════════ */
const ITEMS = [
  { n: "Basmati rice 5kg", p: 3200, e: "🍚" }, { n: "Tea 400g", p: 1450, e: "🍵" },
  { n: "Milk powder", p: 1980, e: "🥛" },       { n: "Bath soap x3", p: 870, e: "🧼" },
];
function PosDemo() {
  const { ref, step } = useLoop(9, 900);       // 1-4 scan · 5 total · 6 paid · 7 bill torn off · 8 reset
  const shown = step >= 1 && step <= 7 ? Math.min(step, 4) : 0;
  const total = ITEMS.slice(0, shown).reduce((a, b) => a + b.p, 0);
  const paid = step >= 6 && step <= 7, out = step === 7;
  const printing = step >= 1 && step <= 5;
  /* paper height grows as the printer pushes the bill out */
  const paperH = step === 0 || step === 8 ? 44 : 78 + shown * 26 + (step >= 5 ? 34 : 0);
  return (
    <div ref={ref} className="sc-dev sc-pos">
      <div className="sc-bar"><i /><i /><i /><span>NIOLLA POS · Counter 1</span></div>
      <div className="sc-pos-body">
        <div className="sc-tiles">
          {ITEMS.map((it, i) => (
            <div key={it.n} className={`sc-tile ${step === i + 1 ? "scan" : ""} ${shown > i ? "done" : ""}`}>
              <b>{it.e}</b><span>{it.n}</span><em>Rs {fmt(it.p)}</em>
              {step === i + 1 && <u className="sc-beam" />}
            </div>
          ))}
        </div>
        <div className="sc-bill-wrap">
          <div className="sc-printer">
            <i className={printing ? "on" : ""} />
            <span>{printing ? "PRINTING…" : step >= 6 && step <= 7 ? "BILL PRINTED ✓" : "READY"}</span>
            <u className="sc-slot" />
          </div>
          <div className="sc-paper" style={{ height: paperH, transform: out ? "translateY(130px) rotate(5deg)" : "none", opacity: out || step === 8 ? 0 : 1 }}>
            <div className="sc-bill">
              <div className="sc-bill-h">INV-1042 <small>MMM Stores</small></div>
              {ITEMS.slice(0, shown).map(it => (
                <div key={it.n} className="sc-line"><em className="sc-drop">{it.e}</em><span>{it.n}</span><b>{fmt(it.p)}</b></div>
              ))}
              {shown === 0 && <div className="sc-empty">Scan a product…</div>}
              {step >= 5 && <div className="sc-total"><span>Total</span><b>Rs {fmt(total)}</b></div>}
              {paid && <div className="sc-stamp">PAID ✓</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═════════════════ 2 · Distribution ═════════════════ */
const STOPS = [{ x: 46, y: 206, n: "Warehouse" }, { x: 150, y: 70, n: "Kandy" }, { x: 290, y: 112, n: "Matale" }, { x: 338, y: 214, n: "Kurunegala" }];
function DistDemo() {
  const { ref, step } = useLoop(8, 1500);
  const at = Math.min(step, 3), done = step >= 3 ? 3 : step;
  const stockA = [82, 64, 40, 22].map((v, i) => (i <= 0 ? v : v)); void stockA;
  const stock = 90 - done * 22;
  const collected = [0, 48500, 132000, 241500][done];
  const truck = STOPS[at];
  return (
    <div ref={ref} className="sc-dev sc-dist">
      <div className="sc-bar"><i /><i /><i /><span>NDE · Route #12 · Today</span></div>
      <div className="sc-dist-body">
        <svg viewBox="0 0 400 260" className="sc-map">
          <defs><pattern id="scg" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,.06)" /></pattern></defs>
          <rect width="400" height="260" fill="url(#scg)" />
          <path d="M46 206 C 90 130, 110 80, 150 70 S 250 120, 290 112 S 330 170, 338 214" fill="none" stroke="rgba(255,170,60,.25)" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
          <path d="M46 206 C 90 130, 110 80, 150 70 S 250 120, 290 112 S 330 170, 338 214" fill="none" stroke="rgb(255,170,60)" strokeWidth="3" strokeLinecap="round" pathLength={3} strokeDasharray={3} strokeDashoffset={3 - done} style={{ transition: "stroke-dashoffset 1.4s ease" }} />
          {STOPS.map((s, i) => (
            <g key={s.n} transform={`translate(${s.x} ${s.y})`}>
              <circle r={i <= done ? 11 : 8} fill={i <= done ? "rgba(255,170,60,.28)" : "rgba(255,255,255,.08)"} stroke={i <= done ? "rgb(255,170,60)" : "rgba(255,255,255,.3)"} style={{ transition: "all .5s" }} />
              <text y="-17" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.75)" fontWeight="700">{s.n}</text>
              {i > 0 && i <= done && <text y="4" textAnchor="middle" fontSize="11" fill="rgb(255,200,120)">✓</text>}
            </g>
          ))}
          <g style={{ transform: `translate(${truck.x}px, ${truck.y}px)`, transition: "transform 1.4s cubic-bezier(.6,.05,.3,1)" }}>
            <circle r="17" fill="rgba(255,170,60,.18)"><animate attributeName="r" values="14;22;14" dur="1.6s" repeatCount="indefinite" /></circle>
            <text y="6" textAnchor="middle" fontSize="20">🚚</text>
          </g>
        </svg>
        <div className="sc-dist-side">
          <div className="sc-kpi"><span>Orders delivered</span><b>{done} / 3</b></div>
          <div className="sc-kpi"><span>Collected</span><b>Rs {fmt(collected)}</b></div>
          <div className="sc-kpi"><span>Truck stock</span>
            <div className="sc-prog"><i style={{ width: `${stock}%`, background: "linear-gradient(90deg,#ffb347,#ff8a3d)" }} /></div></div>
        </div>
      </div>
    </div>
  );
}

/* ═════════════════ 3 · WhatsApp bot ═════════════════ */
function WaDemo() {
  const { ref, step } = useLoop(14, 800);
  const typed = step === 1 ? "h" : step === 2 ? "hi" : step === 7 ? "2" : "";
  const msgs: { me: boolean; t: string; at: number }[] = [
    { me: true, t: "hi", at: 3 },
    { me: false, t: "Hi 👋 Welcome to Niolla Store! Reply 1 for balance · 2 for a new order", at: 5 },
    { me: true, t: "2", at: 8 },
    { me: false, t: "Order #1042 confirmed ✅ Total Rs 7,500. We'll WhatsApp the slip.", at: 10 },
  ];
  const typing = step === 4 || step === 9;
  return (
    <div ref={ref} className="sc-dev sc-wa">
      <div className="sc-phone">
        <div className="sc-wa-top"><span className="sc-av">N</span><div><b>Niolla Store</b><small>{typing ? "typing…" : "online"}</small></div></div>
        <div className="sc-wa-log">
          {msgs.filter(m => step >= m.at && step <= 13).map(m => (
            <div key={m.at} className={`sc-b ${m.me ? "me" : "bot"}`}>{m.t}<small>10:4{m.at % 10} ✓✓</small></div>
          ))}
          {typing && <div className="sc-b bot sc-dots"><i /><i /><i /></div>}
        </div>
        <div className="sc-wa-in"><span>{typed || <em>Type a message</em>}{(step === 1 || step === 2 || step === 7) && <u className="sc-caret" />}</span><b>➤</b></div>
      </div>
    </div>
  );
}

/* ═════════════════ 4 · ERP ═════════════════ */
const MODS = [{ n: "Sales", e: "💰" }, { n: "Stock", e: "📦" }, { n: "Purchasing", e: "🧾" }, { n: "Accounts", e: "📒" }, { n: "HR", e: "👥" }, { n: "Reports", e: "📊" }];
function ErpDemo() {
  const { ref, step } = useLoop(12, 1000);
  const act = step % 6;
  const R = 92, cx = 200, cy = 130;
  const pos = MODS.map((_, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return { x: cx + Math.cos(a) * R * 1.45, y: cy + Math.sin(a) * R }; });
  const toast = ["Sale INV-1042 → stock −1", "Stock low → PO created", "PO received → stock +20", "Payment posted to ledger", "Payroll run synced", "Dashboard refreshed"][act];
  return (
    <div ref={ref} className="sc-dev sc-erp">
      <div className="sc-bar"><i /><i /><i /><span>NEXA ERP · Live</span></div>
      <div className="sc-erp-body">
        <svg viewBox="0 0 400 260" className="sc-map">
          {pos.map((p, i) => (
            <g key={i}>
              <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="rgba(150,110,255,.3)" strokeWidth="1.5" strokeDasharray="3 5" />
              {i === act && <circle r="4.5" fill="#cbb6ff"><animateMotion dur="1s" repeatCount="1" path={`M${cx} ${cy} L${p.x} ${p.y}`} /></circle>}
            </g>
          ))}
          <circle cx={cx} cy={cy} r="30" fill="rgba(150,110,255,.2)" stroke="rgb(170,130,255)" strokeWidth="1.5"><animate attributeName="r" values="28;33;28" dur="2.4s" repeatCount="indefinite" /></circle>
          <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff">ERP</text>
          {pos.map((p, i) => (
            <g key={MODS[i].n} transform={`translate(${p.x} ${p.y})`} style={{ transition: "transform .4s" }}>
              <rect x="-34" y="-17" width="68" height="34" rx="11" fill={i === act ? "rgba(150,110,255,.4)" : "rgba(255,255,255,.07)"} stroke={i === act ? "rgb(190,160,255)" : "rgba(255,255,255,.18)"} style={{ transition: "all .4s" }} />
              <text x="-20" y="5" fontSize="13">{MODS[i].e}</text>
              <text x="-4" y="4" fontSize="9.5" fontWeight="700" fill="#fff">{MODS[i].n}</text>
            </g>
          ))}
        </svg>
        <div className="sc-erp-foot">
          <div className="sc-toast" key={step}>⚡ {toast}</div>
          <div className="sc-bars">{[40, 62, 48, 80, 66, 92, 74].map((h, i) => <i key={i} style={{ height: `${h * (0.55 + 0.45 * Math.abs(Math.sin(step * 0.7 + i)))}%` }} />)}</div>
        </div>
      </div>
    </div>
  );
}

/* ═════════════════ 5 · CRM ═════════════════ */
const LEADS = [{ n: "Kasun P.", s: "WhatsApp", v: "Rs 450k", c: [0, 1, 2, 2, 2, 2] }, { n: "Nimali F.", s: "Facebook", v: "Rs 120k", c: [0, 0, 1, 2, 2, 2] }, { n: "Arun T.", s: "Instagram", v: "Rs 780k", c: [0, 0, 0, 1, 1, 2] }];
const COLS = ["New leads", "In talks", "Won 🎉"];
function CrmDemo() {
  const { ref, step } = useLoop(8, 1300);
  const k = Math.min(step, 5);
  const chan = ["WhatsApp", "Facebook", "Instagram", "Telegram"][step % 4];
  return (
    <div ref={ref} className="sc-dev sc-crm">
      <div className="sc-bar"><i /><i /><i /><span>NEXACHAT · Pipeline</span></div>
      <div className="sc-crm-inbox"><span className="sc-pulse" /> New message on <b>{chan}</b> → lead created</div>
      <div className="sc-kan">
        {COLS.map(c => <div key={c} className="sc-col"><small>{c}</small></div>)}
        {LEADS.map((l, i) => (
          <div key={l.n} className="sc-lead" style={{ left: `calc(${l.c[k] * 33.333}% + var(--m,7px))`, top: 34 + i * 64, width: "calc(33.333% - var(--m,7px) * 2)" }}>
            <b>{l.n}</b><span>{l.s}</span><em>{l.v}</em>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═════════════════ section ═════════════════ */
const DEMOS = [
  { id: "pos",  a: "40,190,170",  tag: "Point of sale",   t: "Scan, bill, done.", d: "Products are scanned, the bill builds itself, payment is stamped and the receipt prints — even when the internet is down.", pts: ["Works offline", "Multi-branch", "Instant receipts"], C: PosDemo },
  { id: "dist", a: "255,170,60",  tag: "Distribution",    t: "Every route, under control.", d: "Orders, stock on the truck, deliveries and collections for distributors and wholesalers — tracked stop by stop.", pts: ["Route tracking", "Collections", "Live stock"], C: DistDemo },
  { id: "wa",   a: "110,235,190", tag: "WhatsApp bots",   t: "Customers ask. The bot answers.", d: "A WhatsApp assistant that greets customers, checks balances, takes orders and reads payment slips — 24/7.", pts: ["Instant replies", "Order taking", "Payment slips"], C: WaDemo },
  { id: "erp",  a: "150,110,255", tag: "ERP systems",     t: "One connected system.", d: "Sales, stock, purchasing, accounts and staff talk to each other — one action updates everything it touches.", pts: ["Sales ↔ stock", "Accounts", "HR & payroll"], C: ErpDemo },
  { id: "crm",  a: "255,120,160", tag: "CRM & team inbox", t: "Never lose a lead.", d: "WhatsApp, Facebook, Instagram, Telegram and web chat land in one inbox and become leads you can move to Won.", pts: ["One shared inbox", "Pipeline", "Team notes"], C: CrmDemo },
];

export default function Showcase() {
  return (
    <section id="demos" style={{ position: "relative", zIndex: 1, background: "transparent", padding: "clamp(80px,10vw,130px) clamp(18px,5vw,80px)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto" }}>
        <Reveal direction="up">
          <div style={{ textAlign: "center", marginBottom: "clamp(40px,6vw,80px)" }}>
            <div style={{ display: "flex", justifyContent: "center" }}><SectionLabel label="See it in action" /></div>
            <h2 style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(30px,4.4vw,60px)", fontWeight: 900, color: "var(--t1)", letterSpacing: -2, lineHeight: 1.05, marginBottom: 14 }}>
              Our systems, <span style={{ color: "var(--accent)" }}>running live</span>
            </h2>
            <p style={{ fontSize: 14.5, color: "var(--t3)", lineHeight: 1.75, maxWidth: 560, margin: "0 auto" }}>
              Five products we build, playing out below — POS billing, distribution routes, a WhatsApp bot, ERP and CRM.
            </p>
          </div>
        </Reveal>

        <div style={{ display: "flex", flexDirection: "column", gap: "clamp(26px,4vw,52px)" }}>
          {DEMOS.map((d, i) => (
            <Reveal key={d.id} direction="up">
              <Tilt max={3}>
                <div className={`g3d sc-row ${i % 2 ? "rev" : ""}`} style={{ ["--a" as string]: d.a, padding: "clamp(20px,3vw,40px)" }}>
                  <div className="sc-text">
                    <span className="g-tag">{String(i + 1).padStart(2, "0")} · {d.tag}</span>
                    <h3 style={{ fontSize: "clamp(26px,3vw,42px)", letterSpacing: -1.2, transform: "none" }}>{d.t}</h3>
                    <p style={{ fontSize: 14.5, lineHeight: 1.75, transform: "none", maxWidth: 460 }}>{d.d}</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18 }}>{d.pts.map(p => <span key={p} className="g-chip">{p}</span>)}</div>
                  </div>
                  <div className="sc-stage"><d.C /></div>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>

      <style>{`
        .sc-row{ display:grid; grid-template-columns:1fr 1.15fr; gap:clamp(20px,3vw,48px); align-items:center; height:auto; }
        .sc-row.rev{ grid-template-columns:1.15fr 1fr; } .sc-row.rev .sc-text{ order:2 }
        .sc-text{ min-width:0 } .sc-stage{ min-width:0; perspective:1200px; }
        .sc-dev{ position:relative; height:340px; border-radius:20px; overflow:hidden; background:linear-gradient(160deg,rgba(10,13,24,.92),rgba(5,7,14,.92)); border:1px solid rgba(var(--a),.35);
          box-shadow:0 30px 80px rgba(0,0,0,.55), 0 0 60px rgba(var(--a),.14), inset 0 1px 0 rgba(255,255,255,.08); transform:rotateY(-6deg) rotateX(3deg); transition:transform .6s var(--ease); transform-style:preserve-3d; }
        .sc-row.rev .sc-dev{ transform:rotateY(6deg) rotateX(3deg); } .sc-row:hover .sc-dev{ transform:none; }
        .sc-bar{ display:flex; align-items:center; gap:6px; padding:11px 14px; background:rgba(255,255,255,.05); border-bottom:1px solid rgba(255,255,255,.08); }
        .sc-bar i{ width:9px; height:9px; border-radius:50%; background:#ff5f57 } .sc-bar i:nth-child(2){ background:#febc2e } .sc-bar i:nth-child(3){ background:#28c840 }
        .sc-bar span{ margin-left:10px; font-size:11px; font-weight:700; letter-spacing:.06em; color:rgba(255,255,255,.55) }
        /* POS */
        .sc-pos-body{ display:grid; grid-template-columns:1fr 1fr; gap:14px; padding:14px; height:calc(100% - 38px); }
        .sc-tiles{ display:grid; grid-template-columns:1fr 1fr; gap:10px; align-content:start; }
        .sc-tile{ position:relative; overflow:hidden; display:flex; flex-direction:column; gap:3px; padding:12px 10px; border-radius:14px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); transition:all .4s; }
        .sc-tile b{ font-size:26px } .sc-tile span{ font-size:11px; font-weight:700; color:#fff } .sc-tile em{ font-size:10.5px; font-style:normal; color:rgba(255,255,255,.5) }
        .sc-tile.scan{ border-color:rgb(40,190,170); background:rgba(40,190,170,.18); transform:scale(1.06); box-shadow:0 0 30px rgba(40,190,170,.4); }
        .sc-tile.done{ opacity:.55 }
        .sc-beam{ position:absolute; left:0; right:0; height:2px; background:#5cf2d6; box-shadow:0 0 14px #5cf2d6; animation:scBeam .8s ease-in-out; }
        @keyframes scBeam{ 0%{ top:0 } 100%{ top:100% } }
        .sc-bill-wrap{ position:relative; display:flex; flex-direction:column; align-items:center; }
        .sc-printer{ position:relative; z-index:2; width:100%; display:flex; align-items:center; gap:8px; padding:8px 12px; border-radius:12px 12px 6px 6px; background:linear-gradient(180deg,#2b3142,#1a1e2b); border:1px solid rgba(255,255,255,.14); box-shadow:0 8px 22px rgba(0,0,0,.45) }
        .sc-printer i{ width:8px; height:8px; border-radius:50%; background:#3a4258; transition:all .3s } .sc-printer i.on{ background:#5cf2d6; box-shadow:0 0 12px #5cf2d6; animation:scBlink .5s infinite }
        .sc-printer span{ font-size:9.5px; font-weight:800; letter-spacing:.14em; color:rgba(255,255,255,.65) }
        .sc-slot{ position:absolute; left:10px; right:10px; bottom:-3px; height:5px; border-radius:3px; background:#05070d; box-shadow:0 1px 0 rgba(255,255,255,.1) }
        .sc-paper{ position:relative; width:calc(100% - 26px); margin-top:-2px; overflow:hidden; transition:height .85s cubic-bezier(.5,.05,.25,1), transform .9s cubic-bezier(.6,.05,.3,1), opacity .6s; filter:drop-shadow(0 14px 18px rgba(0,0,0,.5)) }
        .sc-bill{ background:#f6f7fb; color:#111522; border-radius:0 0 10px 10px; padding:10px 12px 12px; font-size:11px; min-height:100%; position:relative; clip-path:polygon(0 0,100% 0,100% calc(100% - 6px),96% 100%,92% calc(100% - 6px),88% 100%,84% calc(100% - 6px),80% 100%,76% calc(100% - 6px),72% 100%,68% calc(100% - 6px),64% 100%,60% calc(100% - 6px),56% 100%,52% calc(100% - 6px),48% 100%,44% calc(100% - 6px),40% 100%,36% calc(100% - 6px),32% 100%,28% calc(100% - 6px),24% 100%,20% calc(100% - 6px),16% 100%,12% calc(100% - 6px),8% 100%,4% calc(100% - 6px),0 100%) }
        .sc-bill-h{ font-weight:900; font-size:12px; display:flex; justify-content:space-between; border-bottom:1px dashed #b9bdd0; padding-bottom:7px; margin-bottom:6px } .sc-bill-h small{ font-weight:600; color:#6b7088 }
        .sc-line{ display:flex; align-items:center; gap:6px; padding:3px 0; animation:scIn .5s var(--ease) both; } .sc-line span{ flex:1 } .sc-line b{ font-weight:800 } .sc-drop{ font-style:normal; font-size:13px; animation:scDrop .7s cubic-bezier(.3,1.4,.5,1) both }
        @keyframes scDrop{ 0%{ transform:translateY(-70px) scale(.3) rotate(-30deg); opacity:0 } 70%{ opacity:1 } 100%{ transform:none } }
        @keyframes scIn{ from{ opacity:0; transform:translateX(24px) } to{ opacity:1; transform:none } }
        .sc-empty{ color:#8a8fa6; padding:14px 0; text-align:center }
        .sc-total{ display:flex; justify-content:space-between; font-size:13px; font-weight:900; border-top:2px solid #111522; padding-top:7px; margin-top:8px; animation:scIn .45s var(--ease) both }
        .sc-stamp{ position:absolute; right:12px; bottom:36px; color:#12a37f; border:3px solid #12a37f; border-radius:8px; padding:4px 12px; font-weight:900; font-size:18px; transform:rotate(-12deg); animation:scStamp .45s var(--ease) both; }
        @keyframes scStamp{ from{ transform:rotate(-12deg) scale(2.2); opacity:0 } to{ transform:rotate(-12deg) scale(1); opacity:1 } }
        /* distribution / erp shared svg */
        .sc-dist-body,.sc-erp-body{ height:calc(100% - 38px); display:flex; flex-direction:column; }
        .sc-map{ flex:1; width:100%; min-height:0 }
        .sc-dist-side{ display:grid; grid-template-columns:repeat(3,1fr); gap:10px; padding:0 14px 14px; }
        .sc-kpi{ background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.1); border-radius:12px; padding:9px 11px; display:flex; flex-direction:column; gap:5px; }
        .sc-kpi span{ font-size:9.5px; letter-spacing:.1em; text-transform:uppercase; color:rgba(255,255,255,.5); font-weight:700 } .sc-kpi b{ font-size:14px; color:#fff; font-variant-numeric:tabular-nums }
        .sc-prog{ height:8px; border-radius:99px; background:rgba(255,255,255,.1); overflow:hidden; margin-top:4px } .sc-prog i{ display:block; height:100%; border-radius:99px; transition:width 1.2s ease }
        /* WhatsApp */
        .sc-wa{ display:grid; place-items:center; background:radial-gradient(circle at 50% 30%, rgba(110,235,190,.12), transparent 60%), linear-gradient(160deg,rgba(10,13,24,.92),rgba(5,7,14,.92)); }
        .sc-phone{ width:min(270px,80%); height:310px; border-radius:30px; background:#0b141a; border:6px solid #1c2530; overflow:hidden; display:flex; flex-direction:column; box-shadow:0 24px 60px rgba(0,0,0,.6); }
        .sc-wa-top{ display:flex; align-items:center; gap:10px; padding:10px 12px; background:#1f2c34; color:#fff } .sc-wa-top b{ display:block; font-size:12px } .sc-wa-top small{ font-size:10px; color:#6fe3b4 }
        .sc-av{ width:30px; height:30px; border-radius:50%; display:grid; place-items:center; background:linear-gradient(135deg,#6fe3b4,#2aa37a); color:#04201a; font-weight:900 }
        .sc-wa-log{ flex:1; padding:10px; display:flex; flex-direction:column; gap:7px; overflow:hidden; justify-content:flex-end; background:#0b141a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='2' cy='2' r='1' fill='%23ffffff10'/%3E%3C/svg%3E"); }
        .sc-b{ max-width:84%; padding:7px 10px 4px; border-radius:10px; font-size:11.5px; line-height:1.4; color:#e9edef; animation:scPop .35s var(--ease) both; }
        .sc-b small{ display:block; text-align:right; font-size:8.5px; color:rgba(255,255,255,.45); margin-top:2px }
        .sc-b.me{ align-self:flex-end; background:#005c4b; border-top-right-radius:2px } .sc-b.bot{ align-self:flex-start; background:#202c33; border-top-left-radius:2px }
        @keyframes scPop{ from{ opacity:0; transform:translateY(10px) scale(.94) } to{ opacity:1; transform:none } }
        .sc-dots{ display:flex; gap:4px; padding:11px 12px } .sc-dots i{ width:6px; height:6px; border-radius:50%; background:#8696a0; animation:scBounce 1s infinite } .sc-dots i:nth-child(2){ animation-delay:.15s } .sc-dots i:nth-child(3){ animation-delay:.3s }
        @keyframes scBounce{ 50%{ transform:translateY(-4px); opacity:.5 } }
        .sc-wa-in{ display:flex; align-items:center; gap:8px; padding:8px 10px; background:#1f2c34 } .sc-wa-in span{ flex:1; background:#2a3942; border-radius:99px; padding:8px 12px; font-size:11.5px; color:#fff; min-height:30px } .sc-wa-in em{ color:#8696a0; font-style:normal }
        .sc-wa-in b{ width:30px; height:30px; border-radius:50%; background:#00a884; display:grid; place-items:center; color:#fff; font-size:12px }
        .sc-caret{ display:inline-block; width:1.5px; height:12px; background:#fff; margin-left:2px; vertical-align:middle; animation:scBlink .7s infinite } @keyframes scBlink{ 50%{ opacity:0 } }
        /* ERP */
        .sc-erp-foot{ display:grid; grid-template-columns:1.4fr 1fr; gap:12px; padding:0 14px 14px; align-items:end; }
        .sc-toast{ background:rgba(150,110,255,.16); border:1px solid rgba(170,130,255,.4); border-radius:12px; padding:10px 12px; font-size:11.5px; font-weight:700; color:#e4d8ff; animation:scIn .5s var(--ease) both; }
        .sc-bars{ display:flex; align-items:flex-end; gap:5px; height:46px } .sc-bars i{ flex:1; border-radius:4px 4px 0 0; background:linear-gradient(180deg,#b69bff,#6a4de0); transition:height .9s ease }
        /* CRM */
        .sc-crm-inbox{ margin:12px 14px 0; padding:8px 12px; border-radius:99px; background:rgba(255,120,160,.12); border:1px solid rgba(255,120,160,.35); font-size:11px; color:#ffd3e0; display:flex; align-items:center; gap:8px }
        .sc-pulse{ width:8px; height:8px; border-radius:50%; background:#ff78a0; animation:scPulse 1.2s infinite } @keyframes scPulse{ 0%{ box-shadow:0 0 0 0 rgba(255,120,160,.7) } 100%{ box-shadow:0 0 0 10px rgba(255,120,160,0) } }
        .sc-kan{ position:relative; margin:12px 14px 14px; height:calc(100% - 38px - 46px - 26px); display:grid; grid-template-columns:repeat(3,1fr); gap:0; }
        .sc-col{ margin:0 7px; border-radius:14px; background:rgba(255,255,255,.04); border:1px dashed rgba(255,255,255,.14); padding:8px 10px } .sc-col small{ font-size:9.5px; letter-spacing:.12em; text-transform:uppercase; font-weight:800; color:rgba(255,255,255,.55) }
        .sc-lead{ position:absolute; padding:9px 11px; border-radius:12px; background:linear-gradient(135deg,rgba(255,120,160,.3),rgba(255,255,255,.08)); border:1px solid rgba(255,120,160,.5); display:flex; flex-direction:column; gap:1px; transition:left 1s cubic-bezier(.6,.05,.3,1); box-shadow:0 10px 26px rgba(0,0,0,.4); }
        .sc-lead b{ font-size:11.5px; color:#fff } .sc-lead span{ font-size:9.5px; color:rgba(255,255,255,.6) } .sc-lead em{ font-size:10.5px; font-style:normal; font-weight:800; color:#ffb3cb }
        @media (max-width:900px){ .sc-row,.sc-row.rev{ grid-template-columns:1fr } .sc-row.rev .sc-text{ order:0 } .sc-dev,.sc-row.rev .sc-dev{ transform:none } }
        @media (max-width:520px){ .sc-row{ padding:16px !important; gap:18px } .sc-row .sc-text h3{ font-size:26px !important } .sc-row .sc-text p{ font-size:13.5px !important }
          .sc-bill-h small{ display:none } .sc-stamp{ font-size:14px; bottom:34px } .sc-pos.sc-dev{ height:410px }
          .sc-phone{ height:300px } .sc-dev{ height:340px }
          .sc-dev{ height:330px } .sc-erp.sc-dev{ height:400px } .sc-erp .sc-map{ flex:none; height:215px } .sc-erp-foot{ padding:0 12px 12px } .sc-toast{ font-size:11px; padding:8px 10px }
          .sc-dist.sc-dev{ height:360px } .sc-dist .sc-map{ flex:none; height:210px }
          .sc-crm.sc-dev{ height:350px } .sc-crm-inbox{ font-size:10.5px; margin:10px 12px 0; padding:7px 11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; display:block } .sc-pulse{ display:inline-block; margin-right:7px } .sc-kan{ height:230px !important; margin:10px 10px 12px; --m:4px } .sc-col{ margin:0 4px; padding:7px 7px } .sc-col small{ font-size:8.5px } .sc-lead b{ font-size:10.5px } .sc-lead em{ font-size:9.5px } .sc-pos-body{ grid-template-columns:1fr; grid-template-rows:auto 1fr } .sc-tiles{ grid-template-columns:repeat(4,1fr) } .sc-tile{ padding:8px 4px; align-items:center; text-align:center } .sc-tile em{ display:none } .sc-tile b{ font-size:20px } .sc-tile span{ font-size:9px }
          .sc-dist-side{ grid-template-columns:1fr 1fr } .sc-dist-side .sc-kpi:last-child{ grid-column:1 / -1 } .sc-erp-foot{ grid-template-columns:1fr } .sc-bars{ height:30px } .sc-lead{ padding:6px 7px } .sc-lead span{ display:none } }
      `}</style>
    </section>
  );
}
