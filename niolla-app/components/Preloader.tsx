"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

export default function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 2400);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: [0.645, 0.045, 0.355, 1] } }}
          style={{
            position: "fixed", inset: 0, background: "var(--bg)",
            zIndex: 99999, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: 28,
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.2 } }}
          >
            <Image src="/logo.png" alt="NIOLLA" width={80} height={80} priority />
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.5 } }}
            style={{ fontFamily: "var(--font-outfit)", fontSize: 32, fontWeight: 900,
              color: "var(--t1)", letterSpacing: -2 }}
          >
            NIOLLA
          </motion.p>

          {/* Progress bar */}
          <div style={{ width: 180, height: 2, background: "rgba(255,255,255,0.07)", borderRadius: 2, overflow: "hidden" }}>
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%", transition: { duration: 1.8, delay: 0.5, ease: [0.645, 0.045, 0.355, 1] } }}
              style={{ height: "100%", background: "linear-gradient(90deg,var(--accent),var(--accent2))", borderRadius: 2 }}
            />
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.7 } }}
            style={{ fontSize: 10, letterSpacing: 4, textTransform: "uppercase", color: "var(--t3)" }}
          >
            Initializing Experience
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
