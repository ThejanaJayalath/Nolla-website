"use client";
import { useRef, useMemo, useEffect, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import Reveal from "./Reveal";
import { SectionLabel } from "./Services";

/* ── leader data ─────────────────────────────────────────────────── */
interface Leader {
  id: string; name: string; role: string; badge: string;
  company: string; rgb: string; image: string;
  lat: number; lon: number; desc: string;
}

const LEADERS: Leader[] = [
  {
    id: "ceo", name: "Hemaka Kalupahana",
    role: "Chief Executive Officer", badge: "CEO",
    company: "NIOLLA", rgb: "0,180,255", image: "/001.png",
    lat: 68, lon: 0,
    desc: "Visionary leader setting the strategic direction of Niolla across enterprise markets globally.",
  },
  {
    id: "cto", name: "Sathira Sathsara",
    role: "Chief Technology Officer", badge: "CTO",
    company: "NIOLLABS", rgb: "149,76,255", image: "/002.png",
    lat: -6, lon: 52,
    desc: "Architect behind Niolla's core distributed platforms, cloud infrastructure and technical excellence.",
  },
  {
    id: "vp", name: "Kalana Manupiya",
    role: "Vice President", badge: "VP",
    company: "NIOLLABS", rgb: "80,160,255", image: "/003.png",
    lat: -20, lon: 162,
    desc: "Leads engineering delivery and operational excellence across all technical divisions.",
  },
  {
    id: "cpo", name: "Thejana Jayalath",
    role: "Chief Product Officer", badge: "CPO",
    company: "NIOLLANEXA", rgb: "236,72,153", image: "/004.png",
    lat: 10, lon: -85,
    desc: "Shapes the product vision and user experience strategy across Niolla's entire portfolio.",
  },
];

/* ── helper ──────────────────────────────────────────────────────── */
function latLonToVec3(lat: number, lon: number, r: number): THREE.Vector3 {
  const phi   = (90 - lat) * (Math.PI / 180);
  const theta = lon * (Math.PI / 180);
  return new THREE.Vector3(
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.cos(theta),
  );
}

/* ── atmosphere shaders ──────────────────────────────────────────── */
const atmoVert = /* glsl */`
  varying vec3 vNormal;
  void main() {
    vNormal     = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const atmoFrag = /* glsl */`
  varying vec3 vNormal;
  uniform vec3  uColor;
  uniform float uIntensity;
  void main() {
    float rim   = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
    float alpha = pow(rim, 2.0) * uIntensity;
    gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 1.0));
  }
`;

/* ── constants ───────────────────────────────────────────────────── */
const EARTH_SCALE = 2.20;   // world-space scale of the GLB model
const MARKER_R    = 2.36;   // marker radius — sits just above surface
const ATMO_SCALE  = 2.54;   // atmosphere sphere (15 % larger than earth)

/* ── fallback sphere (shown while GLB loads) ─────────────────────── */
function FallbackSphere() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.28;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[EARTH_SCALE, 40, 40]} />
      <meshBasicMaterial color="#0a1a35" wireframe transparent opacity={0.35} />
    </mesh>
  );
}

/* ── Globe inner — requires GLB ──────────────────────────────────── */
function GlobeInner({ activeId }: { activeId: string | null }) {
  const { scene } = useGLTF("/earth_shine.glb");

  /* clone, auto-normalize size, boost emissive */
  const { earth, earthScale, earthOffset } = useMemo(() => {
    const c = scene.clone();

    /* measure native bounding box so we can fill exactly EARTH_SCALE radius */
    const box    = new THREE.Box3().setFromObject(c);
    const center = new THREE.Vector3();
    const size   = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxDim = Math.max(size.x, size.y, size.z);
    const scale  = maxDim > 0.0001 ? (EARTH_SCALE * 2) / maxDim : EARTH_SCALE;

    /* position offset: move bounding-box center to world origin after scaling */
    const offset = new THREE.Vector3(
      -center.x * scale,
      -center.y * scale,
      -center.z * scale,
    );

    /* tweak materials — force opaque so markers don't bleed through Earth */
    c.traverse(obj => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const src = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const m   = src.clone() as THREE.MeshStandardMaterial;
      if (m.isMeshStandardMaterial) {
        m.emissive          = new THREE.Color(0.40, 0.70, 1.0);
        m.emissiveIntensity = 0.18;
        m.roughness         = 0.80;
        m.metalness         = 0.0;
        m.transparent       = false;   // must be opaque to write depth
        m.depthWrite        = true;    // occludes markers on the far side
        m.opacity           = 1.0;
      }
      mesh.material = m;
    });

    return { earth: c, earthScale: scale, earthOffset: offset };
  }, [scene]);

  /* leader markers */
  const markers = useMemo(() => LEADERS.map(l => {
    const wPos = latLonToVec3(l.lat, l.lon, MARKER_R);
    const col  = new THREE.Color(`rgb(${l.rgb})`);

    const cGeo = new THREE.SphereGeometry(0.062, 20, 20);
    const cMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 });
    const core = new THREE.Mesh(cGeo, cMat);
    core.position.copy(wPos);

    const hGeo = new THREE.RingGeometry(0.10, 0.135, 56);
    const hMat = new THREE.MeshBasicMaterial({
      color: col, transparent: true, opacity: 0,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const halo = new THREE.Mesh(hGeo, hMat);
    halo.position.copy(wPos);
    halo.lookAt(new THREE.Vector3(0, 0, 0));

    const pGeo  = new THREE.RingGeometry(0.155, 0.175, 56);
    const pMat  = new THREE.MeshBasicMaterial({
      color: col, transparent: true, opacity: 0,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const pulse = new THREE.Mesh(pGeo, pMat);
    pulse.position.copy(wPos);
    pulse.lookAt(new THREE.Vector3(0, 0, 0));

    return { core, cMat, halo, hMat, pulse, pMat, leader: l };
  }), []);

  /* rotation state */
  const groupRef = useRef<THREE.Group>(null);
  const mouse    = useRef({ x: 0, y: 0 });
  const rotY     = useRef(0);
  const rotX     = useRef(0);
  const tgtY     = useRef(0);
  const tgtX     = useRef(0);
  const isAuto   = useRef(true);

  useEffect(() => {
    const onMouse = (e: MouseEvent) => {
      mouse.current.x =  e.clientX / window.innerWidth  - 0.5;
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("mousemove", onMouse);
    return () => window.removeEventListener("mousemove", onMouse);
  }, []);

  useEffect(() => {
    if (!activeId) { isAuto.current = true; return; }
    isAuto.current = false;
    const l = LEADERS.find(x => x.id === activeId);
    if (!l) return;
    const pos = latLonToVec3(l.lat, l.lon, MARKER_R);
    const raw  = -Math.atan2(pos.x, pos.z);
    const diff = ((raw - rotY.current + Math.PI) % (Math.PI * 2)) - Math.PI;
    tgtY.current = rotY.current + diff;
    tgtX.current = -Math.asin(Math.max(-1, Math.min(1, pos.y / MARKER_R))) * 0.32;
  }, [activeId]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();

    if (isAuto.current) {
      rotY.current += 0.0022;
      rotX.current += (mouse.current.y * 0.18 - rotX.current) * 0.055;
      groupRef.current.rotation.y = rotY.current + mouse.current.x * 0.12;
      groupRef.current.rotation.x = rotX.current;
    } else {
      rotY.current += (tgtY.current - rotY.current) * 0.052;
      rotX.current += (tgtX.current - rotX.current) * 0.052;
      groupRef.current.rotation.y = rotY.current;
      groupRef.current.rotation.x = rotX.current;
    }

    markers.forEach(({ core, cMat, halo, hMat, pulse, pMat, leader }) => {
      const isActive = leader.id === activeId;
      const beat     = 1.0 + Math.sin(t * 2.6 + leader.lat * 0.1) * 0.20;

      core.scale.setScalar(isActive ? 1.4 * beat : 0.70);
      cMat.opacity = isActive ? 1.0 : 0.38;

      const hTgt = isActive ? 0.78 : 0.0;
      hMat.opacity += (hTgt - hMat.opacity) * 0.09;
      halo.scale.setScalar(isActive ? 1.0 + Math.sin(t * 2.6) * 0.10 : 1.0);

      const pTgt = isActive ? 0.46 : 0.0;
      pMat.opacity += (pTgt - pMat.opacity) * 0.07;
      pulse.scale.setScalar(isActive ? 1.0 + Math.sin(t * 1.4) * 0.22 : 1.0);
    });
  });

  return (
    <group ref={groupRef}>
      {/* Earth model — auto-scaled & centered from bounding box */}
      <primitive
        object={earth}
        scale={earthScale}
        position={[earthOffset.x, earthOffset.y, earthOffset.z]}
        rotation={[0, -Math.PI / 2, 0]}
      />

      {/* Leader markers */}
      {markers.map(({ core, halo, pulse }, i) => (
        <group key={i}>
          <primitive object={core} />
          <primitive object={halo} />
          <primitive object={pulse} />
        </group>
      ))}
    </group>
  );
}

/* ── Full globe scene (with lights + suspense) ───────────────────── */
function GlobeScene({ activeId }: { activeId: string | null }) {
  return (
    <>
      {/* Key light — from front-right */}
      <directionalLight position={[4, 2.5, 5]} intensity={1.8} color="#ffffff" />
      {/* Fill light — cool blue from back-left (night side) */}
      <directionalLight position={[-3, -1.5, -4]} intensity={0.22} color="#3366ff" />
      {/* Dim ambient */}
      <ambientLight intensity={0.08} />

      <Suspense fallback={<FallbackSphere />}>
        <GlobeInner activeId={activeId} />
      </Suspense>
    </>
  );
}

/* ── Dot animation canvas shown inside the card ──────────────────── */
function CardDots() {
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const COLS = 14, ROWS = 9;
    const dots = Array.from({ length: COLS * ROWS }, (_, k) => {
      const c = k % COLS, r = Math.floor(k / COLS);
      return {
        nx: (c + 0.5) / COLS,
        ny: (r + 0.5) / ROWS,
        phase: Math.random() * Math.PI * 2,
        delay: (c + r) * 0.055 + Math.random() * 0.08,
      };
    });

    const start = performance.now();
    let raf: number;

    const draw = (now: number) => {
      const t   = (now - start) / 1000;
      const W   = cv.offsetWidth;
      const H   = cv.offsetHeight;
      if (cv.width !== W) cv.width = W;
      if (cv.height !== H) cv.height = H;
      ctx.clearRect(0, 0, W, H);

      for (const d of dots) {
        const age    = Math.max(0, t - d.delay);
        const fadeIn = Math.min(age / 0.5, 1);
        const pulse  = 0.55 + Math.sin(t * 1.2 + d.phase) * 0.45;
        ctx.globalAlpha = fadeIn * pulse * 0.18;
        ctx.fillStyle   = "#ffffff";
        ctx.beginPath();
        ctx.arc(d.nx * W, d.ny * H, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas ref={cvRef} style={{
      position: "absolute", inset: 0,
      width: "100%", height: "100%",
      pointerEvents: "none", borderRadius: 20,
    }} />
  );
}

/* ── Person card — black / gray / white only ─────────────────────── */
function PersonCard({ leader }: { leader: Leader }) {
  const { image, name, role, badge, company, desc } = leader;
  return (
    <div>
      <div style={{
        position: "relative", borderRadius: 20, overflow: "hidden",
        background: "#09090d",
        border:     "1px solid rgba(255,255,255,0.13)",
        padding:    "28px 24px 26px",
        boxShadow:  "0 30px 80px rgba(0,0,0,0.92), 0 0 0 1px rgba(255,255,255,0.04)",
      }}>
        {/* animated dot field */}
        <CardDots />

        {/* top accent line */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 1,
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55) 28%, rgba(255,255,255,0.55) 72%, transparent)",
          pointerEvents: "none",
        }} />

        {/* HUD corners — gray */}
        {(["tl","tr","bl","br"] as const).map(pos => (
          <div key={pos} style={{
            position: "absolute",
            top:    pos.startsWith("t") ? 12 : undefined,
            bottom: pos.startsWith("b") ? 12 : undefined,
            left:   pos.endsWith("l")   ? 12 : undefined,
            right:  pos.endsWith("r")   ? 12 : undefined,
            width: 16, height: 16,
            borderTop:    pos.startsWith("t") ? "1.5px solid rgba(255,255,255,0.28)" : undefined,
            borderBottom: pos.startsWith("b") ? "1.5px solid rgba(255,255,255,0.28)" : undefined,
            borderLeft:   pos.endsWith("l")   ? "1.5px solid rgba(255,255,255,0.28)" : undefined,
            borderRight:  pos.endsWith("r")   ? "1.5px solid rgba(255,255,255,0.28)" : undefined,
            pointerEvents: "none",
          }} />
        ))}

        {/* company badge */}
        <div style={{
          display: "inline-flex", alignItems: "center",
          fontSize: 7, letterSpacing: "0.24em", textTransform: "uppercase",
          fontWeight: 800, color: "rgba(255,255,255,0.42)",
          background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)",
          borderRadius: 30, padding: "3px 14px",
          marginBottom: 18, position: "relative", zIndex: 1,
        }}>
          {company}
        </div>

        {/* avatar */}
        <div style={{ position: "relative", zIndex: 1, marginBottom: 14, display: "inline-block" }}>
          <div style={{
            width: 148, height: 148, borderRadius: "50%",
            border: "2px solid rgba(255,255,255,0.28)",
            boxShadow: "0 0 0 6px rgba(255,255,255,0.04), 0 0 40px rgba(255,255,255,0.08)",
            overflow: "hidden", position: "relative",
          }}>
            <img src={image} alt={name}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            {/* scan line — white */}
            <div style={{
              position: "absolute", left: 0, right: 0, height: 2,
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55) 30%, rgba(255,255,255,0.55) 70%, transparent)",
              animation: "scanLine 3.0s ease-in-out infinite",
            }} />
            <div style={{
              position: "absolute", inset: 0, borderRadius: "50%",
              background: "radial-gradient(circle at 32% 22%, rgba(255,255,255,0.18) 0%, transparent 52%)",
              pointerEvents: "none",
            }} />
          </div>
          {/* orbit ring — gray */}
          <div style={{
            position: "absolute", inset: -10, borderRadius: "50%",
            border: "1px solid transparent",
            borderTopColor: "rgba(255,255,255,0.50)",
            borderRightColor: "rgba(255,255,255,0.08)",
            animation: "orbit 5s linear infinite",
          }} />
        </div>

        {/* badge */}
        <div style={{
          display: "inline-flex", fontSize: 8, letterSpacing: "0.22em",
          textTransform: "uppercase", fontWeight: 800,
          color: "rgba(255,255,255,0.75)",
          background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.16)",
          borderRadius: 30, padding: "4px 16px",
          marginBottom: 10, position: "relative", zIndex: 1,
        }}>
          {badge}
        </div>

        {/* name */}
        <div style={{
          fontFamily: "var(--font-outfit)", fontSize: "clamp(16px,1.5vw,20px)",
          fontWeight: 900, letterSpacing: -0.5, color: "#ffffff",
          lineHeight: 1.18, marginBottom: 6, position: "relative", zIndex: 1,
        }}>
          {name}
        </div>

        {/* role */}
        <div style={{
          fontSize: 9, letterSpacing: "0.16em", textTransform: "uppercase",
          color: "rgba(255,255,255,0.35)", fontWeight: 600,
          marginBottom: 16, position: "relative", zIndex: 1,
        }}>
          {role}
        </div>

        {/* separator */}
        <div style={{
          height: 1,
          background: "linear-gradient(90deg, rgba(255,255,255,0.18), transparent)",
          marginBottom: 14, position: "relative", zIndex: 1,
        }} />

        {/* desc */}
        <p style={{
          fontSize: 12, color: "rgba(255,255,255,0.30)",
          lineHeight: 1.78, margin: 0, position: "relative", zIndex: 1,
        }}>
          {desc}
        </p>

        {/* bottom pulse */}
        {/* bottom pulse bar — white */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, height: 1,
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45) 40%, rgba(255,255,255,0.45) 60%, transparent)",
          animation: "pulseBar 3.4s ease-in-out infinite",
          pointerEvents: "none",
        }} />
      </div>
    </div>
  );
}

/* ── Empty state ─────────────────────────────────────────────────── */
function CardPlaceholder() {
  return (
    <div style={{
      height: "100%", minHeight: 360,
      border: "1px dashed rgba(255,255,255,0.08)", borderRadius: 20,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 12,
      animation: "cardReveal 0.4s ease both",
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: "50%",
        border: "1px solid rgba(255,255,255,0.12)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <circle cx="9" cy="9" r="7" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2"/>
          <path d="M9 5v4l2.5 2.5" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
      </div>
      <p style={{
        fontSize: 11, color: "rgba(255,255,255,0.20)",
        textAlign: "center", letterSpacing: "0.10em",
        textTransform: "uppercase", margin: 0,
      }}>
        Select a leader<br />to explore
      </p>
    </div>
  );
}

/* ── Selector chip ───────────────────────────────────────────────── */
function SelectorChip({ leader, active, onClick }: {
  leader: Leader; active: boolean; onClick: () => void;
}) {
  const { rgb, image, name, badge } = leader;
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "8px 18px 8px 8px",
        background: active ? `rgba(${rgb},0.15)` : "rgba(255,255,255,0.04)",
        border: `1px solid rgba(${rgb},${active ? 0.58 : 0.14})`,
        borderRadius: 50, cursor: "pointer",
        transition: "all 0.32s cubic-bezier(0.16,1,0.3,1)",
        boxShadow: active ? `0 0 28px rgba(${rgb},0.20), inset 0 1px 0 rgba(${rgb},0.14)` : "none",
        transform: active ? "translateY(-2px)" : "translateY(0px)",
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: "50%",
        border: `2px solid rgba(${rgb},${active ? 0.85 : 0.30})`,
        overflow: "hidden", flexShrink: 0,
        boxShadow: active ? `0 0 18px rgba(${rgb},0.45)` : "none",
        transition: "border-color 0.32s, box-shadow 0.32s",
      }}>
        <img src={image} alt={name}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      </div>
      <div style={{ textAlign: "left" }}>
        <div style={{
          fontSize: 11.5, fontWeight: 700,
          color: active ? "#e8f4ff" : "rgba(185,205,255,0.45)",
          fontFamily: "var(--font-outfit)", lineHeight: 1.15,
          transition: "color 0.28s",
        }}>
          {name.split(" ")[0]}
        </div>
        <div style={{
          fontSize: 8, letterSpacing: "0.16em", textTransform: "uppercase",
          color: `rgba(${rgb},${active ? 0.95 : 0.40})`,
          fontWeight: 700, transition: "color 0.28s",
        }}>
          {badge}
        </div>
      </div>
    </button>
  );
}

/* ── Section ─────────────────────────────────────────────────────── */
export default function About() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = activeId ? LEADERS.find(l => l.id === activeId) ?? null : null;

  return (
    <section
      id="about"
      style={{
        position: "relative", zIndex: 1,
        background: "var(--bg)",
        padding: "clamp(80px,10vw,130px) clamp(20px,5vw,60px)",
        overflow: "hidden",
      }}
    >
      <div style={{ maxWidth: "min(1280px,100%)", margin: "0 auto" }}>

        {/* header */}
        <Reveal direction="clip">
          <div style={{ textAlign: "center", marginBottom: "clamp(44px,6vw,72px)" }}>
            <SectionLabel label="Leadership" />
            <h2 style={{
              fontFamily: "var(--font-outfit)",
              fontSize: "clamp(28px,4vw,52px)", fontWeight: 900,
              color: "var(--t1)", letterSpacing: -2, lineHeight: 1.08, marginBottom: 14,
            }}>
              The Minds Behind{" "}
              <span style={{ color: "var(--accent)" }}>NIOLLA</span>
            </h2>
            <p style={{
              fontSize: 14, color: "var(--t3)", lineHeight: 1.80,
              maxWidth: 440, margin: "0 auto",
            }}>
              A lean, senior team with one mission — engineering software that
              outlasts trends and scales with your ambition.
            </p>
          </div>
        </Reveal>

        {/* globe + card */}
        <div className="about-main" style={{
          display: "flex", alignItems: "center",
          justifyContent: "center",
          gap: "clamp(20px,3.5vw,52px)",
        }}>
          {/* 3D Globe */}
          <div style={{
            width: "clamp(300px,44vw,520px)",
            height: "clamp(300px,44vw,520px)",
            flexShrink: 0, position: "relative",
          }}>
            {/* ambient halo */}
            <div style={{
              position: "absolute", inset: "-8%", borderRadius: "50%",
              background: "radial-gradient(circle, rgba(80,160,255,0.06) 0%, transparent 68%)",
              pointerEvents: "none",
            }} />
            <Canvas
              camera={{ position: [0, 0, 5.8], fov: 50 }}
              gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
              style={{ width: "100%", height: "100%" }}
            >
              <GlobeScene activeId={activeId} />
            </Canvas>
          </div>

          {/* Detail card */}
          <div className="about-card" style={{
            width: "clamp(240px,26vw,310px)",
            flexShrink: 0, minHeight: 380,
          }}>
            {active
              ? <PersonCard key={activeId} leader={active} />
              : <CardPlaceholder />
            }
          </div>
        </div>

        {/* selector chips */}
        <div style={{
          display: "flex", justifyContent: "center",
          flexWrap: "wrap", gap: 12,
          marginTop: "clamp(28px,4vw,52px)",
        }}>
          {LEADERS.map(l => (
            <SelectorChip
              key={l.id} leader={l} active={activeId === l.id}
              onClick={() => setActiveId(prev => prev === l.id ? null : l.id)}
            />
          ))}
        </div>

        {/* company legend */}
        <div style={{
          display: "flex", justifyContent: "center",
          flexWrap: "wrap", gap: 10,
          marginTop: "clamp(28px,4vw,48px)",
        }}>
          {[
            { label: "NIOLLA · Parent Company",  rgb: "0,180,255"  },
            { label: "NIOLLABS · Technology",     rgb: "149,76,255" },
            { label: "NIOLLANEXA · Operations",   rgb: "236,72,153" },
          ].map(({ label, rgb }) => (
            <div key={label} style={{
              display: "flex", alignItems: "center", gap: 8,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 30, padding: "7px 16px",
              fontSize: 9.5, color: "rgba(185,205,255,0.52)",
              letterSpacing: "0.06em",
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: "50%", flexShrink: 0,
                background: `rgb(${rgb})`, boxShadow: `0 0 8px rgba(${rgb},0.85)`,
              }} />
              {label}
            </div>
          ))}
        </div>

      </div>

      <style>{`
        @keyframes scanLine {
          0%   { top: 6%;  opacity: 0;    }
          14%  {            opacity: 0.88; }
          86%  {            opacity: 0.88; }
          100% { top: 92%; opacity: 0;    }
        }
        @keyframes orbit {
          from { transform: rotate(0deg);   }
          to   { transform: rotate(360deg); }
        }
        @keyframes pulseBar {
          0%,100% { opacity: 0.22; }
          50%     { opacity: 0.90; }
        }
        @media (max-width: 780px) {
          .about-main { flex-direction: column !important; }
          .about-card { width: 100% !important; max-width: 340px; min-height: auto !important; }
        }
      `}</style>
    </section>
  );
}

/* preload so model is ready before section scrolls into view */
useGLTF.preload("/earth_shine.glb");
