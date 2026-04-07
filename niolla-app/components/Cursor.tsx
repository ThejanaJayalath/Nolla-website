"use client";
import { useEffect, useRef } from "react";

export default function Cursor() {
  const dotRef  = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pos     = useRef({ x: 0, y: 0, rx: 0, ry: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => { pos.current.x = e.clientX; pos.current.y = e.clientY; };
    window.addEventListener("mousemove", onMove);

    let raf: number;
    const tick = () => {
      pos.current.rx += (pos.current.x - pos.current.rx) * 0.13;
      pos.current.ry += (pos.current.y - pos.current.ry) * 0.13;
      if (dotRef.current) {
        dotRef.current.style.left = pos.current.x + "px";
        dotRef.current.style.top  = pos.current.y + "px";
      }
      if (ringRef.current) {
        ringRef.current.style.left = pos.current.rx + "px";
        ringRef.current.style.top  = pos.current.ry + "px";
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onEnter = () => { dotRef.current?.classList.add("big"); ringRef.current?.classList.add("big"); };
    const onLeave = () => { dotRef.current?.classList.remove("big"); ringRef.current?.classList.remove("big"); };
    const addHover = () => {
      document.querySelectorAll("a,button,[data-cursor]").forEach(el => {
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
      <div ref={dotRef} style={dotStyle} className="cursor-dot" />
      <div ref={ringRef} style={ringStyle} className="cursor-ring" />
      <style>{`
        .cursor-dot {
          position:fixed; pointer-events:none; z-index:9999;
          width:8px; height:8px; border-radius:50%;
          background:var(--accent); transform:translate(-50%,-50%);
          mix-blend-mode:difference;
          transition:width .2s,height .2s,background .2s;
        }
        .cursor-dot.big { width:16px; height:16px; background:transparent; border:1px solid var(--accent); }
        .cursor-ring {
          position:fixed; pointer-events:none; z-index:9998;
          width:36px; height:36px; border-radius:50%;
          border:1px solid var(--accent); transform:translate(-50%,-50%);
          opacity:.35; transition:width .15s,height .15s,opacity .15s;
        }
        .cursor-ring.big { width:54px; height:54px; opacity:.15; }
        @media (hover:none) { .cursor-dot,.cursor-ring { display:none; } }
      `}</style>
    </>
  );
}

const dotStyle:  React.CSSProperties = { position: "fixed", top: 0, left: 0 };
const ringStyle: React.CSSProperties = { position: "fixed", top: 0, left: 0 };
