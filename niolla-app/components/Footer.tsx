"use client";
import Image from "next/image";

const services = ["ERP Systems","POS Solutions","Mobile Apps","Cloud Architecture","CRM & Analytics","FinTech Solutions"];
const company  = ["About Us","Portfolio","How We Work","Tech Stack","Contact","Careers"];
const socials  = [
  { label:"LinkedIn",  href:"#", icon:"in" },
  { label:"GitHub",    href:"#", icon:"gh" },
  { label:"Twitter",   href:"#", icon:"tw" },
  { label:"Instagram", href:"#", icon:"ig" },
];

export default function Footer() {
  return (
    <footer style={{ background:"#05101E", padding:"80px 60px 40px",
      borderTop:"1px solid var(--border)", position:"relative", zIndex:1 }}>
      <div style={{ maxWidth:1160, margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1fr", gap:52, marginBottom:56 }} className="foot-grid">

          {/* Brand */}
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
              <Image src="/logo.png" alt="NIOLLA" width={36} height={36}
                style={{ filter:"invert(1) sepia(1) saturate(3) hue-rotate(120deg)" }} />
              <span style={{ fontFamily:"var(--font-outfit)", fontSize:20, fontWeight:900,
                color:"var(--t1)", letterSpacing:-1 }}>NIOLLA</span>
            </div>
            <p style={{ fontSize:13, color:"var(--t3)", lineHeight:1.75, maxWidth:260, marginBottom:22 }}>
              Sri Lanka&apos;s next-generation software engineering company. Custom ERP, POS, CRM, and Mobile solutions
              that transform businesses.
            </p>
            <div style={{ display:"flex", gap:10 }}>
              {socials.map(s => (
                <a key={s.label} href={s.href} aria-label={s.label}
                  style={{ width:38, height:38, background:"var(--bg2)",
                    border:"1px solid var(--border)", borderRadius:7,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    color:"var(--t3)", textDecoration:"none", fontSize:11, fontWeight:700,
                    transition:"all .3s", fontFamily:"monospace" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--accent)"; (e.currentTarget as HTMLAnchorElement).style.color = "var(--accent)"; (e.currentTarget as HTMLAnchorElement).style.background = "rgba(255,255,255,0.07)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLAnchorElement).style.color = "var(--t3)"; (e.currentTarget as HTMLAnchorElement).style.background = "var(--bg2)"; }}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 style={{ fontSize:11, fontWeight:700, color:"var(--t1)", textTransform:"uppercase",
              letterSpacing:2, marginBottom:18 }}>Services</h4>
            <ul style={{ listStyle:"none", padding:0, margin:0 }}>
              {services.map(s => (
                <li key={s} style={{ marginBottom:10 }}>
                  <a href="#services" style={{ fontSize:13, color:"var(--t3)", textDecoration:"none", transition:"color .3s" }}
                    onMouseEnter={e => ((e.target as HTMLElement).style.color = "var(--accent)")}
                    onMouseLeave={e => ((e.target as HTMLElement).style.color = "var(--t3)")}>{s}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 style={{ fontSize:11, fontWeight:700, color:"var(--t1)", textTransform:"uppercase",
              letterSpacing:2, marginBottom:18 }}>Company</h4>
            <ul style={{ listStyle:"none", padding:0, margin:0 }}>
              {company.map(c => (
                <li key={c} style={{ marginBottom:10 }}>
                  <a href="#" style={{ fontSize:13, color:"var(--t3)", textDecoration:"none", transition:"color .3s" }}
                    onMouseEnter={e => ((e.target as HTMLElement).style.color = "var(--accent)")}
                    onMouseLeave={e => ((e.target as HTMLElement).style.color = "var(--t3)")}>{c}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 style={{ fontSize:11, fontWeight:700, color:"var(--t1)", textTransform:"uppercase",
              letterSpacing:2, marginBottom:14 }}>Newsletter</h4>
            <p style={{ fontSize:12, color:"var(--t3)", lineHeight:1.65, marginBottom:14 }}>
              Tech insights and company updates — no spam.
            </p>
            <div style={{ display:"flex", gap:8 }}>
              <input type="email" placeholder="your@email.com"
                style={{ flex:1, background:"var(--bg2)", border:"1px solid var(--border)",
                  borderRadius:6, padding:"10px 12px", fontSize:12, color:"var(--t1)",
                  outline:"none", fontFamily:"var(--font-inter)",
                  transition:"border-color .3s" }}
                onFocus={e => (e.target as HTMLInputElement).style.borderColor = "var(--accent)"}
                onBlur={e => (e.target as HTMLInputElement).style.borderColor = "var(--border)"}
              />
              <button
                style={{ background:"var(--accent)", color:"var(--bg)", border:"none",
                  borderRadius:6, padding:"10px 14px", cursor:"none", fontSize:12,
                  fontWeight:700, fontFamily:"var(--font-inter)", whiteSpace:"nowrap",
                  transition:"box-shadow .3s" }}
                onMouseEnter={e => ((e.target as HTMLElement).style.boxShadow = "0 0 18px rgba(255,255,255,0.3)")}
                onMouseLeave={e => ((e.target as HTMLElement).style.boxShadow = "none")}
              >
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
          paddingTop:28, borderTop:"1px solid var(--border)", flexWrap:"wrap", gap:12 }}>
          <p style={{ fontSize:12, color:"var(--t3)" }}>
            © 2024 NIOLLA Software Engineering. All rights reserved. Built in Sri Lanka 🇱🇰
          </p>
          <p style={{ fontSize:12, color:"var(--t3)" }}>
            <a href="#" style={{ color:"var(--accent)", textDecoration:"none" }}>Privacy Policy</a>
            {" · "}
            <a href="#" style={{ color:"var(--accent)", textDecoration:"none" }}>Terms of Service</a>
          </p>
        </div>
      </div>
      <style>{`@media(max-width:1024px){.foot-grid{grid-template-columns:1fr 1fr!important;gap:36px!important}}@media(max-width:640px){.foot-grid{grid-template-columns:1fr!important}}`}</style>
    </footer>
  );
}
