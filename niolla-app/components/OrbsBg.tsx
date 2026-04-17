"use client";

/* Pure CSS animated orbs — zero canvas overhead.
   Use for sections where subtle depth is enough. */

interface OrbConfig {
  size:  number;  /* px */
  top:   string;
  left:  string;
  color: string;
  dur:   number;
  delay: number;
  blur:  number;
}

const PRESETS: Record<string, OrbConfig[]> = {
  blue: [
    { size:640, top:"-18%", left:"-10%",  color:"rgba(100,180,255,0.06)", dur:12, delay:0,   blur:80 },
    { size:480, top:"55%",  left:"72%",   color:"rgba(255,255,255,0.05)", dur:16, delay:3,   blur:70 },
    { size:360, top:"20%",  left:"55%",   color:"rgba(255,255,255,0.05)",  dur:10, delay:6,   blur:80 },
  ],
  teal: [
    { size:560, top:"-12%", left:"60%",   color:"rgba(255,255,255,0.07)", dur:14, delay:0,   blur:90 },
    { size:420, top:"60%",  left:"-8%",   color:"rgba(100,180,255,0.05)", dur:18, delay:4,   blur:80 },
    { size:320, top:"30%",  left:"40%",   color:"rgba(255,255,255,0.04)", dur:11, delay:8,   blur:70 },
  ],
  purple: [
    { size:600, top:"5%",   left:"70%",   color:"rgba(255,255,255,0.07)",  dur:13, delay:0,   blur:100 },
    { size:440, top:"65%",  left:"-5%",   color:"rgba(255,255,255,0.04)", dur:17, delay:5,   blur:80  },
    { size:300, top:"35%",  left:"35%",   color:"rgba(180,100,255,0.05)", dur:9,  delay:2,   blur:80  },
  ],
};

export default function OrbsBg({ variant = "teal" }: { variant?: "teal"|"blue"|"purple" }) {
  const orbs = PRESETS[variant] ?? PRESETS.teal;

  return (
    <>
      {orbs.map((o, i) => (
        <div
          key={i}
          style={{
            position   : "absolute",
            width      : o.size,
            height     : o.size,
            top        : o.top,
            left       : o.left,
            borderRadius: "50%",
            background  : `radial-gradient(circle, ${o.color} 0%, transparent 70%)`,
            filter      : `blur(${o.blur}px)`,
            pointerEvents: "none",
            zIndex      : 0,
            animation   : `orbFloat${i} ${o.dur}s ${o.delay}s ease-in-out infinite alternate`,
          }}
        />
      ))}
      <style>{`
        @keyframes orbFloat0 { from{transform:translate(0,0) scale(1)}   to{transform:translate(24px,-20px) scale(1.08)} }
        @keyframes orbFloat1 { from{transform:translate(0,0) scale(1)}   to{transform:translate(-20px,28px) scale(1.06)} }
        @keyframes orbFloat2 { from{transform:translate(0,0) scale(1.02)} to{transform:translate(18px,16px) scale(.94)}  }
      `}</style>
    </>
  );
}
