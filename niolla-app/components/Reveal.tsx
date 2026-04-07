"use client";
import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  direction?: "up" | "left" | "right";
  className?: string;
  style?: React.CSSProperties;
}

export default function Reveal({ children, delay = 0, direction = "up", className, style }: RevealProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -60px 0px" });

  const initial = {
    up:    { opacity: 0, y: 36 },
    left:  { opacity: 0, x: -36 },
    right: { opacity: 0, x: 36 },
  }[direction];

  const animate = inView
    ? { opacity: 1, y: 0, x: 0, transition: { duration: 0.75, delay, ease: "easeOut" as const } }
    : initial;

  return (
    <motion.div ref={ref} initial={initial} animate={animate} className={className} style={style}>
      {children}
    </motion.div>
  );
}
