"use client";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";

const NetworkSphere = dynamic(() => import("./NetworkSphere"), { ssr: false });

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.8, delay, ease: "easeOut" as const } },
});

const lineVariant = {
  initial: { y: "100%", opacity: 0 },
  animate: (i: number) => ({
    y: 0, opacity: 1,
    transition: { duration: 0.9, delay: 0.3 + i * 0.18, ease: "easeOut" as const },
  }),
};

export default function Hero() {
  const scroll = (id: string) =>
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <section
      id="hero"
      style={{
        position: "relative", minHeight: "100vh",
        display: "flex", alignItems: "center",
        padding: "130px 60px 80px",
        overflow: "hidden",
      }}
    >
      {/* 3D sphere — right half */}
      <div style={{
        position: "absolute", top: 0, right: 0,
        width: "55%", height: "100%", zIndex: 0, opacity: 0.9,
      }}>
        <NetworkSphere />
      </div>

      {/* Gradient fade so text is readable */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 1,
        background: "linear-gradient(90deg, var(--bg) 45%, transparent 75%)",
        pointerEvents: "none",
      }} />

      {/* Glow orbs */}
      <div style={{ position:"absolute", width:500, height:500, borderRadius:"50%",
        background:"radial-gradient(circle,rgba(100,255,218,0.055) 0%,transparent 70%)",
        top:"-8%", right:"20%", zIndex:0, pointerEvents:"none",
        animation:"glowF 9s ease-in-out infinite" }} />
      <div style={{ position:"absolute", width:380, height:380, borderRadius:"50%",
        background:"radial-gradient(circle,rgba(121,40,202,0.06) 0%,transparent 70%)",
        bottom:"5%", left:"-4%", zIndex:0, pointerEvents:"none",
        animation:"glowF 11s 2s ease-in-out infinite reverse" }} />

      {/* Content */}
      <div style={{ position: "relative", zIndex: 2, maxWidth: 720 }}>
        {/* Badge */}
        <motion.div {...fadeUp(0.1)}
          style={{
            display:"inline-flex", alignItems:"center", gap:8,
            background:"rgba(100,255,218,0.07)", border:"1px solid var(--border)",
            borderRadius:30, padding:"8px 18px", marginBottom:32,
          }}
        >
          <span style={{ width:6, height:6, borderRadius:"50%", background:"var(--accent)",
            animation:"blink 2s ease-in-out infinite" }} />
          <span style={{ fontSize:11, fontWeight:700, color:"var(--accent)",
            letterSpacing:2, textTransform:"uppercase" }}>
            Sri Lanka&apos;s Next-Gen Software Studio
          </span>
        </motion.div>

        {/* Title */}
        <h1 style={{ fontFamily:"var(--font-outfit)", fontSize:"clamp(44px,6.5vw,82px)",
          fontWeight:900, color:"var(--t1)", lineHeight:1.05, letterSpacing:-3,
          marginBottom:28 }}>
          {["Transforming", "Businesses with", "Next-Gen Software"].map((line, i) => (
            <span key={line} style={{ display:"block", overflow:"hidden" }}>
              <motion.span
                custom={i}
                variants={lineVariant}
                initial="initial"
                animate="animate"
                style={{ display:"block", color: i === 2 ? "var(--accent)" : "var(--t1)" }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        {/* Subtitle */}
        <motion.p {...fadeUp(0.75)}
          style={{ fontSize:17, color:"var(--t3)", maxWidth:560, lineHeight:1.75, marginBottom:48 }}
        >
          Custom ERP, CRM, and Mobile Apps that automate your business and drive real growth.
          Built for Finance, Retail &amp; Insurance — engineered to scale without limits.
        </motion.p>

        {/* CTAs */}
        <motion.div {...fadeUp(1.0)} style={{ display:"flex", gap:18, flexWrap:"wrap" }}>
          <button
            onClick={() => scroll("#services")}
            style={{
              display:"inline-flex", alignItems:"center", gap:10,
              background:"var(--accent)", color:"var(--bg)",
              padding:"15px 32px", borderRadius:6, fontSize:13, fontWeight:700,
              border:"2px solid var(--accent)", cursor:"none",
              transition:"all .3s cubic-bezier(0.645,0.045,0.355,1)",
              letterSpacing:.5,
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 36px var(--aglow)"; (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-3px)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = "none"; (e.currentTarget as HTMLButtonElement).style.transform = "none"; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            Explore Our Solutions
          </button>
          <button
            onClick={() => scroll("#contact")}
            style={{
              display:"inline-flex", alignItems:"center", gap:10,
              background:"transparent", color:"var(--t1)",
              padding:"15px 32px", borderRadius:6, fontSize:13, fontWeight:600,
              border:"1px solid rgba(255,255,255,0.18)", cursor:"none",
              transition:"all .3s",
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--accent)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--accent)"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(100,255,218,0.07)"; (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-3px)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.18)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--t1)"; (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.transform = "none"; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            Get a Free Quote
          </button>
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 1.8 } }}
        style={{
          position:"absolute", bottom:40, left:60,
          display:"flex", alignItems:"center", gap:12,
          fontSize:10, letterSpacing:3, textTransform:"uppercase", color:"var(--t3)",
        }}
      >
        <div style={{ width:36, height:1, background:"var(--accent)", position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", inset:0, background:"var(--t1)", animation:"lineA 2s ease infinite" }} />
        </div>
        Scroll
      </motion.div>

      <style>{`
        @keyframes blink { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(.7)} }
        @keyframes glowF { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(16px,-16px) scale(1.08)} }
        @keyframes lineA { 0%{left:-100%} 100%{left:100%} }
        @media(max-width:768px){
          #hero { padding:100px 24px 60px !important; }
          #hero > div:first-of-type { width:100% !important; opacity:.3 !important; }
        }
      `}</style>
    </section>
  );
}
