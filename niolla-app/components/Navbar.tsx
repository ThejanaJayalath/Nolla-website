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
        {/* text flip container */}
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
  const lastY  = useRef(0);
  const lenis  = useLenis();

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

  const scrollTo = (id: string) => {
    setMobile(false);
    if (lenis) {
      lenis.scrollTo(id, { offset: -80, duration: 1.4 });
    } else {
      document.querySelector(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      {/* ── Desktop nav ─────────────────────────────────────────────────── */}
      <motion.nav
        animate={{ y: hidden ? "-110%" : "0%" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position:"fixed", top:0, left:0, right:0, zIndex:1000,
          display:"flex", alignItems:"center", justifyContent:"space-between",
          padding: scrolled ? "0 clamp(20px,4vw,60px)" : "0 clamp(20px,4vw,60px)",
          height: scrolled ? 60 : 80,
          background: scrolled ? "rgba(8,8,8,0.92)" : "transparent",
          backdropFilter: scrolled ? "blur(28px) saturate(160%)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(28px) saturate(160%)" : "none",
          borderBottom: scrolled ? "1px solid rgba(255,255,255,0.07)" : "1px solid transparent",
          transition:"height .5s var(--ease), background .5s var(--ease), border-color .5s var(--ease)",
        }}
      >
        {/* Logo */}
        <button
          onClick={() => scrollTo("#hero")}
          style={{
            background:"none", border:"none", cursor:"none",
            display:"flex", alignItems:"center",
            gap: scrolled ? 0 : 10,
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
            maxWidth: scrolled ? "0px" : "200px",
            opacity: scrolled ? 0 : 1,
            overflow:"hidden", whiteSpace:"nowrap",
            transition:"max-width .5s var(--ease), opacity .35s var(--ease), margin .5s var(--ease)",
            marginLeft: scrolled ? 0 : undefined,
          }}>
            NIOLLA
          </span>
        </button>

        {/* Desktop links */}
        <ul className="hidden md:flex" style={{
          listStyle:"none", display:"flex", gap:4, alignItems:"center",
          margin:0, padding:0,
        }}>
          {links.map(l => (
            <NavLink key={l.href} label={l.label} onClick={() => scrollTo(l.href)} />
          ))}

          {/* CTA */}
          <li style={{ marginLeft: 12 }}>
            <NavCTA onClick={() => scrollTo("#contact")} />
          </li>
        </ul>

        {/* Hamburger */}
        <button
          className="flex md:hidden flex-col gap-[5px] cursor-none bg-transparent border-0 p-2"
          onClick={() => setMobile(!mobile)}
          aria-label="Toggle menu"
        >
          {[0,1,2].map(i => (
            <span key={i} style={{
              display:"block", width:22, height:1.5,
              background:"var(--t1)",
              transition:"all .35s var(--ease)",
              transform:
                i===0 && mobile ? "rotate(45deg) translate(4.5px, 4.5px)" :
                i===2 && mobile ? "rotate(-45deg) translate(4.5px,-4.5px)" : "none",
              opacity: i===1 && mobile ? 0 : 1,
            }}/>
          ))}
        </button>
      </motion.nav>

      {/* ── Mobile overlay ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            key="mob"
            initial={{ clipPath:"inset(0 0 100% 0)" }}
            animate={{ clipPath:"inset(0 0 0% 0)" }}
            exit={{ clipPath:"inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position:"fixed", inset:0,
              background:"var(--bg)",
              zIndex:999, display:"flex",
              flexDirection:"column", alignItems:"center", justifyContent:"center",
              gap:0,
            }}
          >
            {/* top border line */}
            <div style={{ position:"absolute", top:0, left:0, right:0, height:1, background:"var(--border)" }}/>

            {[...links, { href:"#contact", label:"Contact" }].map((l, i) => (
              <motion.button
                key={l.href}
                initial={{ opacity:0, y:24 }}
                animate={{ opacity:1, y:0, transition:{ delay: i * 0.08 + 0.15, duration:0.6, ease:[0.16,1,0.3,1] } }}
                onClick={() => scrollTo(l.href)}
                style={{
                  background:"none", border:"none", cursor:"none",
                  fontFamily:"var(--font-outfit)",
                  fontSize:"clamp(28px,8vw,44px)", fontWeight:900,
                  color:"var(--t1)", letterSpacing:-1,
                  padding:"12px 0",
                  width:"100%", textAlign:"center",
                  borderBottom:"1px solid rgba(255,255,255,0.04)",
                  transition:"color .3s",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "var(--accent)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "var(--t1)"; }}
              >
                {l.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Shared styles ───────────────────────────────────────────────── */}
      <style>{`
        /* text flip */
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

        @media (max-width: 768px) { nav { padding: 0 20px !important; } }
        @media (hover: none) {
          /* Restore tap cursors on touch devices */
          nav button, nav a { cursor: pointer !important; }
        }
      `}</style>
    </>
  );
}

/* ── CTA button ─────────────────────────────────────────────────────────── */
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
