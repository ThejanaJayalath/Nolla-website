"use client";
import { useEffect, useRef } from "react";

export default function Cursor() {
  const dotRef  = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const pillTxt = useRef<HTMLSpanElement>(null);
  const pos     = useRef({ x: 0, y: 0, rx: 0, ry: 0, px: 0, py: 0 });

  useEffect(() => {
    /* ── mouse tracking ── */
    const onMove = (e: MouseEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
    };
    window.addEventListener("mousemove", onMove);

    /* ── RAF animation loop ── */
    let raf: number;
    const tick = () => {
      const { x, y } = pos.current;

      // ring — medium lerp
      pos.current.rx += (x - pos.current.rx) * 0.13;
      pos.current.ry += (y - pos.current.ry) * 0.13;

      // pill — slow lerp
      pos.current.px += (x - pos.current.px) * 0.08;
      pos.current.py += (y - pos.current.py) * 0.08;

      if (dotRef.current) {
        dotRef.current.style.left = x + "px";
        dotRef.current.style.top  = y + "px";
      }
      if (ringRef.current) {
        ringRef.current.style.left = pos.current.rx + "px";
        ringRef.current.style.top  = pos.current.ry + "px";
      }
      if (pillRef.current) {
        pillRef.current.style.left = pos.current.px + "px";
        pillRef.current.style.top  = pos.current.py + "px";
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    /* ── hover state management ── */
    const showPill = (text: string) => {
      if (pillTxt.current) pillTxt.current.textContent = text;
      pillRef.current?.classList.add("is-visible");
      dotRef.current?.classList.add("is-hovering");
      ringRef.current?.classList.add("is-hovering");
    };
    const hidePill = () => {
      pillRef.current?.classList.remove("is-visible");
      dotRef.current?.classList.remove("is-hovering");
      ringRef.current?.classList.remove("is-hovering");
    };

    const onEnter = (e: Event) => {
      const el = e.currentTarget as HTMLElement;
      const label = el.dataset.cursor;
      if (label) showPill(label);
      else {
        dotRef.current?.classList.add("is-link");
        ringRef.current?.classList.add("is-link");
      }
    };
    const onLeave = () => {
      hidePill();
      dotRef.current?.classList.remove("is-link");
      ringRef.current?.classList.remove("is-link");
    };

    const addHover = () => {
      document.querySelectorAll("a,button,[data-cursor]").forEach(el => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
        el.addEventListener("mouseenter", onEnter);
        el.addEventListener("mouseleave", onLeave);
      });
    };
    addHover();

    const obs = new MutationObserver(addHover);
    obs.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
      obs.disconnect();
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="c-dot" />
      <div ref={ringRef} className="c-ring" />
      <div ref={pillRef} className="c-pill">
        <span ref={pillTxt} />
      </div>

      <style>{`
        /* ── dot ── */
        .c-dot {
          position: fixed; top: 0; left: 0;
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--accent);
          transform: translate(-50%, -50%);
          pointer-events: none; z-index: 100000;
          will-change: left, top;
          transition: width .18s var(--ease), height .18s var(--ease), opacity .18s;
        }
        .c-dot.is-hovering { width: 4px; height: 4px; opacity: .5; }
        .c-dot.is-link { width: 14px; height: 14px; background: transparent;
          border: 1px solid var(--accent); }

        /* ── ring ── */
        .c-ring {
          position: fixed; top: 0; left: 0;
          width: 38px; height: 38px; border-radius: 50%;
          border: 1px solid rgba(255,255,255,.3);
          transform: translate(-50%, -50%);
          pointer-events: none; z-index: 99999;
          will-change: left, top;
          transition: width .2s var(--ease), height .2s var(--ease), opacity .2s, border-color .2s;
        }
        .c-ring.is-hovering { width: 56px; height: 56px; opacity: .12; }
        .c-ring.is-link { width: 50px; height: 50px; border-color: rgba(255,255,255,.6); opacity: .5; }

        /* ── pill ── */
        .c-pill {
          position: fixed; top: 0; left: 0;
          height: 32px; min-width: 72px; padding: 0 18px;
          border-radius: 100px;
          background: var(--accent);
          color: var(--bg);
          font-size: 10px; font-weight: 800;
          letter-spacing: .12em; text-transform: uppercase;
          display: flex; align-items: center; justify-content: center;
          pointer-events: none; z-index: 99997;
          will-change: left, top;
          transform: translate(-50%, -50%) scale(0);
          opacity: 0;
          transition: transform .35s var(--ease), opacity .25s;
          white-space: nowrap;
          font-family: var(--font-inter), sans-serif;
        }
        .c-pill.is-visible {
          transform: translate(-50%, -50%) scale(1);
          opacity: 1;
        }

        @media (hover: none) { .c-dot, .c-ring, .c-pill { display: none !important; } }
      `}</style>
    </>
  );
}
