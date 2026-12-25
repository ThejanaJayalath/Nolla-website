"use client";
import { motion, useInView, type Variants } from "framer-motion";
import { useRef } from "react";

interface RevealProps {
  children: React.ReactNode;
  delay?:     number;
  direction?: "up" | "left" | "right" | "clip" | "scale";
  className?: string;
  style?:     React.CSSProperties;
  once?:      boolean;
}

export default function Reveal({
  children,
  delay     = 0,
  direction = "up",
  className,
  style,
  once      = true,
}: RevealProps) {
  const ref    = useRef(null);
  const inView = useInView(ref, { once, margin: "0px 0px -72px 0px" });

  /* ── variant definitions ── */
  const variants: Record<string, Variants> = {
    /* 3-D entrances: elements swing in from depth with a perspective tilt */
    up: {
      hidden:  { opacity:0, y:56, rotateX:14, scale:0.95, filter:"blur(6px)", transformPerspective:1000 },
      visible: { opacity:1, y:0,  rotateX:0,  scale:1,    filter:"blur(0px)", transformPerspective:1000 },
    },
    left: {
      hidden:  { opacity:0, x:-56, rotateY:16, filter:"blur(6px)", transformPerspective:1000 },
      visible: { opacity:1, x:0,   rotateY:0,  filter:"blur(0px)", transformPerspective:1000 },
    },
    right: {
      hidden:  { opacity:0, x:56, rotateY:-16, filter:"blur(6px)", transformPerspective:1000 },
      visible: { opacity:1, x:0,  rotateY:0,   filter:"blur(0px)", transformPerspective:1000 },
    },
    clip: {
      hidden:  { clipPath:"inset(100% 0 0 0)", opacity:1 },
      visible: { clipPath:"inset(0% 0 0 0)",   opacity:1 },
    },
    scale: {
      hidden:  { opacity:0, scale:0.84, rotateX:10, y:30, transformPerspective:1000 },
      visible: { opacity:1, scale:1,    rotateX:0,  y:0,  transformPerspective:1000 },
    },
  };

  const v = variants[direction];

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={v}
      transition={{
        duration: direction === "clip" ? 0.7 : 0.8,
        delay,
        ease: direction === "clip"
          ? [0.16, 1, 0.3, 1]
          : [0.22, 1, 0.36, 1],
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}
