"use client";
import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* Generate evenly-distributed points on sphere (Fibonacci lattice) */
function fibSphere(n: number, r: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const phi = Math.PI * (Math.sqrt(5) - 1);
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = phi * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * radius * r, y * r, Math.sin(theta) * radius * r));
  }
  return pts;
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const h = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth  - 0.5) * 0.5;
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5) * 0.5;
    };
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);

  const R = 2.1;
  const N = 90;
  const pts = useMemo(() => fibSphere(N, R), []);

  /* Node positions buffer */
  const nodeBuf = useMemo(() => {
    const a = new Float32Array(N * 3);
    pts.forEach((p, i) => { a[i*3]=p.x; a[i*3+1]=p.y; a[i*3+2]=p.z; });
    return a;
  }, [pts]);

  /* Connection lines — static (nodes don't move on sphere) */
  const lineBuf = useMemo(() => {
    const pairs: number[] = [];
    const maxD = 1.4;
    for (let i = 0; i < N; i++) {
      for (let j = i+1; j < N; j++) {
        if (pts[i].distanceTo(pts[j]) < maxD) {
          pairs.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        }
      }
    }
    return new Float32Array(pairs);
  }, [pts]);

  /* Floating ambient particles */
  const ambientBuf = useMemo(() => {
    const a = new Float32Array(200 * 3);
    for (let i = 0; i < 200; i++) {
      a[i*3]   = (Math.random()-0.5)*10;
      a[i*3+1] = (Math.random()-0.5)*8;
      a[i*3+2] = (Math.random()-0.5)*5;
    }
    return a;
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    /* continuous slow spin */
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.12;
    /* mouse tilt */
    groupRef.current.rotation.x += (mouse.current.y * 0.6 - groupRef.current.rotation.x) * 0.04;
  });

  return (
    <>
      {/* Ambient fog-like particles */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[ambientBuf, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#64FFDA" size={0.025} transparent opacity={0.35} sizeAttenuation />
      </points>

      <group ref={groupRef}>
        {/* Outer wireframe shell */}
        <mesh>
          <icosahedronGeometry args={[R, 4]} />
          <meshBasicMaterial color="#64FFDA" wireframe transparent opacity={0.04} />
        </mesh>

        {/* Network connection lines */}
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[lineBuf, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#64FFDA" transparent opacity={0.13} />
        </lineSegments>

        {/* Network nodes */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[nodeBuf, 3]} />
          </bufferGeometry>
          <pointsMaterial color="#64FFDA" size={0.045} transparent opacity={0.9} sizeAttenuation />
        </points>

        {/* Equatorial ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[R * 1.18, 0.006, 8, 120]} />
          <meshBasicMaterial color="#7928CA" transparent opacity={0.45} />
        </mesh>

        {/* Tilted ring */}
        <mesh rotation={[Math.PI / 3.5, 0.4, 0]}>
          <torusGeometry args={[R * 1.28, 0.004, 8, 120]} />
          <meshBasicMaterial color="#64FFDA" transparent opacity={0.18} />
        </mesh>

        {/* Core glow sphere */}
        <mesh>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshBasicMaterial color="#64FFDA" transparent opacity={0.9} />
        </mesh>

        {/* Inner solid sphere (subtle) */}
        <mesh>
          <sphereGeometry args={[R * 0.96, 32, 32]} />
          <meshBasicMaterial color="#0A192F" transparent opacity={0.55} />
        </mesh>
      </group>
    </>
  );
}

export default function NetworkSphere() {
  return (
    <Canvas
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      camera={{ position: [0, 0, 6.5], fov: 50 }}
      gl={{ alpha: true, antialias: true }}
    >
      <Scene />
    </Canvas>
  );
}
