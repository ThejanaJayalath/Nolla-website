"use client";
import { useState, useEffect, useRef } from "react";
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
            <NavCTA onClick={() => scrollTo("#contact")} />
          </li>
        </ul>

        {/* Hamburger — mobile only */}
        <button
          className="flex md:hidden"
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
      </motion.nav>

      {/* ── Mobile full-screen overlay ──────────────────────────────────── */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            key="mob"
            initial={{ opacity: 0, clipPath:"inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath:"inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath:"inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position:"fixed", inset:0,
              background:"rgba(6,6,6,0.98)",
              backdropFilter:"blur(20px)",
              WebkitBackdropFilter:"blur(20px)",
              zIndex:1000,
              display:"flex", flexDirection:"column",
            }}
          >
            {/* Dot-grid texture overlay (matches site background) */}
            <div style={{
              position:"absolute", inset:0, pointerEvents:"none",
              backgroundImage:"radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)",
              backgroundSize:"32px 32px",
            }}/>

            {/* Ambient glow */}
            <div style={{
              position:"absolute", width:400, height:400, borderRadius:"50%",
              background:"radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 65%)",
              top:"-10%", left:"50%", transform:"translateX(-50%)",
              pointerEvents:"none",
            }}/>

            {/* Nav links — centered vertically */}
            <div style={{
              flex:1, display:"flex", flexDirection:"column",
              alignItems:"center", justifyContent:"center",
              padding:"80px 32px 24px",
              gap:0,
            }}>
              {links.map((l, i) => (
                <motion.button
                  key={l.href}
                  initial={{ opacity:0, y:32 }}
                  animate={{ opacity:1, y:0, transition:{ delay: i * 0.07 + 0.12, duration:0.6, ease:[0.16,1,0.3,1] } }}
                  exit={{ opacity:0, y:16, transition:{ delay: 0, duration:0.25 } }}
                  onClick={() => scrollTo(l.href)}
                  style={{
                    background:"none", border:"none", cursor:"pointer",
                    fontFamily:"var(--font-outfit)",
                    fontSize:"clamp(30px,9vw,52px)", fontWeight:900,
                    color:"var(--t1)", letterSpacing:-1.5,
                    padding:"10px 0",
                    width:"100%", textAlign:"center",
                    borderBottom:"1px solid rgba(255,255,255,0.05)",
                    transition:"color .25s, letter-spacing .25s",
                    lineHeight:1.15,
                    WebkitTapHighlightColor:"transparent",
                  }}
                  onTouchStart={e => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.55)"; }}
                  onTouchEnd={e => { (e.currentTarget as HTMLElement).style.color = "var(--t1)"; }}
                >
                  {l.label}
                </motion.button>
              ))}

              {/* CTA button */}
              <motion.div
                initial={{ opacity:0, y:24 }}
                animate={{ opacity:1, y:0, transition:{ delay: links.length * 0.07 + 0.2, duration:0.6, ease:[0.16,1,0.3,1] } }}
                style={{ width:"100%", marginTop:32 }}
              >
                <button
                  onClick={() => scrollTo("#contact")}
                  style={{
                    width:"100%", padding:"16px",
                    background:"var(--accent)", color:"var(--bg)",
                    border:"none", borderRadius:8, cursor:"pointer",
                    fontFamily:"var(--font-outfit)", fontSize:13, fontWeight:900,
                    letterSpacing:"0.1em", textTransform:"uppercase",
                    WebkitTapHighlightColor:"transparent",
                  }}
                >
                  Get a Free Quote
                </button>
              </motion.div>
            </div>

            {/* Bottom contact strip */}
            <motion.div
              initial={{ opacity:0 }}
              animate={{ opacity:1, transition:{ delay:0.45, duration:0.5 } }}
              style={{
                borderTop:"1px solid rgba(255,255,255,0.07)",
                padding:"20px 32px",
                display:"flex", flexDirection:"column", gap:6,
              }}
            >
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:8 }}>
                <a href="mailto:contact@niolla.tech" style={{
                  fontSize:11, color:"rgba(255,255,255,0.38)", textDecoration:"none",
                  fontFamily:"monospace", letterSpacing:".04em",
                }}>
                  contact@niolla.tech
                </a>
                <a href="tel:+94776651638" style={{
                  fontSize:11, color:"rgba(255,255,255,0.38)", textDecoration:"none",
                  fontFamily:"monospace", letterSpacing:".04em",
                }}>
                  +94 77 665 1638
                </a>
              </div>
              <div style={{ fontSize:9, color:"rgba(255,255,255,0.18)", letterSpacing:".18em", textTransform:"uppercase", fontFamily:"monospace" }}>
                NIOLLA · Sri Lanka&apos;s Next-Gen Software Studio
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Shared styles ───────────────────────────────────────────────── */}
      <style>{`
        /* text flip — desktop nav links */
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
