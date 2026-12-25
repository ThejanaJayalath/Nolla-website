"use client";
/**
 * Tilt — wraps any card in a 3-D perspective stage.
 *  • mouse / pen  : card tilts toward the pointer, with a moving light glare
 *  • touch        : no hover exists, so the card rocks gently as it scrolls
 *                   through the viewport (rotateX follows scroll position)
 */
import { useEffect, useRef } from "react";

export default function Tilt({
  children, max = 9, glare = true, style,
}: { children: React.ReactNode; max?: number; glare?: boolean; style?: React.CSSProperties }) {
  const stage = useRef<HTMLDivElement>(null);
  const card  = useRef<HTMLDivElement>(null);
  const shine = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const st = stage.current, c = card.current, sh = shine.current;
    if (!st || !c) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (fine) {
      let raf = 0;
      const move = (e: PointerEvent) => {
        const r = st.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          c.style.transform = `rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateZ(14px)`;
          if (sh) { sh.style.opacity = "1"; sh.style.background = `radial-gradient(420px circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,.10), transparent 55%)`; }
        });
      };
      const leave = () => {
        cancelAnimationFrame(raf);
        c.style.transform = "rotateX(0) rotateY(0) translateZ(0)";
        if (sh) sh.style.opacity = "0";
      };
      st.addEventListener("pointermove", move);
      st.addEventListener("pointerleave", leave);
      return () => { st.removeEventListener("pointermove", move); st.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
    }

    /* touch: no 3-D tilt — it cost a layout read per card on every scroll frame and
       broke hit-testing of buttons inside tilted cards; CSS flattens the stage instead */
    return;
  }, [max]);

  return (
    <div ref={stage} data-tilt-stage style={{ perspective: 1000, height: "100%", ...style }}>
      <div ref={card} data-tilt-card style={{
        position: "relative", height: "100%", transformStyle: "preserve-3d",
        transition: "transform .35s cubic-bezier(.16,1,.3,1)", willChange: "transform",
      }}>
        {children}
        {glare && <div ref={shine} style={{
          position: "absolute", inset: 0, borderRadius: "inherit", pointerEvents: "none",
          opacity: 0, transition: "opacity .3s", mixBlendMode: "screen",
        }} />}
      </div>
    </div>
  );
}
