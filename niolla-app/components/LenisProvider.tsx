"use client";
import { createContext, useContext, useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

/* Context — child components can call useLenis().scrollTo(target) */
const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

export default function LenisProvider({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const l = new Lenis({
      duration: 1.2,
      /* expo decay — fast start, elegant stop */
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.8,
    });

    setLenis(l);

    /* Keep ScrollTrigger in sync every Lenis tick */
    const onScroll = () => ScrollTrigger.update();
    l.on("scroll", onScroll);

    /* Drive Lenis from GSAP ticker so both share the same frame */
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      l.off("scroll", onScroll);
      gsap.ticker.remove(tick);
      l.destroy();
    };
  }, []);

  return (
    <LenisContext.Provider value={lenis}>
      {children}
    </LenisContext.Provider>
  );
}
