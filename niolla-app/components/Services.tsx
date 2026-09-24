"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Reveal from "./Reveal";

/* ── Service data ────────────────────────────────────────────────────────── */
const services = [
  {
    num: "01",
    title: "NDE — Niolla Distributed Engine",
    filename: "nde-engine.ts",
    lang: "TypeScript",
    color: ["#1a1a2e", "#16213e"],
    previewLabel: "NDE Platform",
    video: "/NDE.mp4",
    demoUrl: "https://nde.niolla.tech/login",
    videoTheme: {
      primary:     "#c8921a",
      dim:         "rgba(200,146,26,0.45)",
      glow:        "rgba(200,146,26,0.18)",
      hover:       "rgba(200,146,26,0.12)",
      textOnBtn:   "#0c0700",
      gradient:    "linear-gradient(135deg,#c8921a 0%,#e8ab22 50%,#c8921a 100%)",
      btnGlow:     "rgba(200,146,26,0.25)",
      btnGlowHov:  "rgba(200,146,26,0.55)",
      borderClr:   "rgba(200,146,26,0.15)",
      headerBg:    "rgba(200,146,26,0.03)",
      eyebrow:     "rgba(200,146,26,0.45)",
    },
    code: [
      "import { NDECore } from '@niolla/nde'",
      "import { HRModule, FinanceModule,",
      "         InventoryModule } from './modules'",
      "",
      "export class NiollaDistributedEngine {",
      "  private nodes: NDECore[] = []",
      "",
      "  async bootstrap(cfg: NDEConfig) {",
      "    this.nodes = await NDECore.cluster([",
      "      HRModule.init(cfg.hr),",
      "      FinanceModule.init(cfg.fin),",
      "      InventoryModule.init(cfg.inv),",
      "    ])",
      "    return this",
      "  }",
      "}",
    ],
    stack: ["Node.js", "TypeScript", "PostgreSQL", "Redis"],
    points: ["Distributed architecture", "Real-time analytics", "Cloud-ready deployment", "Unified HR & Finance"],
    hoverText: {
      headline: "Introducing the Niolla Distributed Engine",
      body: "Built for speed, scalability, and reliability, the Niolla Distributed Engine is designed to power modern digital ecosystems with seamless performance across distributed environments. From enterprise applications and cloud-native infrastructures to large-scale data processing and real-time operations, it provides the foundation organizations need to handle growing workloads while maintaining exceptional efficiency and stability.",
      features: [
        "High-Performance Distributed Architecture",
        "Scalable Infrastructure for Growing Businesses",
        "Real-Time Processing Capabilities",
        "Enhanced Reliability & Fault Tolerance",
        "Secure and Optimized Operations",
        "Designed for Modern Enterprise Solutions",
      ],
    },
  },
  {
    num: "02",
    title: "NDM — Niolla Device Management",
    filename: "ndm-engine.ts",
    lang: "TypeScript",
    color: ["#1a0a2e", "#200a3e"],
    previewLabel: "NDM Platform",
    video: "/NDM.mp4",
    demoUrl: "https://ndm.niolla.tech/login",
    videoTheme: {
      primary:     "#9b35d6",
      dim:         "rgba(155,53,214,0.45)",
      glow:        "rgba(155,53,214,0.18)",
      hover:       "rgba(155,53,214,0.12)",
      textOnBtn:   "#ffffff",
      gradient:    "linear-gradient(135deg,#7a1fb8 0%,#b040f0 50%,#7a1fb8 100%)",
      btnGlow:     "rgba(155,53,214,0.25)",
      btnGlowHov:  "rgba(155,53,214,0.55)",
      borderClr:   "rgba(155,53,214,0.15)",
      headerBg:    "rgba(155,53,214,0.04)",
      eyebrow:     "rgba(155,53,214,0.5)",
    },
    code: [
      "import { DeviceRegistry } from '@niolla/ndm'",
      "import { HeartbeatMonitor,",
      "         OTAManager } from './core'",
      "",
      "export class NiollaDeviceEngine {",
      "  private reg = new DeviceRegistry()",
      "",
      "  async enroll(device: DevicePayload) {",
      "    const d = await this.reg.add(device)",
      "    HeartbeatMonitor.watch(d.id)",
      "    return d",
      "  }",
      "",
      "  async pushOTA(fwId: string) {",
      "    const targets = this.reg.active()",
      "    return OTAManager.deploy(fwId, targets)",
      "  }",
      "}",
    ],
    stack: ["Node.js", "TypeScript", "MQTT", "MongoDB"],
    points: ["Remote device control", "OTA firmware updates", "Real-time heartbeat", "Fleet management"],
    hoverText: {
      headline: "Transform the Way You Manage Mobile Devices",
      body: "Managing multiple devices across an organization can be challenging, but with our MDM solution, businesses gain complete visibility, security, and control from a single centralized platform. Remotely enroll devices, monitor activity, enforce security policies, manage applications, and protect sensitive data in real time.",
      features: [
        "Centralized Device Management",
        "Remote Monitoring & Troubleshooting",
        "Application Deployment & Management",
        "Security Policy Enforcement",
        "Real-Time Device Tracking",
        "Data Protection & Compliance",
        "Automated Alerts & Reporting",
        "User-Friendly Administrative Dashboard",
      ],
    },
  },
  {
    num: "03",
    title: "NEXAPOS — Niolla Point of Sale",
    filename: "nexapos-terminal.tsx",
    lang: "TSX",
    color: ["#0d1f12", "#0a2a14"],
    previewLabel: "NEXAPOS Platform",
    video: "/POS.mp4",
    demoUrl: "https://pos.niolla.tech/login",
    videoTheme: {
      primary:    "#0db8ac",
      dim:        "rgba(13,184,172,0.45)",
      glow:       "rgba(13,184,172,0.18)",
      hover:      "rgba(13,184,172,0.12)",
      textOnBtn:  "#021210",
      gradient:   "linear-gradient(135deg,#098c82 0%,#14d4c6 50%,#098c82 100%)",
      btnGlow:    "rgba(13,184,172,0.25)",
      btnGlowHov: "rgba(13,184,172,0.55)",
      borderClr:  "rgba(13,184,172,0.15)",
      headerBg:   "rgba(13,184,172,0.03)",
      eyebrow:    "rgba(13,184,172,0.5)",
    },
    code: [
      "import { useState } from 'react'",
      "import { Scanner } from '@niolla/pos'",
      "",
      "const NEXAPOSTerminal = () => {",
      "  const [cart, setCart] = useState<Item[]>([])",
      "  const [total, setTotal] = useState(0)",
      "",
      "  const addItem = (item: Item) => {",
      "    setCart(prev => [...prev, item])",
      "    setTotal(t => t + item.price)",
      "  }",
      "",
      "  return <Scanner onScan={addItem} />",
      "}",
    ],
    stack: ["React Native", "Node.js", "SQLite", "AWS"],
    points: ["Offline-first mode", "Multi-store support", "Inventory sync", "Cloud backup"],
    hoverText: {
      headline: "Introducing NEXAPOS — The Next Generation Point of Sale Platform",
      body: "NEXAPOS is more than a billing system — it's a complete business management ecosystem designed to help retailers, supermarkets, wholesalers, and growing enterprises streamline operations, manage inventory, monitor sales, and make smarter business decisions. Built with an Offline-First architecture, NEXAPOS ensures your business never stops — every transaction is processed instantly, even without internet, while intelligent sync securely connects your data to the cloud.",
      features: [
        "High-Speed POS Billing Engine",
        "Real-Time Inventory Management",
        "Multi-Branch Business Support",
        "Cloud Backup & Data Recovery",
        "Advanced Reporting & Analytics",
        "Customer & Supplier Management",
        "Secure Role-Based Access Control",
        "Hardware Integration (Printers, Barcode Scanners & More)",
        "Enterprise-Grade Security & Audit Logging",
        "Scalable Architecture for Future ERP Expansion",
      ],
    },
  },
  {
    num: "04",
    title: "CRM — Customer Relationship Management",
    filename: "crm-engine.ts",
    lang: "TypeScript",
    color: ["#200a1e", "#2e0a28"],
    previewLabel: "CRM Platform",
    video: "/CRM.mp4",
    demoUrl: "https://crm.niolla.tech/login",
    videoTheme: {
      primary:    "#c028a4",
      dim:        "rgba(192,40,164,0.45)",
      glow:       "rgba(192,40,164,0.18)",
      hover:      "rgba(192,40,164,0.12)",
      textOnBtn:  "#ffffff",
      gradient:   "linear-gradient(135deg,#961880 0%,#d840c0 50%,#961880 100%)",
      btnGlow:    "rgba(192,40,164,0.25)",
      btnGlowHov: "rgba(192,40,164,0.55)",
      borderClr:  "rgba(192,40,164,0.15)",
      headerBg:   "rgba(192,40,164,0.04)",
      eyebrow:    "rgba(192,40,164,0.5)",
    },
    code: [
      "import { Pipeline, Lead } from '@niolla/crm'",
      "import { InsightEngine } from '@niolla/ai'",
      "",
      "const engine = new InsightEngine()",
      "",
      "export async function scoreLead(",
      "  lead: Lead",
      "): Promise<number> {",
      "  const signals = await engine.extract(lead)",
      "  if (signals.conversionProb > 0.75)",
      "    Pipeline.escalate(lead)",
      "  return signals.conversionProb",
      "}",
    ],
    stack: ["Python", "FastAPI", "TensorFlow", "MongoDB"],
    points: ["AI-powered insights", "Lead automation", "Custom dashboards", "Real-time alerts"],
  },
  {
    num: "05",
    title: "Mobile Applications",
    filename: "app.tsx",
    lang: "Flutter / RN",
    color: ["#1a0d2e", "#2a1040"],
    previewLabel: "Mobile App",
    code: [
      "// Cross-platform mobile solution",
      "import React, { useEffect } from 'react'",
      "import { Notifications } from '@niolla/push'",
      "",
      "export default function App() {",
      "  useEffect(() => {",
      "    Notifications.register({",
      "      onToken: token => sync(token),",
      "      onMessage: handlePush,",
      "    })",
      "  }, [])",
      "",
      "  return <RootNavigator />",
      "}",
    ],
    stack: ["React Native", "Flutter", "Firebase", "GraphQL"],
    points: ["iOS & Android", "Push notifications", "Offline support", "Beautiful UX"],
  },
  {
    num: "06",
    title: "Cloud Architecture",
    filename: "deployment.yaml",
    lang: "YAML / K8s",
    color: ["#1a1200", "#2a1e00"],
    previewLabel: "Cloud Dashboard",
    code: [
      "apiVersion: apps/v1",
      "kind: Deployment",
      "metadata:",
      "  name: niolla-api",
      "  namespace: production",
      "spec:",
      "  replicas: 3",
      "  strategy:",
      "    type: RollingUpdate",
      "  template:",
      "    spec:",
      "      containers:",
      "      - name: api",
      "        image: niolla/api:latest",
    ],
    stack: ["AWS", "Kubernetes", "Docker", "Terraform"],
    points: ["Auto-scaling", "CI/CD pipelines", "99.9% uptime SLA", "Multi-region"],
  },
  {
    num: "07",
    title: "CRM & Analytics",
    filename: "crm-insights.py",
    lang: "Python",
    color: ["#001a1a", "#002a2a"],
    previewLabel: "CRM Dashboard",
    code: [
      "from niolla.crm import Pipeline, Lead",
      "from niolla.ai  import InsightEngine",
      "",
      "engine = InsightEngine(model='gpt-4o')",
      "",
      "async def score_lead(lead: Lead) -> float:",
      "    signals = await engine.extract(lead)",
      "    score   = signals.conversion_prob",
      "    if score > 0.75:",
      "        Pipeline.escalate(lead)",
      "    return score",
      "",
      "# Runs every 15 min via cron",
    ],
    stack: ["Python", "FastAPI", "TensorFlow", "MongoDB"],
    points: ["AI-powered insights", "Lead automation", "Custom dashboards", "Real-time alerts"],
  },
  {
    num: "08",
    title: "FinTech Solutions",
    filename: "payment-gateway.ts",
    lang: "TypeScript",
    color: ["#1a0a0a", "#2a1010"],
    previewLabel: "FinTech Platform",
    code: [
      "import { Vault, encrypt } from '@niolla/security'",
      "import { Compliance } from '@niolla/fintech'",
      "",
      "export async function processPayment(",
      "  payload: PaymentPayload",
      "): Promise<TxResult> {",
      "  const encrypted = await Vault.seal(payload)",
      "  await Compliance.audit(encrypted)",
      "",
      "  return Gateway.submit({",
      "    data: encrypted,",
      "    idempotencyKey: uuid(),",
      "  })",
      "}",
    ],
    stack: ["Node.js", "Vault", "PostgreSQL", "Stripe"],
    points: ["N-tier architecture", "AES-256 encryption", "PCI-DSS compliant", "Fraud detection"],
  },
];

const SERVICE_CARD_HEIGHT = 700;

/* ── Syntax colouring — lightweight, no deps ─────────────────────────────── */
function highlightLine(line: string): React.ReactNode {
  if (line.startsWith("//") || line.startsWith("#")) {
    return <span style={{ color: "#555" }}>{line}</span>;
  }
  // keywords
  const kw = /\b(import|export|from|const|let|var|async|await|return|function|class|new|if|else|for|of|type|interface|extends|implements|default|true|false|null|undefined)\b/g;
  // strings
  const str = /('[^']*'|"[^"]*"|`[^`]*`)/g;

  const parts: React.ReactNode[] = [];
  let last = 0;
  const allMatches: { idx: number; len: number; kind: "kw" | "str" }[] = [];

  let m: RegExpExecArray | null;
  const kwCopy = new RegExp(kw.source, "g");
  while ((m = kwCopy.exec(line)) !== null)
    allMatches.push({ idx: m.index, len: m[0].length, kind: "kw" });
  const strCopy = new RegExp(str.source, "g");
  while ((m = strCopy.exec(line)) !== null)
    allMatches.push({ idx: m.index, len: m[0].length, kind: "str" });

  allMatches.sort((a, b) => a.idx - b.idx);

  for (const { idx, len, kind } of allMatches) {
    if (idx < last) continue;
    if (idx > last) parts.push(<span key={last} style={{ color: "#bbb" }}>{line.slice(last, idx)}</span>);
    const token = line.slice(idx, idx + len);
    parts.push(
      <span key={idx} style={{ color: kind === "kw" ? "#ddd" : "#888" }}>{token}</span>
    );
    last = idx + len;
  }
  if (last < line.length) parts.push(<span key={last} style={{ color: "#bbb" }}>{line.slice(last)}</span>);
  return <>{parts}</>;
}

/* ── Animated typing hook ────────────────────────────────────────────────── */
function useTypingEffect(lines: string[], active: boolean) {
  const [displayed, setDisplayed] = useState<string[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(active);
  useEffect(() => { activeRef.current = active; }, [active]);

  useEffect(() => {
    if (!active) return;
    let lineIdx = 0, charIdx = 0;
    let acc: string[] = [];

    const tick = () => {
      if (!activeRef.current) return;
      if (lineIdx >= lines.length) {
        timerRef.current = setTimeout(() => {
          lineIdx = 0; charIdx = 0; acc = [];
          setDisplayed([]);
          tick();
        }, 2500);
        return;
      }
      const line = lines[lineIdx];
      charIdx++;
      acc = [...acc.slice(0, lineIdx), line.slice(0, charIdx)];
      setDisplayed([...acc]);

      if (charIdx >= line.length) {
        lineIdx++;
        charIdx = 0;
        if (lineIdx < lines.length) acc = [...acc, ""];
        timerRef.current = setTimeout(tick, line === "" ? 60 : 120);
      } else {
        timerRef.current = setTimeout(tick, 18 + Math.random() * 28);
      }
    };

    timerRef.current = setTimeout(tick, 400);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [active, lines]);

  return displayed;
}

/* ── IDE Card ────────────────────────────────────────────────────────────── */
type Phase = "idle" | "loaded";

function IDECard({ s, i }: { s: typeof services[0]; i: number }) {
  const [phase, setPhase]         = useState<Phase>("idle");
  const [loadPct, setLoadPct]     = useState(0);
  const [showInfo, setShowInfo]   = useState(false);
  const rafRef     = useRef<number | null>(null);
  const startRef   = useRef<number | null>(null);
  const startedRef = useRef(false);              // guards against starting the load twice
  const cardRef    = useRef<HTMLDivElement>(null);
  const LOAD_DURATION = 2000; // ms to fill bar

  /* typing only runs in idle phase */
  const displayed = useTypingEffect(s.code, phase === "idle");

  /* Fills the loading bar over LOAD_DURATION, then flips to the video card.
     Runs on its own — no cursor required. Idempotent via startedRef. */
  const startLoad = useCallback(() => {
    if (phase === "loaded" || startedRef.current) return;
    startedRef.current = true;
    startRef.current = performance.now();

    const tick = (now: number) => {
      const pct = Math.min(((now - startRef.current!) / LOAD_DURATION) * 100, 100);
      setLoadPct(pct);
      if (pct >= 100) { setPhase("loaded"); return; }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [phase]);

  /* Auto-start the 2s load as soon as the terminal scrolls into view — no hover needed. */
  useEffect(() => {
    const el = cardRef.current;
    if (!el || phase === "loaded") return;
    const io = new IntersectionObserver(
      entries => {
        if (entries.some(e => e.isIntersecting)) {
          startLoad();
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [phase, startLoad]);

  /* Cancel any in-flight animation frame on unmount */
  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  /* ── Idle — IDE view ─────────────────────────────────────────────────── */
  if (phase === "idle") {
    return (
      <Reveal delay={i * 0.07} direction="up">
        <div
          ref={cardRef}
          onMouseMove={e => {
            const el = e.currentTarget;
            el.style.borderColor = "rgba(255,255,255,0.18)";
            el.style.boxShadow   = "0 28px 70px rgba(0,0,0,0.7), 0 0 24px rgba(255,255,255,0.05)";
          }}
          onMouseLeave={e => {
            const el = e.currentTarget;
            el.style.borderColor = "rgba(255,255,255,0.08)";
            el.style.boxShadow   = "0 24px 60px rgba(0,0,0,0.6)";
          }}
          style={{
            borderRadius: 10, overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(10,10,10,0.92)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
            display: "flex", flexDirection: "column",
            height: SERVICE_CARD_HEIGHT,
            transition: "border-color .3s, box-shadow .3s",
          }}
        >
          {/* ── Title bar ── */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "10px 14px",
            background: "rgba(255,255,255,0.03)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            flexShrink: 0,
          }}>
            {/* Traffic lights */}
            {["#ff5f57","#febc2e","#28c840"].map(c => (
              <span key={c} style={{ width:10, height:10, borderRadius:"50%", background:c, flexShrink:0 }}/>
            ))}
            {/* Tab */}
            <div style={{
              marginLeft: 8, padding: "3px 12px", borderRadius: 4,
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.08)",
              fontSize: 10, color: "#aaa", fontFamily: "monospace",
              whiteSpace: "nowrap",
            }}>
              {s.filename}
            </div>
            {/* Service label */}
            <span style={{ marginLeft: "auto", fontSize: 9, color: "#555", letterSpacing: ".1em", textTransform: "uppercase" }}>
              {s.num}
            </span>
          </div>

          {/* ── Code area ── */}
          <div style={{
            flex: 1, overflow: "hidden", display: "flex",
            fontFamily: "'Fira Code', 'Cascadia Code', 'Consolas', monospace",
            fontSize: 11, lineHeight: "19px",
          }}>
            {/* Line numbers */}
            <div style={{
              width: 36, flexShrink: 0,
              padding: "12px 0", textAlign: "right",
              color: "#333", userSelect: "none",
              borderRight: "1px solid rgba(255,255,255,0.04)",
            }}>
              {s.code.map((_, idx) => (
                <div key={idx} style={{ paddingRight: 10 }}>{idx + 1}</div>
              ))}
            </div>
            {/* Code */}
            <div style={{ flex: 1, padding: "12px 14px", overflowY: "hidden" }}>
              {s.code.map((line, idx) => {
                const typed = displayed[idx] ?? (idx < displayed.length ? line : "");
                const isCurrentLine = idx === displayed.length - 1 && phase === "idle";
                return (
                  <div key={idx} style={{ height: 19, whiteSpace: "pre" }}>
                    {highlightLine(typed)}
                    {isCurrentLine && (
                      <span style={{
                        display: "inline-block", width: 1, height: "0.85em",
                        background: "#888", marginLeft: 1, verticalAlign: "middle",
                        animation: "blink 1s step-end infinite",
                      }}/>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Status bar + loading bar ── */}
          <div style={{
            flexShrink: 0,
            borderTop: "1px solid rgba(255,255,255,0.06)",
            background: "rgba(255,255,255,0.03)",
            padding: "10px 14px 12px",
          }}>
            {/* Status row */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              marginBottom: 8,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 10, color: "#666", fontFamily: "monospace" }}>{s.lang}</span>
                <span style={{ fontSize: 10, color: loadPct > 0 ? "#ccc" : "#555",
                  transition: "color .3s", fontWeight: loadPct > 0 ? 600 : 400 }}>
                  {loadPct >= 100 ? "✓  Build complete" : loadPct > 0 ? "Compiling…" : "Ready"}
                </span>
              </div>
              <span style={{
                fontSize: 11, fontWeight: 700, fontFamily: "monospace",
                color: loadPct > 0 ? "#fff" : "#444",
                transition: "color .3s",
              }}>
                {Math.round(loadPct)}%
              </span>
            </div>

            {/* Loading bar track */}
            <div style={{
              height: 6, borderRadius: 3,
              background: "rgba(255,255,255,0.08)",
              position: "relative", overflow: "hidden",
            }}>
              {/* filled portion */}
              <div style={{
                position: "absolute", left: 0, top: 0, bottom: 0,
                width: `${loadPct}%`,
                background: "linear-gradient(90deg, #fff 0%, rgba(255,255,255,0.75) 100%)",
                borderRadius: 3,
                transition: "width .04s linear",
                boxShadow: loadPct > 0 ? "0 0 10px rgba(255,255,255,0.55), 0 0 3px #fff" : "none",
              }}/>
              {/* animated shimmer on the filled portion */}
              {loadPct > 0 && loadPct < 100 && (
                <div style={{
                  position: "absolute", top: 0, bottom: 0,
                  width: 60, left: `calc(${loadPct}% - 30px)`,
                  background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)",
                  animation: "shimmer 1s ease-in-out infinite",
                }}/>
              )}
            </div>

            {/* Segment ticks — visual guide */}
            <div style={{
              display: "flex", justifyContent: "space-between",
              marginTop: 5, padding: "0 1px",
            }}>
              {[0, 25, 50, 75, 100].map(tick => (
                <span key={tick} style={{
                  fontSize: 8, fontFamily: "monospace",
                  color: loadPct >= tick ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.12)",
                  transition: "color .2s",
                }}>
                  {tick === 0 ? "" : `${tick}`}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    );
  }

  /* ── Loaded — themed video card or gradient wireframe card ── */
  const isVideoCard = "video" in s && !!s.video;

  if (isVideoCard) {
    /* Pull theme from service data — every video card carries its own palette */
    const VT = (s as any).videoTheme as {
      primary: string; dim: string; glow: string; hover: string;
      textOnBtn: string; gradient: string; btnGlow: string;
      btnGlowHov: string; borderClr: string; headerBg: string; eyebrow: string;
    };
    const demoUrl = (s as any).demoUrl as string;

    return (
      <Reveal delay={0} direction="scale">
        <div style={{
          borderRadius: 10, overflow: "hidden", height: SERVICE_CARD_HEIGHT,
          border: `1px solid ${VT.dim}`,
          position: "relative",
          boxShadow: `0 28px 70px rgba(0,0,0,0.75), 0 0 0 1px ${VT.glow}, 0 0 40px ${VT.glow}`,
          background: "#08080c",
          display: "flex", flexDirection: "column",
        }}>

          {/* ── Header ── */}
          <div style={{
            flexShrink: 0, padding: "20px 24px 16px",
            borderBottom: `1px solid ${VT.borderClr}`,
            background: VT.headerBg,
          }}>
            <div style={{
              fontSize: 8, letterSpacing: ".22em", textTransform: "uppercase",
              color: VT.eyebrow, marginBottom: 7, fontFamily: "monospace",
            }}>
              {s.num} · Niolla Enterprise
            </div>
            <div style={{
              fontFamily: "var(--font-outfit)", fontSize: 19, fontWeight: 900,
              color: VT.primary, lineHeight: 1.2, letterSpacing: "-0.02em",
            }}>
              {s.title}
            </div>
          </div>

          {/* ── Video ── */}
          <div
            style={{ flex: 1, overflow: "hidden", position: "relative" }}
            onMouseEnter={() => setShowInfo(true)}
            onMouseLeave={() => setShowInfo(false)}
          >
            <video
              src={(s as any).video}
              autoPlay loop muted playsInline
              style={{
                width: "100%", height: "100%",
                objectFit: "cover",
                display: "block",
                transition: "filter 0.4s ease",
                filter: showInfo ? "brightness(0.35) blur(1px)" : "brightness(1)",
              }}
            />

            {/* ── Hover info overlay ── */}
            {(() => {
              const ht = (s as any).hoverText as { headline: string; body: string; features: string[] } | undefined;
              return (
                <div style={{
                  position: "absolute", inset: 0,
                  display: "flex", flexDirection: "column",
                  justifyContent: "flex-start",
                  padding: "20px 22px",
                  overflowY: "auto",
                  opacity: showInfo ? 1 : 0,
                  transform: showInfo ? "translateY(0)" : "translateY(10px)",
                  transition: "opacity 0.35s ease, transform 0.35s ease",
                  pointerEvents: "none",
                  background: ht ? "rgba(0,0,0,0.55)" : "transparent",
                }}>
                  {ht ? (
                    <>
                      <div style={{
                        fontSize: 13, fontWeight: 800, color: VT.primary,
                        fontFamily: "var(--font-outfit)", lineHeight: 1.35,
                        marginBottom: 10,
                      }}>
                        {ht.headline}
                      </div>
                      <div style={{
                        fontSize: 11, color: "rgba(255,255,255,0.75)",
                        fontFamily: "var(--font-outfit)", lineHeight: 1.6,
                        marginBottom: 12,
                      }}>
                        {ht.body}
                      </div>
                      <div style={{
                        fontSize: 10, fontWeight: 700, letterSpacing: ".14em",
                        textTransform: "uppercase", color: VT.eyebrow,
                        marginBottom: 8, fontFamily: "monospace",
                      }}>
                        Key Features
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {ht.features.map((f, idx) => (
                          <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{
                              width: 5, height: 5, borderRadius: "50%", flexShrink: 0,
                              background: VT.primary, boxShadow: `0 0 6px ${VT.glow}`,
                            }} />
                            <span style={{
                              fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.88)",
                              fontFamily: "var(--font-outfit)", lineHeight: 1.3,
                            }}>
                              {f}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={{
                        fontSize: 11, fontWeight: 800, letterSpacing: ".18em",
                        textTransform: "uppercase", color: VT.primary,
                        marginBottom: 18, fontFamily: "monospace", textAlign: "center",
                      }}>
                        Key Features
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
                        {(s.points as string[]).map((pt, idx) => (
                          <div key={idx} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{
                              width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
                              background: VT.primary, boxShadow: `0 0 8px ${VT.glow}`,
                            }} />
                            <span style={{
                              fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.92)",
                              fontFamily: "var(--font-outfit)", lineHeight: 1.3,
                            }}>
                              {pt}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div style={{
                        marginTop: 20,
                        display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center",
                      }}>
                        {(s.stack as string[]).map((tech, idx) => (
                          <span key={idx} style={{
                            fontSize: 9, fontWeight: 700, letterSpacing: ".12em",
                            textTransform: "uppercase", padding: "4px 10px",
                            borderRadius: 4, fontFamily: "monospace",
                            background: VT.glow,
                            border: `1px solid ${VT.borderClr}`,
                            color: VT.eyebrow,
                          }}>
                            {tech}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })()}
          </div>

          {/* ── CTA buttons ── */}
          <div style={{
            flexShrink: 0, padding: "14px 18px 18px",
            borderTop: `1px solid ${VT.borderClr}`,
            display: "flex", gap: 10,
          }}>
            {/* Try Demo — filled accent */}
            <a
              href={demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
                gap: 7, padding: "11px 0",
                background: VT.gradient,
                backgroundSize: "200% 100%",
                borderRadius: 6, textDecoration: "none",
                fontSize: 10, fontWeight: 800, color: VT.textOnBtn,
                letterSpacing: ".12em", textTransform: "uppercase",
                fontFamily: "var(--font-outfit)",
                transition: "background-position .4s var(--ease), box-shadow .3s, transform .2s",
                boxShadow: `0 2px 16px ${VT.btnGlow}`,
                cursor: "pointer",
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.backgroundPosition = "100% 0";
                el.style.boxShadow = `0 4px 28px ${VT.btnGlowHov}`;
                el.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.backgroundPosition = "0% 0";
                el.style.boxShadow = `0 2px 16px ${VT.btnGlow}`;
                el.style.transform = "translateY(0)";
              }}
            >
              <span>Try Demo</span>
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <path d="M1 5.5h9M6 1.5l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </a>

            {/* Get a Free Quote — ghost accent */}
            <a
              href="#contact"
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
              }}
              style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
                gap: 7, padding: "11px 0",
                background: "transparent",
                border: `1px solid ${VT.dim}`,
                borderRadius: 6, textDecoration: "none",
                fontSize: 10, fontWeight: 800, color: VT.primary,
                letterSpacing: ".12em", textTransform: "uppercase",
                fontFamily: "var(--font-outfit)",
                transition: "background .3s, border-color .3s, box-shadow .3s, transform .2s",
                cursor: "pointer",
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.background = VT.hover;
                el.style.borderColor = VT.primary;
                el.style.boxShadow = `0 0 20px ${VT.glow}`;
                el.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLAnchorElement;
                el.style.background = "transparent";
                el.style.borderColor = VT.dim;
                el.style.boxShadow = "none";
                el.style.transform = "translateY(0)";
              }}
            >
              <span>Get a Free Quote</span>
            </a>
          </div>
        </div>
      </Reveal>
    );
  }

  /* ── Gradient wireframe cards (services 02-06) — unchanged hover overlay ── */
  return (
    <Reveal delay={0} direction="scale">
      <div
        onMouseEnter={() => setShowInfo(true)}
        onMouseLeave={() => setShowInfo(false)}
        style={{
          borderRadius: 10, overflow: "hidden", height: SERVICE_CARD_HEIGHT,
          border: "1px solid rgba(255,255,255,0.14)",
          position: "relative", cursor: "none",
          boxShadow: "0 28px 70px rgba(0,0,0,0.7)",
        }}
      >
        {/* Gradient wireframe preview */}
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(135deg, ${s.color[0]} 0%, ${s.color[1]} 100%)`,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", gap: 16,
        }}>
          <div style={{ width: "80%", maxWidth: 260 }}>
            <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
              {[40, 60, 35].map((w, k) => (
                <div key={k} style={{ height: 6, width: `${w}%`, background: "rgba(255,255,255,0.15)", borderRadius: 3 }}/>
              ))}
            </div>
            {[100, 85, 90, 70, 95].map((w, k) => (
              <div key={k} style={{
                height: 28, width: `${w}%`, borderRadius: 4, marginBottom: 6,
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}/>
            ))}
          </div>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: ".15em", textTransform: "uppercase" }}>
            {s.previewLabel}
          </span>
        </div>

        {/* Info overlay (hover) */}
        <div style={{
          position: "absolute", inset: 0,
          background: "rgba(8,8,8,0.94)", backdropFilter: "blur(8px)",
          padding: "28px 24px",
          opacity: showInfo ? 1 : 0,
          transform: showInfo ? "translateY(0)" : "translateY(8px)",
          transition: "opacity .3s var(--ease), transform .3s var(--ease)",
          display: "flex", flexDirection: "column", gap: 20,
        }}>
          <div>
            <div style={{ fontSize: 9, color: "#555", letterSpacing: ".15em", textTransform: "uppercase", marginBottom: 6 }}>{s.num}</div>
            <div style={{ fontFamily: "var(--font-outfit)", fontSize: 16, fontWeight: 800, color: "#fff" }}>{s.title}</div>
          </div>
          <div>
            <div style={{ fontSize: 9, color: "#555", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>Stack</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {s.stack.map(tag => (
                <span key={tag} style={{
                  fontSize: 10, color: "#ccc",
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 4, padding: "3px 10px", fontFamily: "monospace",
                }}>{tag}</span>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 9, color: "#555", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>Features</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 12px" }}>
              {s.points.map(pt => (
                <div key={pt} style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
                  <span style={{ color: "#fff", fontSize: 10, flexShrink: 0, marginTop: 1 }}>✓</span>
                  <span style={{ fontSize: 11, color: "#888", lineHeight: 1.4 }}>{pt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hover hint */}
        <div style={{
          position: "absolute", bottom: 14, right: 14,
          fontSize: 9, color: "rgba(255,255,255,0.3)", letterSpacing: ".12em",
          textTransform: "uppercase",
          opacity: showInfo ? 0 : 1, transition: "opacity .3s",
        }}>
          Hover for details →
        </div>
      </div>
    </Reveal>
  );
}

/* ── Section ─────────────────────────────────────────────────────────────── */
/* ── 3D carousel ─────────────────────────────────────────────────────────── */
function ServiceCarousel() {
  const [offset,  setOffset]  = useState(0);
  const [show,    setShow]    = useState(3);
  const [cardW,   setCardW]   = useState(0);
  const containerRef          = useRef<HTMLDivElement>(null);
  const GAP   = 20;
  const items = services.slice(0, 5);
  const maxOff = Math.max(0, items.length - show);

  /* Responsive column count */
  useEffect(() => {
    const upd = () => {
      const w = window.innerWidth;
      setShow(w < 640 ? 1 : w < 1024 ? 2 : 3);
    };
    upd();
    window.addEventListener("resize", upd);
    return () => window.removeEventListener("resize", upd);
  }, []);

  /* Clamp offset when show changes */
  useEffect(() => {
    setOffset(o => Math.min(o, Math.max(0, items.length - show)));
  }, [show, items.length]);

  /* Measure container → card width */
  useEffect(() => {
    const calc = () => {
      if (!containerRef.current) return;
      setCardW((containerRef.current.offsetWidth - GAP * (show - 1)) / show);
    };
    calc();
    const ro = new ResizeObserver(calc);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [show]);

  const shift = cardW > 0 ? offset * (cardW + GAP) : 0;

  const NavBtn = ({
    dir, disabled,
  }: { dir: -1 | 1; disabled: boolean }) => (
    <button
      onClick={() => !disabled && setOffset(o => Math.min(maxOff, Math.max(0, o + dir)))}
      style={{
        position: "absolute",
        top: SERVICE_CARD_HEIGHT / 2,
        transform: "translateY(-50%)",
        ...(dir === -1 ? { left: 0 } : { right: 0 }),
        zIndex: 10,
        width: 44, height: 44, borderRadius: "50%",
        background: "rgba(8,8,14,0.92)",
        border: `1px solid ${disabled ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.16)"}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.25 : 1,
        backdropFilter: "blur(14px)",
        boxShadow: disabled ? "none" : "0 4px 24px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)",
        transition: "border-color .25s, box-shadow .25s, transform .25s, opacity .3s",
        padding: 0,
      }}
      onMouseEnter={e => {
        if (disabled) return;
        const el = e.currentTarget;
        el.style.borderColor = "var(--accent)";
        el.style.boxShadow   = "0 4px 24px rgba(0,0,0,0.6), 0 0 18px rgba(100,220,255,0.22)";
        el.style.transform   = "translateY(-50%) scale(1.12)";
      }}
      onMouseLeave={e => {
        const el = e.currentTarget;
        el.style.borderColor = disabled ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.16)";
        el.style.boxShadow   = disabled ? "none" : "0 4px 24px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)";
        el.style.transform   = "translateY(-50%) scale(1)";
      }}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        {dir === -1
          ? <path d="M9 2L4 7l5 5" stroke="rgba(255,255,255,0.85)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
          : <path d="M5 2l5 5-5 5" stroke="rgba(255,255,255,0.85)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        }
      </svg>
    </button>
  );

  return (
    <div style={{ position: "relative", padding: "0 clamp(36px,4vw,56px)" }}>

      <NavBtn dir={-1} disabled={offset === 0} />

      {/* Overflow-hidden track wrapper */}
      <div ref={containerRef} style={{ overflow: "hidden" }}>
        <div style={{
          display: "flex", gap: GAP,
          transform: `translateX(-${shift}px)`,
          transition: cardW > 0 ? "transform 0.68s cubic-bezier(0.16, 1, 0.3, 1)" : "none",
          willChange: "transform",
        }}>
          {items.map((s, i) => {
            const posInView  = i - offset;
            const centerDist = posInView - (show - 1) / 2;
            const inView     = posInView >= 0 && posInView < show;
            const rotY       = inView ? centerDist * 6 : 0;
            const sc         = inView ? 1 - Math.abs(centerDist) * 0.028 : 1;
            const op         = inView ? 1 - Math.abs(centerDist) * 0.07 : 0.35;
            const orig       = centerDist < 0 ? "right center"
                             : centerDist > 0 ? "left center" : "center";
            return (
              <div key={s.num} style={{
                flex:            `0 0 ${Math.max(0, cardW)}px`,
                width:           Math.max(0, cardW),
                transform:       `perspective(1100px) rotateY(${rotY}deg) scale(${sc})`,
                opacity:         op,
                transition:      "transform 0.68s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s",
                transformOrigin: orig,
              }}>
                <IDECard s={s} i={i} />
              </div>
            );
          })}
        </div>
      </div>

      <NavBtn dir={1} disabled={offset >= maxOff} />

      {/* Navigation dots */}
      <div style={{
        display: "flex", justifyContent: "center",
        alignItems: "center", gap: 8, marginTop: 36,
      }}>
        {Array.from({ length: maxOff + 1 }, (_, k) => (
          <button
            key={k}
            onClick={() => setOffset(k)}
            style={{
              width:      k === offset ? 28 : 8,
              height:     8,
              borderRadius: 4,
              border:     "none",
              padding:    0,
              background: k === offset ? "var(--accent)" : "rgba(255,255,255,0.18)",
              cursor:     "pointer",
              transition: "width .4s cubic-bezier(0.16, 1, 0.3, 1), background .3s",
              boxShadow:  k === offset ? "0 0 10px var(--accent)" : "none",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function Services() {
  return (
    <section
      id="services"
      style={{
        background: "transparent",
        padding: "clamp(80px,12vw,140px) clamp(12px,2vw,24px)",
        overflow: "hidden",
      }}
    >
      <div style={{ maxWidth: "min(1700px, 100%)", margin: "0 auto", position: "relative", zIndex: 1 }}>

        <Reveal direction="clip">
          <SectionLabel label="What We Build" />
          <h2 style={{
            fontFamily: "var(--font-outfit)",
            fontSize: "clamp(28px,4vw,52px)", fontWeight: 900,
            color: "var(--t1)", letterSpacing: -2, lineHeight: 1.1, marginBottom: 14,
          }}>
            Powerful Solutions for{" "}
            <span style={{ color: "var(--accent)" }}>Modern Business</span>
          </h2>
          <p style={{ fontSize: 15, color: "var(--t3)", maxWidth: 560, lineHeight: 1.8, marginBottom: 64 }}>
            From enterprise-grade ERP to sleek mobile apps — we engineer software
            that scales with your ambition.
          </p>
        </Reveal>

        <ServiceCarousel />
      </div>
    </section>
  );
}

/* ── Shared section label (used by other sections) ───────────────────────── */
export function SectionLabel({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
      <div style={{ width: 28, height: 1, background: "var(--accent)" }} />
      <span style={{
        fontSize: 9, letterSpacing: ".2em", textTransform: "uppercase",
        color: "var(--accent)", fontWeight: 800,
      }}>{label}</span>
    </div>
  );
}
