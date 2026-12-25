"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Reveal from "./Reveal";
import Tilt from "./Tilt";
import { SectionLabel } from "./Services";
import { QUOTE_URL, NEXA_URL } from "@/lib/links";

const services = [
  "ERP System", "POS Solution", "Mobile Application", "E-commerce Website",
  "CRM / Analytics Platform", "Insurance / Finance System", "Custom Software Development",
];

type Msg = { from: "bot" | "me"; text: string };
type Form = { name: string; email: string; company: string; service: string; message: string };

export default function Contact() {
  const [form, setForm] = useState<Form>({ name: "", email: "", company: "", service: "", message: "" });
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [apiError, setApiError] = useState("");
  const [focused, setFocused] = useState<string | null>(null);

  /* ── assistant conversation ── */
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: "Hi, I'm Nio 👋 Let's shape your project. What's your name?" }]);
  const [step, setStep] = useState(0);            // 0 name · 1 email · 2 service · 3 company · 4 details · 5 done
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, typing]);

  const update = (k: keyof Form, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: false }));
    setApiError("");
  };

  const say = (text: string, next: number) => {
    setTyping(true);
    window.dispatchEvent(new CustomEvent("niolla-bot-say", { detail: text }));
    setTimeout(() => { setMsgs(m => [...m, { from: "bot", text }]); setTyping(false); setStep(next); }, 650);
  };

  const answer = (value: string, shown?: string) => {
    const v = value.trim();
    if (!v && step !== 3) return;
    setMsgs(m => [...m, { from: "me", text: shown ?? (v || "Skip") }]);
    setDraft("");
    if (step === 0) { update("name", v); say(`Nice to meet you, ${v.split(" ")[0]}! What's the best email to reach you?`, 1); }
    else if (step === 1) {
      if (!/^\S+@\S+\.\S+$/.test(v)) { setMsgs(m => [...m, { from: "bot", text: "Hmm, that doesn't look like an email — try again?" }]); return; }
      update("email", v); say("Great. What do you need us to build?", 2);
    }
    else if (step === 2) { update("service", v); say("Which company or business is this for? (you can skip)", 3); }
    else if (step === 3) { update("company", v); say("Last one — tell me about the project: goals, budget, timeline.", 4); }
    else if (step === 4) { update("message", v); say("Perfect! I've filled the form for you — review it and press Send. We reply within 24 hours ✨", 5); }
  };

  const submit = async () => {
    const errs: Record<string, boolean> = {};
    if (!form.name.trim())    errs.name    = true;
    if (!form.email.trim())   errs.email   = true;
    if (!form.message.trim()) errs.message = true;
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSending(true); setApiError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (res.ok) setSent(true);
      else { const data = await res.json(); setApiError(data.error || "Something went wrong. Please try again."); }
    } catch { setApiError("Network error. Please check your connection and try again."); }
    finally { setSending(false); }
  };

  const field = (key: string): React.CSSProperties => ({
    width: "100%", background: "rgba(255,255,255,.04)",
    border: `1px solid ${errors[key] ? "#ff4d6d" : focused === key ? "rgba(160,200,255,.7)" : "rgba(255,255,255,.12)"}`,
    borderRadius: 12, padding: "13px 15px", fontSize: 13.5, color: "var(--t1)", fontFamily: "var(--font-inter)", outline: "none",
    transition: "border-color .3s, box-shadow .3s, background .3s",
    boxShadow: focused === key ? "0 0 0 4px rgba(140,190,255,.12)" : errors[key] ? "0 0 0 3px rgba(255,77,109,.12)" : "none",
    WebkitAppearance: "none",
  });
  const label: React.CSSProperties = { display: "block", fontSize: 10, color: "var(--t3)", letterSpacing: 1.6, textTransform: "uppercase", marginBottom: 7, fontWeight: 700 };
  const bind = (k: keyof Form) => ({ value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => update(k, e.target.value), onFocus: () => setFocused(k), onBlur: () => setFocused(null) });

  return (
    <section id="contact" style={{ background: "transparent", padding: "clamp(80px,10vw,130px) clamp(18px,5vw,80px)", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", position: "relative" }}>
        <Reveal direction="up">
          <div style={{ textAlign: "center", marginBottom: "clamp(34px,5vw,60px)" }}>
            <div style={{ display: "flex", justifyContent: "center" }}><SectionLabel label="Get in touch" /></div>
            <h2 style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(32px,4.8vw,66px)", fontWeight: 900, color: "var(--t1)", letterSpacing: -2.5, lineHeight: 1.04, marginBottom: 16 }}>
              Let&apos;s build something <span style={{ color: "var(--accent)" }}>extraordinary</span>
            </h2>
            <p style={{ fontSize: 14.5, color: "var(--t3)", lineHeight: 1.75, maxWidth: 560, margin: "0 auto" }}>
              Chat with Nio, or fill the form — tell us what you need and we will build it. A detailed proposal within 24 hours.
            </p>
          </div>
        </Reveal>

        <div className="ct-grid">
          {/* ── assistant ── */}
          <Reveal direction="left">
            <Tilt max={4}>
              <div className="g3d ct-panel" style={{ ["--a" as string]: "140,190,255", padding: 0 }}>
                <div className="ct-head">
                  <div id="contact-bot" className="ct-slot" aria-hidden />
                  <div>
                    <div style={{ fontFamily: "var(--font-outfit)", fontWeight: 800, fontSize: 18, color: "#fff" }}>Nio · project assistant</div>
                    <div style={{ fontSize: 11, color: "rgb(110,235,190)", letterSpacing: ".1em", textTransform: "uppercase", fontWeight: 700, display: "flex", alignItems: "center", gap: 7, marginTop: 4 }}>
                      <i className="ct-dot" /> Online · replies instantly
                    </div>
                  </div>
                </div>

                <div ref={logRef} className="ct-log">
                  {msgs.map((m, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 10, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .35 }}
                      className={m.from === "bot" ? "ct-msg bot" : "ct-msg me"}>{m.text}</motion.div>
                  ))}
                  {typing && <div className="ct-msg bot ct-typing"><i /><i /><i /></div>}
                </div>

                <div className="ct-input">
                  {step === 2 && !typing ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {services.map(s => <button key={s} className="ct-chip" onClick={() => answer(s)}>{s}</button>)}
                    </div>
                  ) : step === 5 ? (
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <button className="ct-send" onClick={submit} disabled={sending || sent}>{sent ? "Sent ✓" : sending ? "Sending…" : "Send it now →"}</button>
                      <a className="ct-ghost" href={QUOTE_URL} target="_blank" rel="noopener noreferrer">Open ERP Builder ↗</a>
                    </div>
                  ) : (
                    <form onSubmit={e => { e.preventDefault(); answer(draft); }} style={{ display: "flex", gap: 8 }}>
                      <input
                        value={draft} onChange={e => setDraft(e.target.value)} disabled={typing}
                        type={step === 1 ? "email" : "text"} autoComplete={step === 0 ? "name" : step === 1 ? "email" : "off"}
                        placeholder={["Your name", "you@company.com", "", "Company (optional)", "Describe your project…"][step] ?? ""}
                        style={{ ...field("chat"), flex: 1, borderRadius: 99, padding: "12px 18px" }}
                        onFocus={() => setFocused("chat")} onBlur={() => setFocused(null)}
                      />
                      {step === 3 && <button type="button" className="ct-chip" onClick={() => answer("", "Skip")}>Skip</button>}
                      <button type="submit" className="ct-go" aria-label="Send" disabled={typing}>→</button>
                    </form>
                  )}
                </div>
              </div>
            </Tilt>
          </Reveal>

          {/* ── form ── */}
          <Reveal direction="right" delay={0.12}>
            <Tilt max={4}>
              <div className="g3d ct-panel" style={{ ["--a" as string]: "150,110,255", padding: "clamp(22px,3vw,36px)" }}>
                <AnimatePresence mode="wait">
                  {!sent ? (
                    <motion.div key="form" exit={{ opacity: 0, scale: .96, transition: { duration: .3 } }}>
                      <h3 style={{ fontFamily: "var(--font-outfit)", fontSize: 22, fontWeight: 800, color: "#fff", marginBottom: 22, transform: "none" }}>Project details</h3>
                      <div className="ct-two">
                        <div><label style={label}>Full name</label><input style={field("name")} placeholder="John Silva" {...bind("name")} /></div>
                        <div><label style={label}>Email</label><input type="email" style={field("email")} placeholder="john@company.com" {...bind("email")} /></div>
                      </div>
                      <div className="ct-two" style={{ marginTop: 16 }}>
                        <div><label style={label}>Company</label><input style={field("company")} placeholder="Your company" {...bind("company")} /></div>
                        <div>
                          <label style={label}>Service</label>
                          <select style={{ ...field("service"), cursor: "pointer" }} {...bind("service")}>
                            <option value="">Select a service…</option>
                            {services.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>
                      <div style={{ marginTop: 16 }}>
                        <label style={label}>Project details</label>
                        <textarea style={{ ...field("message"), height: 120, resize: "none" }} placeholder="Tell us about your project, budget and timeline…" {...bind("message")} />
                      </div>
                      {apiError && <div style={{ marginTop: 14, padding: "10px 14px", borderRadius: 10, background: "rgba(255,77,109,.08)", border: "1px solid rgba(255,77,109,.3)", color: "#ff4d6d", fontSize: 12 }}>{apiError}</div>}
                      <button onClick={submit} disabled={sending} className="ct-send" style={{ width: "100%", marginTop: 20 }}>
                        {sending ? "Sending…" : "Send message →"}
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div key="ok" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: "center", padding: "50px 10px" }}>
                      <div style={{ width: 84, height: 84, borderRadius: "50%", margin: "0 auto 22px", display: "grid", placeItems: "center", fontSize: 34, color: "rgb(110,235,190)", background: "rgba(110,235,190,.1)", border: "1px solid rgba(110,235,190,.5)" }}>✓</div>
                      <h3 style={{ fontFamily: "var(--font-outfit)", fontSize: 26, fontWeight: 800, color: "#fff", marginBottom: 10, transform: "none" }}>Message received!</h3>
                      <p style={{ color: "var(--t3)", fontSize: 14, lineHeight: 1.7 }}>Thank you for reaching out. We will contact you within <strong style={{ color: "var(--accent)" }}>24 hours</strong> with a detailed proposal.</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Tilt>
          </Reveal>
        </div>

        {/* quick contacts */}
        <Reveal direction="up" delay={0.1}>
          <div className="ct-info">
            {[
              { k: "Email", v: "contact@niolla.tech", href: "mailto:contact@niolla.tech" },
              { k: "Phone / WhatsApp", v: "077 665 1638", href: "tel:+94776651638" },
              { k: "Location", v: "Kurunegala, Sri Lanka", href: undefined },
              { k: "Existing customer?", v: "Login to NEXA ↗", href: NEXA_URL },
            ].map(c => (
              <a key={c.k} href={c.href} target={c.href?.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="ct-card">
                <span>{c.k}</span><b>{c.v}</b>
              </a>
            ))}
          </div>
        </Reveal>
      </div>

      <style>{`
        select option { background:#0d1018; }
        .ct-grid{ display:grid; grid-template-columns:1fr 1fr; gap:clamp(16px,2.4vw,32px); align-items:stretch; }
        .ct-grid > *{ min-width:0 }
        .ct-panel{ min-height:560px; }
        .ct-head{ display:flex; align-items:center; gap:14px; padding:20px 24px; border-bottom:1px solid rgba(255,255,255,.08); background:rgba(255,255,255,.03); }
        .ct-slot{ width:112px; height:150px; flex-shrink:0; margin:-6px 0; }
        .ct-dot{ width:8px; height:8px; border-radius:50%; background:rgb(110,235,190); box-shadow:0 0 12px rgb(110,235,190); animation:ctPulse 2s infinite; }
        @keyframes ctPulse{ 50%{ opacity:.35 } }
        .ct-log{ flex:1; overflow-y:auto; padding:20px 24px; display:flex; flex-direction:column; gap:10px; max-height:300px; min-height:200px; scrollbar-width:thin; }
        .ct-msg{ max-width:84%; padding:11px 16px; border-radius:18px; font-size:13.5px; line-height:1.55; transform:none !important; }
        .ct-msg.bot{ align-self:flex-start; background:rgba(140,190,255,.12); border:1px solid rgba(140,190,255,.25); color:#e6efff; border-bottom-left-radius:5px; }
        .ct-msg.me{ align-self:flex-end; background:linear-gradient(120deg,#6aa7ff,#9a7bff); color:#fff; border-bottom-right-radius:5px; }
        .ct-typing{ display:flex; gap:5px; padding:14px 18px; }
        .ct-typing i{ width:7px; height:7px; border-radius:50%; background:#9fd0ff; animation:ctBounce 1s infinite; }
        .ct-typing i:nth-child(2){ animation-delay:.15s } .ct-typing i:nth-child(3){ animation-delay:.3s }
        @keyframes ctBounce{ 50%{ transform:translateY(-5px); opacity:.5 } }
        .ct-input{ padding:16px 24px 22px; border-top:1px solid rgba(255,255,255,.08); }
        .ct-chip{ cursor:pointer; font-size:12px; font-weight:700; color:#cfe3ff; padding:8px 14px; border-radius:99px; background:rgba(140,190,255,.1); border:1px solid rgba(140,190,255,.3); transition:transform .25s var(--ease), background .25s; font-family:var(--font-inter); }
        .ct-chip:hover{ background:rgba(140,190,255,.25); transform:translateY(-2px); }
        .ct-go{ cursor:pointer; width:46px; height:46px; border-radius:50%; border:none; background:linear-gradient(120deg,#6aa7ff,#9a7bff); color:#fff; font-size:18px; font-weight:900; flex-shrink:0; transition:transform .25s var(--ease), box-shadow .25s; }
        .ct-go:hover{ transform:scale(1.08); box-shadow:0 0 26px rgba(120,150,255,.55); } .ct-go:disabled{ opacity:.5 }
        .ct-send{ cursor:pointer; border:none; border-radius:14px; padding:15px 26px; background:linear-gradient(110deg,#9fd0ff,#b9a3ff 55%,#8cf0cb); color:#06070c; font-family:var(--font-outfit); font-size:12.5px; font-weight:900; letter-spacing:.12em; text-transform:uppercase; transition:transform .3s var(--ease), box-shadow .3s; }
        .ct-send:hover:not(:disabled){ transform:translateY(-2px); box-shadow:0 14px 40px rgba(130,170,255,.4); } .ct-send:disabled{ opacity:.6; cursor:not-allowed }
        .ct-ghost{ display:inline-flex; align-items:center; text-decoration:none; padding:15px 22px; border-radius:14px; border:1px solid rgba(160,200,255,.4); color:#cfe3ff; font-size:12px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; }
        .ct-two{ display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        .ct-info{ margin-top:clamp(18px,2.4vw,30px); display:grid; grid-template-columns:repeat(4,1fr); gap:clamp(12px,1.6vw,20px); }
        .ct-card{ display:flex; flex-direction:column; gap:6px; padding:18px 20px; border-radius:18px; text-decoration:none; background:rgba(14,18,30,.55); backdrop-filter:blur(10px); border:1px solid rgba(255,255,255,.1); transition:transform .35s var(--ease), border-color .3s, box-shadow .3s; }
        .ct-card:hover{ transform:translateY(-4px); border-color:rgba(160,200,255,.5); box-shadow:0 18px 50px rgba(0,0,0,.45); }
        .ct-card span{ font-size:10px; letter-spacing:.16em; text-transform:uppercase; color:var(--t3); font-weight:700; }
        .ct-card b{ font-size:14.5px; color:var(--t1); font-weight:700; }
        @media (max-width:900px){ .ct-grid{ grid-template-columns:1fr } .ct-info{ grid-template-columns:repeat(2,1fr) } .ct-panel{ min-height:0 } }
        @media (max-width:520px){ .ct-two{ grid-template-columns:1fr } .ct-info{ grid-template-columns:1fr } .ct-head{ padding:14px 16px } .ct-log,.ct-input{ padding-left:16px; padding-right:16px } .ct-slot{ width:86px; height:120px } }
      `}</style>
    </section>
  );
}
