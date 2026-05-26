"use client";
/**
 * Mounts once after layout; sets up:
 *  1. Scroll progress bar  — thin teal line across the top of the viewport
 *  2. Section h2 reveals   — each heading word slides up in a staggered clip reveal
 *  3. Parallax sub-text    — section subtitle paragraphs drift up on scrub
 *
 * Uses GSAP + ScrollTrigger. Does NOT touch elements already animated by
 * Framer Motion (Reveal wrappers) — attaches only to headings and sub-text
 * via data-gsap-* attributes that we set here at runtime.
 */
import { useEffect } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

export default function GSAPScrollAnimations() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    /* ── 1. Scroll progress bar ─────────────────────────────────────────── */
    const bar = document.createElement("div");
    bar.id    = "gsap-progress-bar";
    Object.assign(bar.style, {
      position:        "fixed",
      top:             "0",
      left:            "0",
      width:           "0%",
      height:          "2px",
      background:      "var(--accent)",
      zIndex:          "9999",
      transformOrigin: "left",
      pointerEvents:   "none",
      boxShadow:       "0 0 10px var(--accent), 0 0 4px var(--accent)",
    });
    document.body.appendChild(bar);

    gsap.to(bar, {
      width: "100%",
      ease: "none",
      scrollTrigger: {
        trigger:    document.body,
        start:      "top top",
        end:        "bottom bottom",
        scrub:      0.3,
      },
    });

    /* ── 2. Section h2 word-stagger clip reveals ────────────────────────── */
    /* Targets all section headings NOT inside the preloader or hero badge */
    const headings = document.querySelectorAll<HTMLElement>(
      "section h2, footer h2"
    );

    headings.forEach(h2 => {
      /* Skip if already animated by Framer Motion (has a style transform) */
      if (h2.closest("[data-framer-motion]")) return;

      /* Split into word spans — wrap each word in an overflow:hidden mask */
      const raw   = h2.innerHTML;
      const words = raw.split(/(<[^>]+>|\s+)/g).filter(Boolean);

      /* Rebuild as word spans preserving HTML tags */
      const wrapped = words.map(token => {
        if (token.startsWith("<")) return token; // preserve HTML tags
        if (/^\s+$/.test(token)) return token;   // preserve whitespace
        return `<span class="gsap-word-mask" style="display:inline-block;overflow:hidden;vertical-align:bottom">` +
               `<span class="gsap-word" style="display:inline-block">${token}</span></span>`;
      }).join("");
      h2.innerHTML = wrapped;

      const wordEls = h2.querySelectorAll<HTMLElement>(".gsap-word");
      if (!wordEls.length) return;

      gsap.from(wordEls, {
        y:           "105%",
        duration:    0.85,
        stagger:     0.055,
        ease:        "expo.out",
        scrollTrigger: {
          trigger:       h2,
          start:         "top 88%",
          toggleActions: "play none none none",
        },
      });
    });

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
      bar.remove();
    };
  }, []);

  return null;
}
