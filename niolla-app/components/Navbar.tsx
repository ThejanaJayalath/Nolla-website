"use client";
import { useState, useEffect, useRef } from "react";
import ThemeToggle from "./ThemeToggle";
import { QUOTE_URL, NEXA_URL } from "@/lib/links";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useLenis } from "./LenisProvider";

const links = [
  { href: "#hero",      label: "Home" },
  { href: "#services",  label: "Services" },
  { href: "#portfolio", label: "Portfolio" },
  { href: "#about",     label: "About" },
  { href: "#contact",   label: "Contact" },
];

/* ── Corner Bracket component ────────────────────────────────────────────── */
function CornerBrackets({ visible }: { visible: boolean }) {
  const s: React.CSSProperties = {
    position:"absolute", width:7, height:7,
    opacity: visible ? 1 : 0,
    transition:"opacity .3s var(--ease)",
    color:"var(--accent)", pointerEvents:"none",
  };
  const svg = (
    <svg width="7" height="7" viewBox="0 0 10 10" fill="none">
      <path d="M0.5 0.2v9.3M0.2 0.5h9.3" stroke="currentColor" strokeWidth="1.2"/>
    </svg>
  );
  return (
    <>
      <span style={{ ...s, top:0, left:0 }}>{svg}</span>
      <span style={{ ...s, top:0, right:0, transform:"scaleX(-1)" }}>{svg}</span>
      <span style={{ ...s, bottom:0, left:0, transform:"scaleY(-1)" }}>{svg}</span>
      <span style={{ ...s, bottom:0, right:0, transform:"scale(-1,-1)" }}>{svg}</span>
    </>
  );
}

/* ── Nav link with text-flip + corner accents ────────────────────────────── */
function NavLink({ label, onClick }: { label: string; onClick: () => void }) {
  const [hov, setHov] = useState(false);
  return (
    <li style={{ position:"relative" }}>
      <button
        onClick={onClick}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          background:"none", border:"none", cursor:"none",
          padding:"8px 16px",
          fontSize:11, fontWeight:700, letterSpacing:"0.12em",
          textTransform:"uppercase", position:"relative",
        }}
      >
        <CornerBrackets visible={hov} />
        <span style={{ display:"block", height:"1.2em", overflow:"hidden", position:"relative" }}>
          <span className={`nf-a${hov ? " hov" : ""}`}>{label}</span>
          <span className={`nf-b${hov ? " hov" : ""}`}>{label}</span>
        </span>
      </button>
    </li>
  );
}

/* ── Main Navbar ─────────────────────────────────────────────────────────── */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden,   setHidden]   = useState(false);
  const [mobile,   setMobile]   = useState(false);
  const lastY = useRef(0);
  const lenis = useLenis();

  useEffect(() => {
    const THRESHOLD = 60;
    const onScroll = () => {
      const y     = window.scrollY;
      const delta = y - lastY.current;
      const vh    = window.innerHeight;

      setScrolled(y > 80);

      if (y > vh) {
        if (delta >  THRESHOLD) setHidden(true);
        if (delta < -THRESHOLD) setHidden(false);
      } else {
        setHidden(false);
      }

      if (Math.abs(delta) > THRESHOLD) lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Lock body scroll when mobile menu is open */
  useEffect(() => {
    /* only touch the Y axis — the X axis is clipped inline in layout.tsx and
       clearing the `overflow` shorthand would wipe that and break sticky */
    document.body.style.overflowY = mobile ? "hidden" : "";
    return () => { document.body.style.overflowY = ""; };
  }, [mobile]);

  const scrollTo = (id: string) => {
    setMobile(false);
    setTimeout(() => {
      if (lenis) {
        lenis.scrollTo(id, { offset: -80, duration: 1.4 });
      } else {
        document.querySelector(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, mobile ? 400 : 0);
  };

  return (
    <>
      {/* ── Top bar (shared desktop + mobile) ───────────────────────────── */}
      <motion.nav
        animate={{ y: hidden && !mobile ? "-110%" : "0%" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position:"fixed", top:0, left:0, right:0, zIndex:1001,
          display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"0 clamp(20px,4vw,60px)",
          height: scrolled ? 60 : 80,
          background: scrolled || mobile ? "rgba(8,8,8,0.96)" : "transparent",
          backdropFilter: scrolled || mobile ? "blur(28px) saturate(160%)" : "none",
          WebkitBackdropFilter: scrolled || mobile ? "blur(28px) saturate(160%)" : "none",
          borderBottom: scrolled ? "1px solid rgba(255,255,255,0.07)" : "1px solid transparent",
          transition:"height .5s var(--ease), background .5s var(--ease), border-color .5s var(--ease)",
        }}
      >
        {/* Logo */}
        <button
          onClick={() => scrollTo("#hero")}
          style={{
            background:"none", border:"none", cursor:"pointer",
            display:"flex", alignItems:"center",
            gap: scrolled && !mobile ? 0 : 10,
            overflow:"hidden",
          }}
        >
          <Image
            src="/logo.png" alt="NIOLLA" width={32} height={32}
            style={{ filter:"brightness(0) invert(1)", flexShrink:0 }}
          />
          <span style={{
            fontFamily:"var(--font-outfit)", fontSize:18, fontWeight:900,
            color:"var(--t1)", letterSpacing:-0.5,
            maxWidth: scrolled && !mobile ? "0px" : "200px",
            opacity: scrolled && !mobile ? 0 : 1,
            overflow:"hidden", whiteSpace:"nowrap",
            transition:"max-width .5s var(--ease), opacity .35s var(--ease)",
          }}>
            NIOLLA
          </span>
        </button>

        {/* Desktop links — NOTE: no inline display property so Tailwind hidden/flex works */}
        <ul className="hidden md:flex" style={{
          listStyle:"none", gap:4, alignItems:"center",
          margin:0, padding:0,
        }}>
          {links.slice(0, 4).map(l => (
            <NavLink key={l.href} label={l.label} onClick={() => scrollTo(l.href)} />
          ))}
          <li style={{ marginLeft: 12 }}>
            <a href={NEXA_URL} target="_blank" rel="noopener noreferrer" className="nav-login" style={{ cursor: "none" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>
              NEXA Login
            </a>
          </li>
          <li style={{ marginLeft: 8 }}>
            <NavCTA onClick={() => window.open(QUOTE_URL, "_blank", "noopener")} />
          </li>
          <li style={{ marginLeft: 6, display: "flex" }}><ThemeToggle /></li>
        </ul>

        {/* Theme + hamburger — mobile only */}
        <div className="flex md:hidden" style={{ alignItems: "center", gap: 10, zIndex: 1002 }}>
        <ThemeToggle size={36} />
        <button
          className="flex"
          onClick={() => setMobile(!mobile)}
          aria-label={mobile ? "Close menu" : "Open menu"}
          style={{
            background:"none", border:"none", cursor:"pointer",
            padding:"10px 4px", display:"flex", flexDirection:"column",
            alignItems:"center", justifyContent:"center", gap:5,
            zIndex:1002,
          }}
        >
          {[0,1,2].map(i => (
            <span key={i} style={{
              display:"block", width:24, height:1.5,
              background:"var(--t1)", borderRadius:2,
              transition:"all .4s var(--ease)",
              transform:
                i===0 && mobile ? "rotate(45deg) translate(4.5px, 4.8px)" :
                i===2 && mobile ? "rotate(-45deg) translate(4.5px,-4.8px)" : "none",
              opacity: i===1 && mobile ? 0 : 1,
              transformOrigin: "center",
            }}/>
          ))}
        </button>
        </div>
      </motion.nav>

      {/* ── Mobile side drawer ─────────────────────────────────────────── */}
      <AnimatePresence>
        {mobile && (
          <>
            <motion.div
              key="scrim"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              onClick={() => setMobile(false)}
              style={{ position: "fixed", inset: 0, zIndex: 999, background: "rgba(3,4,8,0.62)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
            />
            <motion.aside
              key="drawer"
              initial={{ x: "104%", rotateY: -18, opacity: 0.6 }}
              animate={{ x: 0, rotateY: 0, opacity: 1 }}
              exit={{ x: "104%", rotateY: -12, opacity: 0.4 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: "fixed", top: 0, right: 0, bottom: 0, zIndex: 1000,
                width: "min(86vw, 380px)", transformPerspective: 1200, transformOrigin: "100% 50%",
                display: "flex", flexDirection: "column", overflow: "hidden",
                background: "linear-gradient(165deg, rgba(20,24,38,0.94), rgba(7,8,14,0.97))",
                backdropFilter: "blur(26px) saturate(150%)", WebkitBackdropFilter: "blur(26px) saturate(150%)",
                borderLeft: "1px solid rgba(160,190,255,0.18)",
                boxShadow: "-30px 0 90px rgba(0,0,0,0.7), inset 1px 0 0 rgba(255,255,255,0.06)",
                borderRadius: "28px 0 0 28px",
              }}
            >
              {/* aurora glows */}
              <div style={{ position: "absolute", top: -90, right: -90, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(110,160,255,0.28), transparent 65%)", pointerEvents: "none" }} />
              <div style={{ position: "absolute", bottom: -110, left: -80, width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle, rgba(170,120,255,0.2), transparent 65%)", pointerEvents: "none" }} />
              <div style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "26px 26px", maskImage: "linear-gradient(to bottom, #000, transparent 70%)", WebkitMaskImage: "linear-gradient(to bottom, #000, transparent 70%)" }} />

              {/* header */}
              <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "92px 22px 8px" }}>
                <span style={{ fontFamily: "var(--font-outfit)", fontWeight: 900, letterSpacing: ".28em", fontSize: 13, color: "var(--t1)" }}>MENU</span>
                <button
                  onClick={() => setMobile(false)} aria-label="Close menu"
                  style={{ width: 38, height: 38, borderRadius: "50%", cursor: "pointer", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.16)", color: "var(--t1)", display: "grid", placeItems: "center", fontSize: 18, lineHeight: 1 }}
                >✕</button>
              </div>

              {/* links */}
              <nav style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "6px 18px", gap: 6 }}>
                {links.map((l, i) => (
                  <motion.button
                    key={l.href}
                    initial={{ opacity: 0, x: 46 }}
                    animate={{ opacity: 1, x: 0, transition: { delay: 0.18 + i * 0.07, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
                    exit={{ opacity: 0, x: 24, transition: { duration: 0.2 } }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => scrollTo(l.href)}
                    className="drawer-link"
                    style={{
                      display: "flex", alignItems: "center", gap: 14, width: "100%", textAlign: "left", cursor: "pointer",
                      padding: "14px 16px", borderRadius: 16, background: "rgba(255,255,255,0.035)",
                      border: "1px solid rgba(255,255,255,0.07)", color: "var(--t1)",
                      fontFamily: "var(--font-outfit)", fontSize: 22, fontWeight: 800, letterSpacing: -0.5,
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: ".16em", color: "rgba(140,190,255,0.9)", minWidth: 22 }}>0{i + 1}</span>
                    <span style={{ flex: 1 }}>{l.label}</span>
                    <span className="drawer-arrow" style={{ opacity: 0.4 }}>→</span>
                  </motion.button>
                ))}
              </nav>

              {/* CTA + contact */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.2 + links.length * 0.07, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
                style={{ position: "relative", padding: "10px 22px 24px" }}
              >
                <a
                  href={NEXA_URL} target="_blank" rel="noopener noreferrer"
                  style={{
                    display: "block", textAlign: "center", textDecoration: "none", width: "100%", padding: "14px", marginBottom: 10, borderRadius: 16,
                    border: "1px solid rgba(160,200,255,.4)", color: "#cfe3ff", background: "rgba(140,190,255,.08)",
                    fontFamily: "var(--font-outfit)", fontSize: 12, fontWeight: 800, letterSpacing: ".12em", textTransform: "uppercase",
                  }}
                >
                  Login to NEXA
                </a>
                <button
                  onClick={() => window.open(QUOTE_URL, "_blank", "noopener")}
                  style={{
                    width: "100%", padding: "16px", border: "none", borderRadius: 16, cursor: "pointer",
                    background: "linear-gradient(110deg,#9fd0ff,#b9a3ff 55%,#8cf0cb)", color: "#06070c",
                    fontFamily: "var(--font-outfit)", fontSize: 13, fontWeight: 900, letterSpacing: ".12em", textTransform: "uppercase",
                    boxShadow: "0 12px 40px rgba(110,160,255,0.35)", WebkitTapHighlightColor: "transparent",
                  }}
                >
                  Get a Free Quote
                </button>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
                  <a href="mailto:contact@niolla.tech" style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", textDecoration: "none", fontFamily: "monospace" }}>contact@niolla.tech</a>
                  <a href="tel:+94776651638" style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", textDecoration: "none", fontFamily: "monospace" }}>+94 77 665 1638</a>
                </div>
              </motion.div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Shared styles ───────────────────────────────────────────────── */}
      <style>{`
        /* text flip — desktop nav links */
        .nav-login{ display:inline-flex; align-items:center; gap:7px; padding:9px 16px; border-radius:4px; font-size:11px; font-weight:800; letter-spacing:.12em; text-transform:uppercase;
          color:var(--t1); border:1px solid var(--border); text-decoration:none; transition:border-color .3s, background .3s, transform .3s var(--ease); }
        .nav-login:hover{ border-color:var(--accent); background:rgba(140,190,255,.1); transform:translateY(-1px); }
        .nf-a {
          display: block; color: var(--t3);
          transition: transform .4s var(--ease), color .3s;
        }
        .nf-a.hov { transform: translateY(-100%); color: var(--accent); }
        .nf-b {
          position: absolute; inset: 0;
          display: block; color: var(--accent);
          transform: translateY(100%);
          transition: transform .4s var(--ease);
        }
        .nf-b.hov { transform: translateY(0); }

        @media (hover: none) {
          nav button, nav a { cursor: pointer !important; }
        }
        .drawer-link{ transition: background .3s, border-color .3s, transform .3s var(--ease); }
        .drawer-link:hover, .drawer-link:active{ background: rgba(140,190,255,0.12) !important; border-color: rgba(140,190,255,0.4) !important; transform: translateX(-4px); }
        .drawer-link .drawer-arrow{ transition: transform .35s var(--ease), opacity .3s; }
        .drawer-link:hover .drawer-arrow{ transform: translateX(5px); opacity: 1 !important; }
      `}</style>
    </>
  );
}

/* ── Desktop CTA button ─────────────────────────────────────────────────── */
function NavCTA({ onClick }: { onClick: () => void }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: hov ? "var(--accent)" : "transparent",
        color:      hov ? "var(--bg)"   : "var(--accent)",
        border:"1px solid var(--accent)",
        padding:"9px 20px", borderRadius:4,
        fontSize:11, fontWeight:800, letterSpacing:".12em",
        textTransform:"uppercase", cursor:"none",
        transition:"background .3s var(--ease), color .3s var(--ease), box-shadow .3s",
        boxShadow: hov ? "0 0 24px var(--aglow)" : "none",
      }}
    >
      Get a Quote
    </button>
  );
}
