"use client";
import { useEffect } from "react";

/** Site-wide button animation layer: every <button> gets a light-sweep on hover
 *  and an expanding ripple on press (skips fixed/absolute/hit-area buttons). */
export default function ButtonFX() {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement | null)?.closest?.("button") as HTMLButtonElement | null;
      if (!btn || btn.dataset.nofx !== undefined || btn.getAttribute("aria-label")?.startsWith("NIOLLA robot")) return;
      const cs = getComputedStyle(btn);
      if (cs.position === "fixed" || cs.position === "absolute" || cs.display === "none") return;
      if (cs.position === "static") btn.style.position = "relative";
      if (cs.overflow === "visible") btn.style.overflow = "hidden";
      const r = btn.getBoundingClientRect();
      const d = Math.max(r.width, r.height) * 2.2;
      const s = document.createElement("span");
      s.className = "fx-ripple";
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      btn.appendChild(s);
      window.setTimeout(() => s.remove(), 700);
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);
  return null;
}
