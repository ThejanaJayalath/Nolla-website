"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { particlePhase } from "@/lib/particlePhase";

export default function Preloader() {
  const [count,    setCount]    = useState(0);
  const [exiting,  setExiting]  = useState(false);
  const [gone,     setGone]     = useState(false);
  const barRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /* ─ count 0 → 100 with power-out easing ─ */
    const DURATION = 2000; // ms
    const start    = performance.now();

    const step = (now: number) => {
      const t  = Math.min((now - start) / DURATION, 1);
      const e  = 1 - Math.pow(1 - t, 3);       // ease-out cubic
      const c  = Math.floor(e * 100);
      setCount(c);
      if (barRef.current) barRef.current.style.width = c + "%";
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        setCount(100);
        if (barRef.current) barRef.current.style.width = "100%";
        // start curtain split — simultaneously trigger particle convergence
        setTimeout(() => {
          setExiting(true);
          particlePhase.set("converge");   // particles stream to sphere
        }, 300);
        setTimeout(() => setGone(true), 1100);
      }
    };
    requestAnimationFrame(step);
  }, []);

  if (gone) return null;

  const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

  return (
    <div style={{ position:"fixed", inset:0, zIndex:99999 }}>

      {/* ── TOP HALF ─────────────────────────────────────────────────────── */}
      <motion.div
        animate={exiting ? { y: "-101%" } : { y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        style={{
          position:"absolute", top:0, left:0, right:0, height:"50%",
          background:"var(--bg)",
          display:"flex", flexDirection:"column",
          alignItems:"center", justifyContent:"flex-end",
          paddingBottom: 24,
          zIndex: 2,
        }}
      >
        {/* giant counter */}
        <div style={{
          fontFamily:"var(--font-outfit)", fontWeight:900,
          fontSize:"clamp(80px,16vw,160px)",
          lineHeight:1, letterSpacing:-6,
          color:"var(--t1)",
          fontVariantNumeric:"tabular-nums",
          userSelect:"none",
        }}>
          {String(count).padStart(2, "0")}
        </div>
      </motion.div>

      {/* ── HORIZONTAL DIVIDER ───────────────────────────────────────────── */}
      <motion.div
        animate={exiting ? { scaleX: 0 } : { scaleX: 1 }}
        transition={{ duration: 0.4, ease: EASE, delay: 0.05 }}
        style={{
          position:"absolute", top:"50%", left:0, right:0, height:1,
          background:"rgba(255,255,255,0.06)",
          zIndex: 3,
          transformOrigin:"center",
        }}
      />

      {/* ── BOTTOM HALF ──────────────────────────────────────────────────── */}
      <motion.div
        animate={exiting ? { y: "101%" } : { y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        style={{
          position:"absolute", bottom:0, left:0, right:0, height:"50%",
          background:"var(--bg)",
          display:"flex", flexDirection:"column",
          alignItems:"center", justifyContent:"flex-start",
          paddingTop: 24, gap: 20,
          zIndex: 2,
        }}
      >
        {/* progress bar */}
        <div style={{
          width:"min(380px, 72vw)", height:1,
          background:"rgba(255,255,255,0.06)",
          position:"relative", overflow:"hidden",
        }}>
          <div ref={barRef} style={{
            position:"absolute", left:0, top:0, bottom:0,
            width:"0%", background:"var(--accent)",
            transition:"width .04s linear",
          }} />
        </div>

        {/* brand + label */}
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
          <span style={{
            fontFamily:"var(--font-outfit)", fontSize:14, fontWeight:900,
            letterSpacing:6, textTransform:"uppercase", color:"var(--t1)",
          }}>
            NIOLLA
          </span>
          <span style={{
            fontSize:9, letterSpacing:4, textTransform:"uppercase",
            color:"var(--t3)",
          }}>
            Initializing Experience
          </span>
        </div>
      </motion.div>
    </div>
  );
}
