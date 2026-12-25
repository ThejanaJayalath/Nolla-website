"use client";
import { useEffect, useState } from "react";

/** Sun / moon switch. Persists to localStorage and sets <html data-theme>.
 *  The light palette is produced in globals.css (inverted render, media/canvas kept true-colour). */
export default function ThemeToggle({ size = 38 }: { size?: number }) {
  const [light, setLight] = useState(false);
  useEffect(() => { setLight(document.documentElement.dataset.theme === "light"); }, []);

  const flip = () => {
    const next = !light;
    setLight(next);
    const root = document.documentElement;
    root.classList.add("theme-anim");
    if (next) root.dataset.theme = "light"; else delete root.dataset.theme;
    try { localStorage.setItem("niolla-theme", next ? "light" : "dark"); } catch {}
    window.setTimeout(() => root.classList.remove("theme-anim"), 700);
  };

  return (
    <button
      onClick={flip}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      title={light ? "Dark mode" : "Light mode"}
      className="theme-toggle"
      style={{
        width: size, height: size, borderRadius: "50%", cursor: "pointer", flexShrink: 0,
        display: "grid", placeItems: "center", position: "relative", overflow: "hidden",
        background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.16)", color: "var(--t1)",
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
        style={{ position: "absolute", transition: "transform .6s cubic-bezier(.16,1,.3,1), opacity .4s", transform: light ? "rotate(90deg) scale(0)" : "rotate(0) scale(1)", opacity: light ? 0 : 1 }}>
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
        style={{ position: "absolute", transition: "transform .6s cubic-bezier(.16,1,.3,1), opacity .4s", transform: light ? "rotate(0) scale(1)" : "rotate(-90deg) scale(0)", opacity: light ? 1 : 0 }}>
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7" />
      </svg>
    </button>
  );
}
