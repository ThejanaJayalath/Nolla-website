"use client";
import Image from "next/image";
import { useState } from "react";

const NAV_LINKS = [
  { label: "Home",       href: "#hero" },
  { label: "Services",   href: "#services" },
  { label: "Portfolio",  href: "#portfolio" },
  { label: "Process",    href: "#process" },
  { label: "About",      href: "#about" },
  { label: "Contact",    href: "#contact" },
];

const SERVICES = [
  "ERP Systems",
  "POS Solutions",
  "Mobile Applications",
  "Cloud Architecture",
  "CRM & Analytics",
  "FinTech Solutions",
  "Custom Software",
];

const SOCIALS = [
  {
    label: "LinkedIn", href: "#",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>
      </svg>
    ),
  },
  {
    label: "GitHub", href: "#",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
      </svg>
    ),
  },
  {
    label: "Instagram", href: "#",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
      </svg>
    ),
  },
  {
    label: "WhatsApp", href: "https://wa.me/94776651638",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
      </svg>
    ),
  },
];

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      style={{ display: "block", fontSize: 13, color: "rgba(255,255,255,0.48)", textDecoration: "none",
        marginBottom: 11, transition: "color .25s, padding-left .25s", fontFamily: "var(--font-inter)" }}
      onMouseEnter={e => { const el = e.currentTarget; el.style.color = "#fff"; el.style.paddingLeft = "6px"; }}
      onMouseLeave={e => { const el = e.currentTarget; el.style.color = "rgba(255,255,255,0.48)"; el.style.paddingLeft = "0"; }}
    >
      {children}
    </a>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subbed, setSubbed] = useState(false);

  return (
    <footer style={{ position: "relative", zIndex: 1, overflow: "hidden" }}>

      {/* ── Background image with dark overlay ── */}
      <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        <Image
          src="/fotter.jpeg"
          alt=""
          fill
          style={{ objectFit: "cover", objectPosition: "center 30%" }}
          priority
        />
        {/* Multi-layer dark overlay: heavy at top, slightly lighter at centre */}
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.88) 50%, rgba(0,0,0,0.97) 100%)",
        }} />
        {/* Subtle top edge bleed from the site */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 120,
          background: "linear-gradient(180deg, var(--bg) 0%, transparent 100%)",
        }} />
      </div>

      {/* ── Content ── */}
      <div style={{ position: "relative", zIndex: 1 }}>

        {/* ── CTA Banner ── */}
        <div style={{
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          padding: "clamp(48px,8vw,96px) clamp(24px,5vw,80px)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: 32,
          maxWidth: "var(--max-w,1400px)", margin: "0 auto",
        }}>
          <div>
            <div style={{
              fontSize: 10, fontWeight: 800, letterSpacing: ".22em", textTransform: "uppercase",
              color: "rgba(255,255,255,0.32)", marginBottom: 14, fontFamily: "monospace",
            }}>
              Ready to start?
            </div>
            <h2 style={{
              fontFamily: "var(--font-outfit)", fontSize: "clamp(26px,3.5vw,46px)",
              fontWeight: 900, color: "#fff", letterSpacing: -2, lineHeight: 1.1, margin: 0,
            }}>
              Let&apos;s build something{" "}
              <span style={{ color: "rgba(255,255,255,0.40)" }}>extraordinary.</span>
            </h2>
          </div>
          <a
            href="#contact"
            className="foot-cta-btn"
            style={{
              flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 10,
              padding: "15px 32px", borderRadius: 8,
              background: "#fff", color: "#000",
              fontFamily: "var(--font-outfit)", fontSize: 13, fontWeight: 800,
              letterSpacing: ".06em", textTransform: "uppercase", textDecoration: "none",
              transition: "background .3s, box-shadow .3s, transform .2s",
              boxShadow: "0 0 0 1px rgba(255,255,255,0.12)",
            }}
            onMouseEnter={e => { const el = e.currentTarget; el.style.background = "rgba(255,255,255,0.88)"; el.style.boxShadow = "0 0 40px rgba(255,255,255,0.22)"; el.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { const el = e.currentTarget; el.style.background = "#fff"; el.style.boxShadow = "0 0 0 1px rgba(255,255,255,0.12)"; el.style.transform = "translateY(0)"; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
            Get a Free Quote
          </a>
        </div>

        {/* ── Main grid ── */}
        <div style={{
          maxWidth: "var(--max-w,1400px)", margin: "0 auto",
          padding: "clamp(52px,6vw,80px) clamp(24px,5vw,80px) clamp(40px,5vw,64px)",
        }}>
          <div className="foot-grid" style={{
            display: "grid", gridTemplateColumns: "2.2fr 1fr 1fr 1.3fr",
            gap: "clamp(32px,4vw,64px)",
          }}>

            {/* Brand column */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 18 }}>
                <Image src="/logo.png" alt="NIOLLA" width={34} height={34}
                  style={{ filter: "brightness(0) invert(1)" }} />
                <span style={{ fontFamily: "var(--font-outfit)", fontSize: 22, fontWeight: 900,
                  color: "#fff", letterSpacing: -1 }}>NIOLLA</span>
              </div>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.42)", lineHeight: 1.8,
                maxWidth: 270, marginBottom: 28, fontFamily: "var(--font-inter)" }}>
                Sri Lanka&apos;s next-generation software engineering company — building custom ERP, POS,
                CRM, and Mobile solutions that scale with ambition.
              </p>

              {/* Contact info */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
                {[
                  { icon: "✉", val: "contact@niolla.tech", href: "mailto:contact@niolla.tech" },
                  { icon: "📞", val: "+94 77 665 1638", href: "tel:+94776651638" },
                  { icon: "📍", val: "Kurunegala, Sri Lanka", href: "#" },
                ].map(item => (
                  <a key={item.val} href={item.href}
                    style={{ display: "flex", alignItems: "center", gap: 10,
                      textDecoration: "none", transition: "color .25s" }}
                    onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
                    onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.5)")}
                  >
                    <span style={{ fontSize: 13 }}>{item.icon}</span>
                    <span style={{ fontSize: 12, color: "rgba(255,255,255,0.50)",
                      fontFamily: "monospace", transition: "inherit" }}>{item.val}</span>
                  </a>
                ))}
              </div>

              {/* Socials */}
              <div style={{ display: "flex", gap: 9 }}>
                {SOCIALS.map(s => (
                  <a key={s.label} href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer"
                    style={{ width: 38, height: 38, borderRadius: 8, display: "flex",
                      alignItems: "center", justifyContent: "center",
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.10)",
                      color: "rgba(255,255,255,0.45)", textDecoration: "none",
                      transition: "all .25s" }}
                    onMouseEnter={e => { const el = e.currentTarget; el.style.background = "rgba(255,255,255,0.12)"; el.style.borderColor = "rgba(255,255,255,0.28)"; el.style.color = "#fff"; el.style.transform = "translateY(-2px)"; }}
                    onMouseLeave={e => { const el = e.currentTarget; el.style.background = "rgba(255,255,255,0.05)"; el.style.borderColor = "rgba(255,255,255,0.10)"; el.style.color = "rgba(255,255,255,0.45)"; el.style.transform = "translateY(0)"; }}
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div>
              <h4 style={{ fontSize: 10, fontWeight: 800, color: "#fff", textTransform: "uppercase",
                letterSpacing: ".20em", marginBottom: 20, fontFamily: "monospace" }}>Navigate</h4>
              {NAV_LINKS.map(l => <FooterLink key={l.label} href={l.href}>{l.label}</FooterLink>)}
            </div>

            {/* Services */}
            <div>
              <h4 style={{ fontSize: 10, fontWeight: 800, color: "#fff", textTransform: "uppercase",
                letterSpacing: ".20em", marginBottom: 20, fontFamily: "monospace" }}>Services</h4>
              {SERVICES.map(s => <FooterLink key={s} href="#services">{s}</FooterLink>)}
            </div>

            {/* Newsletter */}
            <div>
              <h4 style={{ fontSize: 10, fontWeight: 800, color: "#fff", textTransform: "uppercase",
                letterSpacing: ".20em", marginBottom: 14, fontFamily: "monospace" }}>Stay Updated</h4>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.40)", lineHeight: 1.7,
                marginBottom: 18, fontFamily: "var(--font-inter)" }}>
                Tech insights & company news — no spam, ever.
              </p>

              {subbed ? (
                <div style={{
                  padding: "14px 16px", borderRadius: 8,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  fontSize: 12, color: "rgba(255,255,255,0.70)",
                  fontFamily: "var(--font-inter)", lineHeight: 1.6,
                }}>
                  ✓ You&apos;re subscribed. Thanks!
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    style={{ width: "100%", background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.12)", borderRadius: 7,
                      padding: "11px 14px", fontSize: 12, color: "#fff",
                      outline: "none", fontFamily: "var(--font-inter)",
                      transition: "border-color .3s", boxSizing: "border-box" }}
                    onFocus={e => (e.target.style.borderColor = "rgba(255,255,255,0.35)")}
                    onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.12)")}
                  />
                  <button
                    onClick={() => { if (email.includes("@")) setSubbed(true); }}
                    style={{ width: "100%", padding: "11px", borderRadius: 7, cursor: "pointer",
                      background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.18)",
                      color: "#fff", fontSize: 11, fontWeight: 800, letterSpacing: ".14em",
                      textTransform: "uppercase", fontFamily: "var(--font-outfit)",
                      transition: "background .3s, border-color .3s, box-shadow .3s" }}
                    onMouseEnter={e => { const el = e.currentTarget; el.style.background = "rgba(255,255,255,0.18)"; el.style.borderColor = "rgba(255,255,255,0.32)"; el.style.boxShadow = "0 0 20px rgba(255,255,255,0.08)"; }}
                    onMouseLeave={e => { const el = e.currentTarget; el.style.background = "rgba(255,255,255,0.10)"; el.style.borderColor = "rgba(255,255,255,0.18)"; el.style.boxShadow = "none"; }}
                  >
                    Subscribe →
                  </button>
                </div>
              )}

              {/* Badge */}
              <div style={{
                marginTop: 28, padding: "14px 16px", borderRadius: 8,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".14em",
                  textTransform: "uppercase", color: "rgba(255,255,255,0.28)",
                  fontFamily: "monospace", marginBottom: 6 }}>
                  Niolla Corp · v2.0
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.42)",
                  fontFamily: "var(--font-inter)", lineHeight: 1.6 }}>
                  Engineering software that outlasts trends and scales with your ambition.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="foot-bottom" style={{
          borderTop: "1px solid rgba(255,255,255,0.07)",
          padding: "22px clamp(24px,5vw,80px)",
          maxWidth: "var(--max-w,1400px)", margin: "0 auto",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: 12,
        }}>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.28)",
            fontFamily: "var(--font-inter)", margin: 0 }}>
            © 2025 NIOLLA Pvt Ltd. All rights reserved. Built in Sri Lanka 🇱🇰
          </p>
          <div style={{ display: "flex", gap: 24 }}>
            {["Privacy Policy", "Terms of Service"].map(label => (
              <a key={label} href="#"
                style={{ fontSize: 11, color: "rgba(255,255,255,0.28)",
                  textDecoration: "none", fontFamily: "var(--font-inter)",
                  transition: "color .25s" }}
                onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,255,255,0.70)")}
                onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.28)")}
              >
                {label}
              </a>
            ))}
          </div>
        </div>

      </div>

      <style>{`
        @media(max-width:1100px){.foot-grid{grid-template-columns:1fr 1fr!important}}
        @media(max-width:640px) {.foot-grid{grid-template-columns:1fr!important}}
        @media(max-width:520px) {
          .foot-cta-btn{width:100%!important;justify-content:center!important}
          .foot-bottom{flex-direction:column!important;gap:8px!important;text-align:center}
        }
      `}</style>
    </footer>
  );
}
