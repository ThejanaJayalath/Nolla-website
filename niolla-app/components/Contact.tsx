"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Reveal from "./Reveal";
import QuoteBot from "./QuoteBot";

const services = [
  "ERP System", "POS Solution", "Mobile Application",
  "Cloud Architecture", "CRM / Analytics Platform",
  "FinTech Solution", "Custom Software Development",
];

export default function Contact() {
  const [form, setForm] = useState({ name:"", email:"", company:"", service:"", message:"" });
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [apiError, setApiError] = useState("");
  const [focused, setFocused] = useState<string | null>(null);

  const update = (k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: false }));
    setApiError("");
  };

  const submit = async () => {
    const errs: Record<string, boolean> = {};
    if (!form.name.trim())    errs.name    = true;
    if (!form.email.trim())   errs.email   = true;
    if (!form.message.trim()) errs.message = true;
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSending(true);
    setApiError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSent(true);
      } else {
        const data = await res.json();
        setApiError(data.error || "Something went wrong. Please try again.");
      }
    } catch {
      setApiError("Network error. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const inputStyle = (key: string) => ({
    width:"100%", background:"var(--bg2)",
    border: `1px solid ${errors[key] ? "#ff4d6d" : focused === key ? "var(--accent)" : "var(--border)"}`,
    borderRadius:7, padding:"12px 14px", fontSize:13,
    color:"var(--t1)", fontFamily:"var(--font-inter)", outline:"none",
    transition:"border-color .3s, box-shadow .3s",
    boxShadow: focused === key ? "0 0 0 3px rgba(255,255,255,0.08)" : errors[key] ? "0 0 0 3px rgba(255,77,109,0.1)" : "none",
    WebkitAppearance: "none" as const,
  });

  return (
    <section id="contact" style={{ background:"var(--bg2)", padding:"clamp(80px,12vw,140px) clamp(24px,5vw,80px)", position:"relative", zIndex:1, overflow:"hidden" }}>
      <div style={{ maxWidth:"var(--max-w)", margin:"0 auto", position:"relative", zIndex:1 }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:72, alignItems:"start" }} className="contact-grid">

          {/* Left */}
          <Reveal direction="left">
            <div style={{ width:36, height:2, background:"var(--accent)", marginBottom:12 }} />
            <span style={{ display:"block", fontSize:10, letterSpacing:4, textTransform:"uppercase",
              color:"var(--accent)", fontWeight:700, marginBottom:10 }}>Get in Touch</span>
            <h2 style={{ fontFamily:"var(--font-outfit)", fontSize:"clamp(28px,3.5vw,46px)",
              fontWeight:900, color:"var(--t1)", letterSpacing:-2, lineHeight:1.1, marginBottom:20 }}>
              Let&apos;s Build Something <span style={{ color:"var(--accent)" }}>Extraordinary</span>
            </h2>
            <p style={{ fontSize:14, color:"var(--t3)", lineHeight:1.8, marginBottom:36 }}>
              Ready to transform your business with custom software? Tell us about your project and
              we&apos;ll respond with a detailed proposal within 24 hours.
            </p>

            {[
              { icon:"✉️", label:"Email",     val:"contact@niolla.tech" },
              { icon:"💬", label:"WhatsApp",  val:"+94 77 665 1638" },
              { icon:"📍", label:"Location",  val:"Kurunegala, Sri Lanka" },
            ].map(d => (
              <div key={d.label} style={{ display:"flex", alignItems:"center", gap:16, marginBottom:18 }}>
                <div style={{ width:44, height:44, flexShrink:0,
                  background:"rgba(255,255,255,0.07)", border:"1px solid var(--border)",
                  borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>
                  {d.icon}
                </div>
                <div>
                  <div style={{ fontSize:10, color:"var(--t3)", letterSpacing:1, textTransform:"uppercase", marginBottom:3 }}>
                    {d.label}
                  </div>
                  <div style={{ fontSize:14, color:"var(--t1)", fontWeight:500 }}>{d.val}</div>
                </div>
              </div>
            ))}

            {/* Interactive 3D bot */}
            <div style={{ marginTop:32 }}>
              <QuoteBot />
            </div>
          </Reveal>

          {/* Right — form */}
          <Reveal direction="right" delay={0.15}>
            <div style={{ background:"var(--card)", border:"1px solid var(--border)",
              borderRadius:16, padding:"clamp(24px,5vw,44px) clamp(20px,5vw,40px)", overflow:"hidden" }}>
              <AnimatePresence mode="wait">
                {!sent ? (
                  <motion.div key="form" initial={{ opacity:1 }} exit={{ opacity:0, scale:.96, transition:{duration:.4} }}>
                    <h3 style={{ fontFamily:"var(--font-outfit)", fontSize:20, fontWeight:800,
                      color:"var(--t1)", marginBottom:28 }}>Get a Free Quote</h3>

                    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,200px),1fr))", gap:16, marginBottom:0 }}>
                      <div style={{ marginBottom:20 }}>
                        <label style={{ display:"block", fontSize:10, color:"var(--t3)", letterSpacing:1.5,
                          textTransform:"uppercase", marginBottom:7, fontWeight:600 }}>Full Name</label>
                        <input style={inputStyle("name")} placeholder="John Silva"
                          value={form.name} onChange={e => update("name", e.target.value)}
                          onFocus={() => setFocused("name")} onBlur={() => setFocused(null)} />
                      </div>
                      <div style={{ marginBottom:20 }}>
                        <label style={{ display:"block", fontSize:10, color:"var(--t3)", letterSpacing:1.5,
                          textTransform:"uppercase", marginBottom:7, fontWeight:600 }}>Email Address</label>
                        <input type="email" style={inputStyle("email")} placeholder="john@company.com"
                          value={form.email} onChange={e => update("email", e.target.value)}
                          onFocus={() => setFocused("email")} onBlur={() => setFocused(null)} />
                      </div>
                    </div>

                    <div style={{ marginBottom:20 }}>
                      <label style={{ display:"block", fontSize:10, color:"var(--t3)", letterSpacing:1.5,
                        textTransform:"uppercase", marginBottom:7, fontWeight:600 }}>Company / Business</label>
                      <input style={inputStyle("company")} placeholder="Your Company Name"
                        value={form.company} onChange={e => update("company", e.target.value)}
                        onFocus={() => setFocused("company")} onBlur={() => setFocused(null)} />
                    </div>

                    <div style={{ marginBottom:20 }}>
                      <label style={{ display:"block", fontSize:10, color:"var(--t3)", letterSpacing:1.5,
                        textTransform:"uppercase", marginBottom:7, fontWeight:600 }}>Service Needed</label>
                      <select style={{ ...inputStyle("service"), cursor:"pointer" }}
                        value={form.service} onChange={e => update("service", e.target.value)}
                        onFocus={() => setFocused("service")} onBlur={() => setFocused(null)}>
                        <option value="">Select a service...</option>
                        {services.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>

                    <div style={{ marginBottom:24 }}>
                      <label style={{ display:"block", fontSize:10, color:"var(--t3)", letterSpacing:1.5,
                        textTransform:"uppercase", marginBottom:7, fontWeight:600 }}>Project Details</label>
                      <textarea
                        style={{ ...inputStyle("message"), height:110, resize:"none" }}
                        placeholder="Tell us about your project, budget, and timeline..."
                        value={form.message} onChange={e => update("message", e.target.value)}
                        onFocus={() => setFocused("message")} onBlur={() => setFocused(null)}
                      />
                    </div>

                    {apiError && (
                      <div style={{ marginBottom:16, padding:"10px 14px", borderRadius:7,
                        background:"rgba(255,77,109,0.08)", border:"1px solid rgba(255,77,109,0.3)",
                        color:"#ff4d6d", fontSize:12 }}>
                        {apiError}
                      </div>
                    )}

                    <button onClick={submit} disabled={sending}
                      style={{ width:"100%", padding:"14px", background: sending ? "rgba(255,255,255,0.15)" : "var(--accent)", color:"var(--bg)",
                        fontSize:13, fontWeight:800, border:"none", borderRadius:7, cursor: sending ? "not-allowed" : "pointer",
                        letterSpacing:1, textTransform:"uppercase", display:"flex",
                        alignItems:"center", justifyContent:"center", gap:9,
                        transition:"all .3s", fontFamily:"var(--font-inter)",
                        opacity: sending ? 0.7 : 1 }}
                      onMouseEnter={e => { if (!sending) { (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 32px rgba(255,255,255,0.35)"; (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)"; } }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = "none"; (e.currentTarget as HTMLButtonElement).style.transform = "none"; }}
                    >
                      {sending ? (
                        <>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation:"spin 1s linear infinite" }}><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round"/></svg>
                          Sending…
                        </>
                      ) : (
                        <>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                          Send Message
                        </>
                      )}
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="success" initial={{ opacity:0, scale:.96 }} animate={{ opacity:1, scale:1, transition:{duration:.5} }}
                    style={{ textAlign:"center", padding:"40px 20px" }}>
                    <div style={{ width:80, height:80, borderRadius:"50%",
                      background:"rgba(255,255,255,0.08)", border:"1px solid var(--accent)",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      margin:"0 auto 24px", fontSize:32 }}>
                      ✓
                    </div>
                    <h3 style={{ fontFamily:"var(--font-outfit)", fontSize:24, fontWeight:800,
                      color:"var(--t1)", marginBottom:12 }}>Message Received!</h3>
                    <p style={{ color:"var(--t3)", fontSize:14, lineHeight:1.7 }}>
                      Thank you for reaching out.<br />
                      We will contact you within{" "}
                      <strong style={{ color:"var(--accent)" }}>24 hours</strong>{" "}
                      with a detailed proposal.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
      <style>{`
        select option { background: var(--bg2); }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @media(max-width:768px){.contact-grid{grid-template-columns:1fr!important;gap:40px!important}}
      `}</style>
    </section>
  );
}
