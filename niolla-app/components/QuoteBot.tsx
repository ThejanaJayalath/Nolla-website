"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations, Html, useProgress } from "@react-three/drei";
import * as THREE from "three";

const MODEL_URL = "/gun-bot_with_walk_and_idle_animation.glb";
const IDLE = "Idel_Animation";      // note: clip name is spelled this way in the model
const WALK = "Walkcycle_Animation";

/* ── The model — normalises its own scale, follows the pointer, swaps clips ── */
function Bot({ hover, pointer }: { hover: boolean; pointer: React.RefObject<{ x: number; y: number }> }) {
  const group = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, group);

  /* Centre the model at the origin and normalise it to a consistent size,
     regardless of the units it was exported in. */
  const model = useMemo(() => {
    const root = scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const s = 2.7 / maxDim;
    root.scale.setScalar(s);
    root.position.set(-center.x * s, -center.y * s, -center.z * s);
    root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = o.receiveShadow = true;
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (m) m.envMapIntensity = 0.8;
      }
    });
    return root;
  }, [scene]);

  /* Start on idle. */
  useEffect(() => {
    const idle = actions[IDLE];
    idle?.reset().fadeIn(0.4).play();
    return () => void idle?.fadeOut(0.3);
  }, [actions]);

  /* Cross-fade idle ⇆ walk on hover. */
  useEffect(() => {
    const idle = actions[IDLE];
    const walk = actions[WALK];
    if (!idle || !walk) return;
    if (hover) {
      idle.fadeOut(0.25);
      walk.reset().fadeIn(0.25).play();
    } else {
      walk.fadeOut(0.25);
      idle.reset().fadeIn(0.25).play();
    }
  }, [hover, actions]);

  /* Turn toward the cursor + a lazy idle sway. */
  useFrame((state, dt) => {
    if (!group.current) return;
    const p = pointer.current ?? { x: 0, y: 0 };
    const t = state.clock.elapsedTime;
    const targetYaw = p.x * 0.6 + (hover ? 0 : Math.sin(t * 0.4) * 0.12);
    const targetPitch = -p.y * 0.25;
    const k = 1 - Math.pow(0.001, dt); // frame-rate independent smoothing
    group.current.rotation.y += (targetYaw - group.current.rotation.y) * k;
    group.current.rotation.x += (targetPitch - group.current.rotation.x) * k;
    group.current.position.y = Math.sin(t * 1.1) * 0.05; // gentle bob
  });

  return <group ref={group}><primitive object={model} /></group>;
}

/* ── In-canvas loading readout ─────────────────────────────────────────────── */
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 120 }}>
        <div style={{ width: 120, height: 3, background: "rgba(255,255,255,0.1)", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, height: "100%", background: "var(--accent)", transition: "width .2s" }} />
        </div>
        <span style={{ fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--t3)", whiteSpace: "nowrap" }}>
          Booting Unit · {Math.round(progress)}%
        </span>
      </div>
    </Html>
  );
}

export default function QuoteBot() {
  const [hover, setHover] = useState(false);
  const [inView, setInView] = useState(false);
  const pointer = useRef({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  /* Only mount the 14 MB WebGL scene once the section is near the viewport. */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } },
      { rootMargin: "300px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    pointer.current.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.current.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };

  return (
    <div
      ref={stageRef}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => { setHover(false); pointer.current.x = 0; pointer.current.y = 0; }}
      onPointerMove={onMove}
      style={{
        position: "relative",
        width: "100%",
        minHeight: 380,
        borderRadius: 16,
        border: "1px solid var(--border)",
        background: "radial-gradient(120% 90% at 50% 15%, rgba(255,255,255,0.05), transparent 60%), var(--bg2)",
        overflow: "hidden",
        cursor: "grab",
      }}
    >
      {/* label */}
      <div style={{ position: "absolute", top: 16, left: 18, zIndex: 2, pointerEvents: "none" }}>
        <div style={{ fontSize: 9, letterSpacing: "0.24em", textTransform: "uppercase", color: "var(--t3)" }}>
          Niolla · Unit 01
        </div>
        <div style={{ fontSize: 11, color: "var(--t2)", marginTop: 3 }}>
          {hover ? "◉ Active — tracking" : "○ Idle — hover to wake"}
        </div>
      </div>

      {inView && (
        <Canvas
          camera={{ position: [0, 0, 6], fov: 35 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true }}
          style={{ position: "absolute", inset: 0 }}
        >
          <ambientLight intensity={0.6} />
          <hemisphereLight intensity={0.5} color="#ffffff" groundColor="#3a3a3a" />
          <directionalLight position={[4, 6, 5]} intensity={1.6} />
          <directionalLight position={[-5, 2, -4]} intensity={0.6} color="#9db4ff" />
          <pointLight position={[0, 3, -5]} intensity={0.8} />
          <Suspense fallback={<Loader />}>
            <Bot hover={hover} pointer={pointer} />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}

useGLTF.preload(MODEL_URL);
