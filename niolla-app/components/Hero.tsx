"use client";
import { QUOTE_URL } from "@/lib/links";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import MagneticBtn from "./MagneticBtn";
import { useLenis } from "./LenisProvider";

/* ── easing ── */
const E = [0.16, 1, 0.3, 1] as const;

/* ── title lines ── */
const titleLines = [
  { text: "Transforming",          accent: false },
  { text: "Businesses with",       accent: false },
  { text: "Next-Gen Software",     accent: true  },
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const lenis = useLenis();

  /* ── scroll-linked parallax ── */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const fadeOut  = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const scrollTo = (id: string) => {
    if (lenis) {
      lenis.scrollTo(id, { offset: -80, duration: 1.4 });
    } else {
      document.querySelector(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="hero-sec"
      style={{
        position:"relative", minHeight:"100svh",
        display:"flex", alignItems:"center",
        padding:"var(--header-h) clamp(24px,5vw,80px) 80px",
        overflow:"hidden",
      }}
    >
      {/* ── grid lines overlay ─────────────────────────────────────────── */}
      <div style={{ position:"absolute", inset:0, zIndex:0, pointerEvents:"none", overflow:"hidden" }}>
        {/* vertical lines */}
        {[20, 40, 60, 80].map(p => (
          <div key={p} style={{
            position:"absolute", top:0, bottom:0,
            left:`${p}%`, width:1,
            background:"rgba(255,255,255,0.03)",
          }}/>
        ))}
        {/* horizontal lines */}
        {[25, 50, 75].map(p => (
          <div key={p} style={{
            position:"absolute", left:0, right:0,
            top:`${p}%`, height:1,
            background:"rgba(255,255,255,0.02)",
          }}/>
        ))}
      </div>

      {/* ── gradient mask so text is readable ──────────────────────────── */}
      {/* left backing — only covers the text column, fades out by 52% */}
      <div className="hero-mask-l" style={{
        position:"absolute", inset:0, zIndex:1, pointerEvents:"none",
        background:"linear-gradient(90deg, var(--bg) 36%, rgba(8,8,8,0.6) 46%, transparent 58%)",
      }}/>
      {/* phones: logo floats above the copy, so the mask runs top → bottom */}
      <div className="hero-mask-m" style={{
        position:"absolute", inset:0, zIndex:1, pointerEvents:"none", display:"none",
        background:"linear-gradient(180deg, transparent 38%, rgba(8,8,8,0.82) 54%, var(--bg) 78%)",
      }}/>
      {/* bottom fade */}
      <div style={{
        position:"absolute", inset:0, zIndex:1, pointerEvents:"none",
        background:"linear-gradient(180deg, transparent 55%, var(--bg) 100%)",
      }}/>
      {/* top vignette */}
      <div style={{
        position:"absolute", inset:0, zIndex:1, pointerEvents:"none",
        background:"linear-gradient(180deg, rgba(8,8,8,0.4) 0%, transparent 18%)",
      }}/>

      {/* ── ambient glow orbs ──────────────────────────────────────────── */}
      <div style={{ position:"absolute", width:600, height:600, borderRadius:"50%",
        background:"radial-gradient(circle,rgba(255,255,255,0.04) 0%,transparent 65%)",
        top:"-10%", right:"15%", zIndex:0, pointerEvents:"none",
        animation:"glowFloat 10s ease-in-out infinite" }}/>
      <div style={{ position:"absolute", width:400, height:400, borderRadius:"50%",
        background:"radial-gradient(circle,rgba(255,255,255,0.03) 0%,transparent 65%)",
        bottom:"5%", left:"-4%", zIndex:0, pointerEvents:"none",
        animation:"glowFloat 13s 2s ease-in-out infinite reverse" }}/>

      {/* ── Content — scroll-parallax ──────────────────────────────────── */}
      <motion.div
        className="hero-content"
        style={{ position:"relative", zIndex:2, maxWidth:720, width:"100%", y:contentY, opacity:fadeOut }}
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity:0, y:24 }}
          animate={{ opacity:1, y:0, transition:{ duration:.8, delay:.1, ease:E } }}
          className="hero-badge"
          style={{
            display:"inline-flex", alignItems:"center", gap:8,
            background:"rgba(255,255,255,0.06)",
            border:"1px solid rgba(255,255,255,0.12)",
            borderRadius:40, padding:"7px 18px", marginBottom:36,
          }}
        >
          <span style={{
            width:6, height:6, borderRadius:"50%",
            background:"var(--accent)",
            animation:"blink 2s ease-in-out infinite",
            flexShrink:0,
          }}/>
          <span style={{ fontSize:10, fontWeight:800, color:"var(--accent)",
            letterSpacing:"0.18em", textTransform:"uppercase" }}>
            Sri Lanka&apos;s Next-Gen Software Studio
          </span>
          {/* pulse ring */}
          <span style={{ position:"absolute", width:6, height:6, borderRadius:"50%",
            border:"1px solid var(--accent)",
            animation:"pulseRing 2s ease-out infinite", left:18 }}/>
        </motion.div>

        {/* Title — line-by-line clip reveal */}
        <h1 className="hero-title" style={{
          fontFamily:"var(--font-outfit)",
          fontSize:"clamp(42px,6.5vw,84px)",
          fontWeight:900, lineHeight:1.04,
          letterSpacing:"-0.04em", marginBottom:28,
          color:"var(--t1)",
        }}>
          {titleLines.map((line, i) => (
            <span key={line.text} style={{ display:"block", overflow:"hidden" }}>
              <motion.span
                initial={{ y:"105%" }}
                animate={{ y:0, transition:{ duration:.9, delay: 0.3 + i * 0.16, ease:[0.16,1,0.3,1] } }}
                style={{
                  display:"block",
                  color: line.accent ? "var(--accent)" : "var(--t1)",
                }}
              >
                {line.text}
              </motion.span>
            </span>
          ))}
        </h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity:0, y:20 }}
          animate={{ opacity:1, y:0, transition:{ duration:.8, delay:.85, ease:E } }}
          style={{
            fontSize:"clamp(15px,1.45vw,18px)",
            color:"rgba(200,216,240,0.88)", maxWidth:500,
            lineHeight:1.85, marginBottom:48,
          }}
        >
          Custom software, POS systems, e-commerce platforms and enterprise
          solutions — designed and built in Sri Lanka. We inspire digital
          journeys for finance, insurance, retail and beyond.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity:0, y:20 }}
          animate={{ opacity:1, y:0, transition:{ duration:.8, delay:1.05, ease:E } }}
          className="hero-ctas"
          style={{ display:"flex", gap:12, flexWrap:"wrap" }}
        >
          <MagneticBtn strength={0.3}>
            <HeroButton
              primary
              onClick={() => scrollTo("#services")}
              label="Explore Solutions"
              icon={<ArrowRight />}
            />
          </MagneticBtn>
          <MagneticBtn strength={0.3}>
            <HeroButton
              onClick={() => window.open(QUOTE_URL, "_blank", "noopener")}
              label="Get a Free Quote"
              icon={<ChatIcon />}
            />
          </MagneticBtn>
        </motion.div>

        {/* Stat row */}
        <motion.div
          className="hero-stats"
          initial={{ opacity:0 }}
          animate={{ opacity:1, transition:{ delay:1.4 } }}
          style={{
            display:"flex", flexWrap:"wrap", gap:"clamp(20px,5vw,40px)", marginTop:"clamp(36px,5vw,56px)",
            borderTop:"1px solid rgba(255,255,255,0.12)", paddingTop:"clamp(20px,4vw,28px)",
          }}
        >
          {[
            { val:"170+", label:"POS deployments" },
            { val:"100+", label:"E-commerce sites" },
            { val:"300+", label:"Customers in Sri Lanka" },
          ].map(s => (
            <div key={s.label}>
              <div style={{ fontFamily:"var(--font-outfit)", fontSize:"clamp(22px,2.6vw,28px)",
                fontWeight:900, color:"#ffffff", letterSpacing:-1 }}>{s.val}</div>
              <div style={{ fontSize:11, color:"rgba(200,216,240,0.70)", letterSpacing:"0.12em",
                textTransform:"uppercase", marginTop:3 }}>{s.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* ── Scroll indicator ───────────────────────────────────────────── */}
      <motion.div
        className="hero-scroll"
        initial={{ opacity:0 }}
        animate={{ opacity:1, transition:{ delay:2 } }}
        style={{
          position:"absolute", bottom:36, left:"clamp(24px,5vw,80px)",
          display:"flex", alignItems:"center", gap:14, zIndex:2,
        }}
      >
        {/* animated line */}
        <div style={{
          width:44, height:1,
          background:"rgba(255,255,255,0.15)",
          position:"relative", overflow:"hidden",
        }}>
          <div style={{
            position:"absolute", inset:0,
            background:"var(--accent)",
            animation:"lineSlide 2s ease-in-out infinite",
          }}/>
        </div>
        <span style={{ fontSize:9, letterSpacing:"0.2em", textTransform:"uppercase", color:"var(--t3)" }}>
          Scroll
        </span>
      </motion.div>

      <style>{`
        @media (max-width: 767px), (max-aspect-ratio: 1/1) {
          .hero-sec {
            align-items: flex-end !important;
            padding: calc(var(--header-h) + 38svh) 20px 44px !important;
            min-height: 100svh;
          }
          .hero-mask-l { display: none !important; }
          .hero-mask-m { display: block !important; }
          .hero-scroll { display: none !important; }
          .hero-badge { padding: 6px 12px !important; margin-bottom: 20px !important; max-width: 100%; }
          .hero-badge span:nth-child(2) { font-size: 8.5px !important; letter-spacing: .1em !important; }
          .hero-title { font-size: min(9.4vw, 44px) !important; margin-bottom: 16px !important; line-height: 1.06 !important; }
          .hero-content p { font-size: 14px !important; line-height: 1.7 !important; margin-bottom: 26px !important; }
          .hero-stats { display: grid !important; grid-template-columns: repeat(3, 1fr); gap: 10px !important; margin-top: 26px !important; padding-top: 16px !important; }
          .hero-stats > div > div:last-child { font-size: 9px !important; letter-spacing: .06em !important; line-height: 1.35; }
          .hero-ctas { flex-direction: column; gap: 10px !important; }
          .hero-ctas > * , .hero-ctas button { width: 100%; }
          .hero-ctas button { justify-content: center; padding: 15px 20px !important; }
        }
        @media (max-width: 360px) {
          .hero-title { font-size: 31px !important; }
        }
      `}</style>
    </section>
  );
}

/* ── Sub-components ─────────────────────────────────────────────────────── */
function HeroButton({
  primary, onClick, label, icon
}: { primary?: boolean; onClick: () => void; label: string; icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      data-cursor={primary ? "Explore" : "Talk"}
      style={{
        display:"inline-flex", alignItems:"center", gap:10,
        background: primary ? "var(--accent)" : "transparent",
        color:      primary ? "var(--bg)"     : "var(--t1)",
        padding:"14px 30px", borderRadius:4,
        fontSize:12, fontWeight:800,
        letterSpacing:"0.1em", textTransform:"uppercase",
        border: primary ? "2px solid var(--accent)" : "1px solid rgba(255,255,255,0.14)",
        cursor:"none",
        transition:"all .35s var(--ease)",
      }}
      onMouseEnter={e => {
        const b = e.currentTarget;
        if (primary) {
          b.style.boxShadow = "0 0 40px var(--aglow)";
          b.style.transform = "translateY(-3px)";
        } else {
          b.style.borderColor = "var(--accent)";
          b.style.color       = "var(--accent)";
          b.style.background  = "rgba(255,255,255,0.06)";
          b.style.transform   = "translateY(-3px)";
        }
      }}
      onMouseLeave={e => {
        const b = e.currentTarget;
        b.style.boxShadow = "none";
        b.style.transform = "none";
        if (!primary) {
          b.style.borderColor = "rgba(255,255,255,0.14)";
          b.style.color       = "var(--t1)";
          b.style.background  = "transparent";
        }
      }}
    >
      {icon}{label}
    </button>
  );
}

const ArrowRight = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M5 12h14M12 5l7 7-7 7"/>
  </svg>
);
const ChatIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);
