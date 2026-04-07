"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

const links = [
  { href: "#hero",      label: "Home" },
  { href: "#services",  label: "Services" },
  { href: "#portfolio", label: "Portfolio" },
  { href: "#about",     label: "About" },
];

export default function Navbar() {
  const [stuck,  setStuck]  = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 70);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobile(false);
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <motion.nav
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
          padding: stuck ? "14px 60px" : "22px 60px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: stuck ? "rgba(10,25,47,0.9)" : "transparent",
          backdropFilter: stuck ? "blur(24px)" : "none",
          WebkitBackdropFilter: stuck ? "blur(24px)" : "none",
          borderBottom: stuck ? "1px solid var(--border)" : "1px solid transparent",
          boxShadow: stuck ? "0 4px 40px rgba(0,0,0,0.3)" : "none",
          transition: "all 0.4s cubic-bezier(0.645,0.045,0.355,1)",
        }}
      >
        {/* Logo */}
        <button onClick={() => scrollTo("#hero")} style={{ background: "none", border: "none", cursor: "none", display: "flex", alignItems: "center", gap: 10 }}>
          <Image src="/logo.png" alt="NIOLLA" width={34} height={34} style={{ filter: "invert(1) sepia(1) saturate(3) hue-rotate(120deg)" }} />
          <span style={{ fontFamily: "var(--font-outfit)", fontSize: 20, fontWeight: 900, color: "var(--t1)", letterSpacing: -1 }}>
            NIOLLA
          </span>
        </button>

        {/* Desktop links */}
        <ul style={{ listStyle: "none", display: "flex", gap: 28, alignItems: "center", margin: 0, padding: 0 }} className="hidden md:flex">
          {links.map(l => (
            <li key={l.href}>
              <button
                onClick={() => scrollTo(l.href)}
                style={{ background: "none", border: "none", cursor: "none", fontSize: 12, fontWeight: 600,
                  letterSpacing: 1.5, textTransform: "uppercase", color: "var(--t3)",
                  transition: "color .3s", padding: "4px 0", position: "relative" }}
                className="nav-link"
              >
                {l.label}
              </button>
            </li>
          ))}
          <li>
            <button
              onClick={() => scrollTo("#contact")}
              style={{ border: "1px solid var(--accent)", color: "var(--accent)", background: "transparent",
                padding: "10px 20px", borderRadius: 6, fontSize: 12, fontWeight: 700, letterSpacing: 1,
                cursor: "none", transition: "all .3s" }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--adim)"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 20px var(--aglow)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "none"; }}
            >
              Get a Quote
            </button>
          </li>
        </ul>

        {/* Hamburger */}
        <button
          className="flex md:hidden flex-col gap-[5px] cursor-none bg-transparent border-0 p-1"
          onClick={() => setMobile(!mobile)}
          aria-label="Menu"
        >
          <span style={{ display: "block", width: 24, height: 2, background: "var(--t1)", transition: "all .3s",
            transform: mobile ? "rotate(45deg) translate(5px,5px)" : "none" }} />
          <span style={{ display: "block", width: 24, height: 2, background: "var(--t1)", transition: "all .3s",
            opacity: mobile ? 0 : 1 }} />
          <span style={{ display: "block", width: 24, height: 2, background: "var(--t1)", transition: "all .3s",
            transform: mobile ? "rotate(-45deg) translate(5px,-5px)" : "none" }} />
        </button>
      </motion.nav>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            key="mob"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease: [0.645, 0.045, 0.355, 1] }}
            style={{ position: "fixed", inset: 0, background: "var(--bg)", zIndex: 999,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36 }}
          >
            {[...links, { href: "#contact", label: "Contact" }].map(l => (
              <button key={l.href} onClick={() => scrollTo(l.href)}
                style={{ background: "none", border: "none", cursor: "none",
                  fontFamily: "var(--font-outfit)", fontSize: 32, fontWeight: 800,
                  color: "var(--t1)", transition: "color .3s" }}
                onMouseEnter={e => ((e.target as HTMLElement).style.color = "var(--accent)")}
                onMouseLeave={e => ((e.target as HTMLElement).style.color = "var(--t1)")}
              >
                {l.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .nav-link:hover { color: var(--accent) !important; }
        .nav-link::after { content:''; position:absolute; bottom:-3px; left:0; width:0; height:1px; background:var(--accent); transition:width .3s; }
        .nav-link:hover::after { width:100%; }
        @media(max-width:768px){ nav { padding:16px 24px !important; } }
      `}</style>
    </>
  );
}
