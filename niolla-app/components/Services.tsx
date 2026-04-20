"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Reveal from "./Reveal";

/* ── Service data ────────────────────────────────────────────────────────── */
const services = [
  {
    num: "01",
    title: "ERP Systems",
    filename: "erp-engine.ts",
    lang: "TypeScript",
    color: ["#1a1a2e", "#16213e"],
    previewLabel: "ERP Dashboard",
    code: [
      "import { Module } from '@niolla/core'",
      "import { HRModule, FinanceModule } from './modules'",
      "",
      "export class ERPEngine {",
      "  private modules: Module[] = []",
      "",
      "  async init(config: ERPConfig) {",
      "    this.modules = await Promise.all([",
      "      HRModule.boot(config.hr),",
      "      FinanceModule.boot(config.fin),",
      "    ])",
      "    return this",
      "  }",
      "}",
    ],
    stack: ["Node.js", "TypeScript", "PostgreSQL", "Redis"],
    points: ["Multi-tenant architecture", "Real-time analytics", "Cloud-ready deployment", "Unified HR & Finance"],
  },
  {
    num: "02",
    title: "POS Solutions",
    filename: "pos-terminal.tsx",
    lang: "TSX",
    color: ["#0d1f12", "#0a2a14"],
    previewLabel: "POS Terminal",
    code: [
      "import { useState } from 'react'",
      "import { Scanner } from '@niolla/pos'",
      "",
      "const POSTerminal = () => {",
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
  },
  {
    num: "03",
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
    num: "04",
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
    num: "05",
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
    num: "06",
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
  const rafRef    = useRef<number | null>(null);
  const startRef  = useRef<number | null>(null);
  const hovering  = useRef(false);
  const LOAD_DURATION = 2200; // ms to fill bar

  /* typing only runs in idle phase */
  const displayed = useTypingEffect(s.code, phase === "idle");

  const startLoad = useCallback(() => {
    if (phase === "loaded") return;
    hovering.current = true;
    startRef.current = performance.now() - (loadPct / 100) * LOAD_DURATION;

    const tick = (now: number) => {
      if (!hovering.current) return;
      const pct = Math.min(((now - startRef.current!) / LOAD_DURATION) * 100, 100);
      setLoadPct(pct);
      if (pct >= 100) { setPhase("loaded"); return; }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [phase, loadPct]);

  const stopLoad = useCallback(() => {
    hovering.current = false;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (phase !== "loaded") setLoadPct(0); // reset on leave
  }, [phase]);

  /* ── Idle — IDE view ─────────────────────────────────────────────────── */
  if (phase === "idle") {
    return (
      <Reveal delay={i * 0.07} direction="up">
        <div
          onMouseEnter={startLoad}
          onMouseLeave={stopLoad}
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
          onMouseMove={e => {
            const el = e.currentTarget;
            el.style.borderColor = "rgba(255,255,255,0.18)";
            el.style.boxShadow   = "0 28px 70px rgba(0,0,0,0.7), 0 0 24px rgba(255,255,255,0.05)";
          }}
          onMouseLeave={e => {
            stopLoad();
            const el = e.currentTarget;
            el.style.borderColor = "rgba(255,255,255,0.08)";
            el.style.boxShadow   = "0 24px 60px rgba(0,0,0,0.6)";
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

  /* ── Loaded — preview + info overlay ────────────────────────────────── */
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
        {/* ── Gradient preview image ── */}
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(135deg, ${s.color[0]} 0%, ${s.color[1]} 100%)`,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", gap: 16,
        }}>
          {/* Mock UI wireframe */}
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
          <span style={{
            fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: ".15em",
            textTransform: "uppercase",
          }}>
            {s.previewLabel}
          </span>
        </div>

        {/* ── Info overlay (hover) ── */}
        <div style={{
          position: "absolute", inset: 0,
          background: "rgba(8,8,8,0.94)",
          backdropFilter: "blur(8px)",
          padding: "28px 24px",
          opacity: showInfo ? 1 : 0,
          transform: showInfo ? "translateY(0)" : "translateY(8px)",
          transition: "opacity .3s var(--ease), transform .3s var(--ease)",
          display: "flex", flexDirection: "column", gap: 20,
        }}>
          {/* Title */}
          <div>
            <div style={{ fontSize: 9, color: "#555", letterSpacing: ".15em", textTransform: "uppercase", marginBottom: 6 }}>{s.num}</div>
            <div style={{ fontFamily: "var(--font-outfit)", fontSize: 16, fontWeight: 800, color: "#fff" }}>{s.title}</div>
          </div>

          {/* Stack */}
          <div>
            <div style={{ fontSize: 9, color: "#555", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>Stack</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {s.stack.map(tag => (
                <span key={tag} style={{
                  fontSize: 10, color: "#ccc",
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 4, padding: "3px 10px",
                  fontFamily: "monospace",
                }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Key points */}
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

        {/* ── Hover hint when not showing info ── */}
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
export default function Services() {
  return (
    <section
      id="services"
      style={{
        /* transparent so scattered particles show through from fixed canvas */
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

        <div className="srv-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
          {services.slice(0, 3).map((s, i) => <IDECard key={s.num} s={s} i={i} />)}
        </div>
      </div>

      <style>{`
        @media(max-width:1024px){.srv-grid{grid-template-columns:repeat(2,1fr)!important}}
        @media(max-width:600px) {.srv-grid{grid-template-columns:1fr!important}}
      `}</style>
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
