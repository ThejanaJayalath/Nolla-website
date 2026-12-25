"use client";
/**
 * ParticleSystem — three phases:
 *
 *  scatter  →  4 000 particles drifting across the full viewport
 *  converge →  particles stream into NIOLLA logo shape as curtain opens
 *  live     →  logo ↔ scatter (scroll) → stats grid → tube tunnel (#portfolio)
 *
 * Tube tunnel: particles arranged on a long cylinder along the Z-axis.
 * Scroll-driven Z offset makes the camera appear to fly through the tube.
 * Blue depth-gradient colour, glowing vanishing-point disc, and marker-ring
 * pulses give a cinematic hyperspace/wormhole feel.
 */
import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { particlePhase } from "@/lib/particlePhase";
import type { Phase } from "@/lib/particlePhase";
import {
  getPortfolioSpiralBlend,
  setPortfolioSpiralBlend,
  getTunnelDepth,
  setTunnelDepth,
  getPortalBurst,
  getPortalProgress,
} from "@/lib/sectionScroll";

/* ── config ──────────────────────────────────────────────────────────── */
const COUNT        = 4_000;
const LOGO_X       = 3.0;
const LOGO_SCALE   = 2.5;
const CONVERGE_DUR = 1.7;
const MAX_DELAY    = 0.55;
const SAMPLE_RES   = 600;

/* spring / repulsion */
const SPRING_K     = 0.045;
const DAMPING      = 0.80;
const REPEL_RADIUS = 1.1;
const REPEL_FORCE  = 0.14;
const INTERACT_R   = 3.2;
const HALF_H       = Math.tan((62 / 2) * (Math.PI / 180)) * 8;

/* portal wave-ring scatter ──────────────────────────────────────────────────
   A Gaussian ring at radius waveR = portalProgress × WAVE_MAX_R expands from
   the wormhole mouth outward, matching the card's growing edge.
   Only particles AT the ring boundary are pushed hard; inside/outside barely
   wobble — creating a clean ripple that travels with the card.
   Spring + damping returns everything home automatically ("shrink back").    */
const BURST_K_RING = 0.55;  // ring push strength
const WAVE_MAX_R   = 4.8;   // max ring radius in world units (~= card half-diagonal)
const WAVE_W       = 1.8;   // ring softness (world units) — wider = more particles feel the wave

/* tube tunnel */
const TUBE_RADIUS   = 12.0;         // larger → bigger wormhole on screen
const TUBE_RINGS    = 120;
const TUBE_PER_RING = Math.ceil(COUNT / TUBE_RINGS);
const TUBE_NEAR     = 6.5;
const TUBE_FAR      = -28;
const TUBE_LEN      = TUBE_NEAR - TUBE_FAR;
const TUBE_TRAVEL   = 35;
const TUBE_AUTO     = 0.22;         // slightly faster idle drift
/* ring markers */
const RING_INTERVAL = 6;            // every Nth ring blazes
const RING_THRESHOLD = 0.38;        // depth at which ring starts to glow

/* shared blend value — written by Scene's scroll handler, read by depth layers */
let _statsBlend = 0;

/* ── logo sampler ────────────────────────────────────────────────────── */
async function sampleLogo(url: string, count: number): Promise<Float32Array> {
  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => {
      const cv  = document.createElement("canvas");
      cv.width  = SAMPLE_RES;
      cv.height = SAMPLE_RES;
      const ctx = cv.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, SAMPLE_RES, SAMPLE_RES);
      ctx.drawImage(img, 0, 0, SAMPLE_RES, SAMPLE_RES);
      const px = ctx.getImageData(0, 0, SAMPLE_RES, SAMPLE_RES).data;

      const STEP = 6;
      const seen = new Set<number>();
      const gridPts: [number, number][] = [];
      for (let y = 0; y < SAMPLE_RES; y++) {
        for (let x = 0; x < SAMPLE_RES; x++) {
          const idx   = (y * SAMPLE_RES + x) * 4;
          const lum   = (px[idx] + px[idx + 1] + px[idx + 2]) / 3;
          const alpha = px[idx + 3];
          if (lum < 140 || (alpha > 100 && lum < 210)) {
            const gx  = Math.round(x / STEP) * STEP;
            const gy  = Math.round(y / STEP) * STEP;
            const key = gy * 1024 + gx;
            if (!seen.has(key)) { seen.add(key); gridPts.push([gx, gy]); }
          }
        }
      }

      if (gridPts.length === 0) {
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const t = Math.random(), s = Math.floor(Math.random() * 4);
          let fx = 0, fy = 0;
          switch (s) { case 0: fx=t;     fy=1-t;  break; case 1: fx=1-t;  fy=-t;    break;
                       case 2: fx=-t;    fy=-(1-t);break; case 3: fx=-(1-t);fy=t;   break; }
          pos[i*3]=fx*LOGO_SCALE+LOGO_X; pos[i*3+1]=fy*LOGO_SCALE; pos[i*3+2]=(Math.random()-.5)*.5;
        }
        resolve(pos); return;
      }

      let minX=SAMPLE_RES,maxX=0,minY=SAMPLE_RES,maxY=0;
      for (const [x,y] of gridPts) {
        if(x<minX)minX=x; if(x>maxX)maxX=x; if(y<minY)minY=y; if(y>maxY)maxY=y;
      }
      const cxPx=(minX+maxX)/2, cyPx=(minY+maxY)/2;
      const span=Math.max(maxX-minX,maxY-minY);

      const pos = new Float32Array(count * 3);
      if (count <= gridPts.length) {
        const stride = gridPts.length / count;
        for (let i = 0; i < count; i++) {
          const src=gridPts[Math.floor(i*stride)];
          pos[i*3]=((src[0]-cxPx)/span)*LOGO_SCALE*2+LOGO_X;
          pos[i*3+1]=-((src[1]-cyPx)/span)*LOGO_SCALE*2;
          pos[i*3+2]=0;
        }
      } else {
        for (let i = 0; i < count; i++) {
          const src=gridPts[i%gridPts.length];
          const jitter=i>=gridPts.length?STEP*.25:0;
          const gx=src[0]+(Math.random()-.5)*jitter;
          const gy=src[1]+(Math.random()-.5)*jitter;
          pos[i*3]=((gx-cxPx)/span)*LOGO_SCALE*2+LOGO_X;
          pos[i*3+1]=-((gy-cyPx)/span)*LOGO_SCALE*2;
          pos[i*3+2]=0;
        }
      }
      resolve(pos);
    };

    img.onerror = () => {
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const t = Math.random(), s = Math.floor(Math.random() * 4);
        let fx=0,fy=0;
        switch(s){case 0:fx=t;fy=1-t;break;case 1:fx=1-t;fy=-t;break;
                  case 2:fx=-t;fy=-(1-t);break;case 3:fx=-(1-t);fy=t;break;}
        pos[i*3]=fx*LOGO_SCALE+LOGO_X; pos[i*3+1]=fy*LOGO_SCALE; pos[i*3+2]=(Math.random()-.5)*.5;
      }
      resolve(pos);
    };

    img.src = url;
  });
}

/* ── 3-D sphere formation (stats section) ───────────────────────────── */
const SPHERE_R       = 5.8;   // world-space radius
const SPHERE_SURFACE = 2700;  // particles placed on the sphere surface

function generateSphere(count: number): Float32Array {
  const pos         = new Float32Array(count * 3);
  /* Fibonacci / golden-angle distribution gives near-uniform sphere coverage */
  const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // ≈ 2.3998 rad
  let idx = 0;

  /* Surface layer */
  const surface = Math.min(SPHERE_SURFACE, count);
  for (let i = 0; i < surface; i++) {
    const y     =  1 - (i / (surface - 1)) * 2;            // top → bottom
    const r     =  Math.sqrt(Math.max(0, 1 - y * y));
    const theta =  goldenAngle * i;
    pos[idx*3]   =  SPHERE_R * r * Math.cos(theta);
    pos[idx*3+1] =  SPHERE_R * y;
    pos[idx*3+2] =  SPHERE_R * r * Math.sin(theta);
    idx++;
  }

  /* Inner nebula cloud — atmospheric depth inside the sphere */
  while (idx < count) {
    const theta =  Math.random() * Math.PI * 2;
    const phi   =  Math.acos(2 * Math.random() - 1);
    const r     =  SPHERE_R * (0.22 + Math.random() * 0.68);
    pos[idx*3]   =  r * Math.sin(phi) * Math.cos(theta);
    pos[idx*3+1] =  r * Math.cos(phi);
    pos[idx*3+2] =  r * Math.sin(phi) * Math.sin(theta);
    idx++;
  }
  return pos;
}

/* ── tube generator ──────────────────────────────────────────────────── */
/**
 * Places particles on a long cylinder (tube) along Z.
 * Slight helix rotation per ring for a clean mathematical corkscrew.
 */
function generateTube(count: number): Float32Array {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const ring   = Math.floor(i / TUBE_PER_RING);
    const inRing = i % TUBE_PER_RING;
    const angle  = (inRing / TUBE_PER_RING) * Math.PI * 2 + ring * 0.13;
    const z      = TUBE_FAR + (ring / TUBE_RINGS) * TUBE_LEN;
    const r      = TUBE_RADIUS;
    pos[i*3]     = r * Math.cos(angle);
    pos[i*3 + 1] = r * Math.sin(angle);
    pos[i*3 + 2] = z;
  }
  return pos;
}

/* ── responsive logo layout ──────────────────────────────────────────────
   Landscape: logo sits on the right (original look), shrunk if the viewport
   is too narrow to hold it.  Portrait / phones: logo is centred in the upper
   part of the screen so the hero copy can sit underneath it.               */
function logoLayout(aspect: number) {
  const halfW = HALF_H * aspect;
  if (aspect < 0.95) {
    const s = Math.min(aspect < 0.6 ? 0.52 : 0.72, (halfW * 1.7) / (LOGO_SCALE * 2));
    return { s, ox: 0, oy: HALF_H * 0.5 };
  }
  const s = Math.min(1, halfW / (LOGO_X + LOGO_SCALE + 0.4));
  return { s, ox: LOGO_X * s, oy: 0 };
}

/* ── easing ──────────────────────────────────────────────────────────── */
function easeInOut3(t: number): number {
  return t < 0.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
}

/* ── shaders ─────────────────────────────────────────────────────────── */
/* Uniforms:
 *  uScrollSpeed — decays each frame; slightly enlarges points during fast scroll
 *  uTubeBlend   — 0→1 as portfolio enters view; shifts particle colour white→blue
 */
const vert = /* glsl */`
  attribute float aBrightness;
  varying   float vBrightness;
  uniform   float uScrollSpeed;
  uniform   float uTubeBlend;   /* 0 = scatter mode, 1 = tunnel fully active */

  void main() {
    vBrightness = aBrightness;
    vec4 mv     = modelViewMatrix * vec4(position, 1.0);
    float depth = -mv.z;

    float boost     = 1.0 + uScrollSpeed * 0.45;
    float baseSize  = 2.2 + vBrightness * 1.0;

    /* In scatter mode, depth-divide makes near particles huge (messy blobs).
       Cap the depth divisor so no particle exceeds ~3.5 px in scatter mode.
       In tunnel mode, bright tube particles grow naturally; dim scatter ones
       stay tiny (≈ distant stars) via the brightness-based size reduction. */
    float depthDiv  = mix(min(14.0 / depth, 1.9),   /* scatter: capped      */
                          14.0 / depth,              /* tunnel:  natural     */
                          uTubeBlend);

    /* Shrink dim particles when tunnel is active → starfield, not blobs */
    float dimShrink = mix(1.0, max(0.18, vBrightness * 2.2), uTubeBlend);

    gl_PointSize = baseSize * boost * depthDiv * dimShrink;
    /* Hard cap — never exceed 5 px so no particle becomes a beach ball */
    gl_PointSize = min(gl_PointSize, 5.0);
    gl_Position  = projectionMatrix * mv;
  }
`;

const frag = /* glsl */`
  varying float vBrightness;
  uniform float uTubeBlend;

  void main() {
    vec2  c = gl_PointCoord - 0.5;
    float r = dot(c, c);
    if (r > 0.25) discard;
    float edge = 1.0 - smoothstep(0.08, 0.25, r);
    /* Hot-core spike — bright particles glow intensely at their centre */
    float core  = exp(-r * 14.0) * vBrightness * vBrightness * 1.6;
    float alpha = edge * (0.38 + vBrightness * 0.88) + core * uTubeBlend;

    float visFade = mix(1.0, smoothstep(0.0, 0.13, vBrightness), uTubeBlend);
    alpha *= visFade;

    vec3 col = vec3(1.0);

    gl_FragColor = vec4(col, alpha);
  }
`;

/* ── vanishing-point glow (rendered behind the particles) ────────────── */
const glowVert = /* glsl */`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`;
const glowFrag = /* glsl */`
  varying vec2 vUv;
  uniform float uOp;
  uniform float uTime;

  void main() {
    float r      = length(vUv - 0.5) * 2.0;
    /* three-layer bloom: wide nebula halo + mid corona + tight hot core */
    float nebula = exp(-r * r * 0.9) * 0.35;
    float corona = exp(-r * r * 4.5) * 0.55;
    float core   = exp(-r * r * 26.0) * 1.20;
    /* gentle breathe — multi-frequency so it never feels looped */
    float pulse  = 0.88 + sin(uTime * 0.55) * 0.06 + sin(uTime * 1.3) * 0.03;
    float glow   = (nebula + corona + core) * pulse;
    /* colour: deep indigo nebula → electric cyan corona → white-hot core */
    vec3  deep   = vec3(0.08, 0.15, 0.72);
    vec3  mid    = vec3(0.30, 0.72, 1.00);
    vec3  hot    = vec3(0.90, 0.97, 1.00);
    vec3  col    = mix(deep, mid,  smoothstep(0.0, 0.65, 1.0 - r));
    col          = mix(col,  hot,  exp(-r * r * 18.0));
    gl_FragColor = vec4(col, glow * uOp);
  }
`;

function TunnelGlow() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader:   glowVert,
    fragmentShader: glowFrag,
    uniforms:       { uOp: { value: 0.0 }, uTime: { value: 0.0 } },
    transparent:    true,
    depthWrite:     false,
    blending:       THREE.AdditiveBlending,
  }), []);

  useFrame(({ clock }) => {
    const t    = clock.getElapsedTime();
    const sp3  = getPortfolioSpiralBlend();
    const spe3 = sp3 * sp3 * (3 - 2 * sp3);
    mat.uniforms.uTime.value = t;
    mat.uniforms.uOp.value   = spe3 * 0.72;
  });

  /* plane at TUBE_FAR where the path offset is 0 — keeps glow centered */
  return (
    <mesh position={[0, 0, -28]}>
      <planeGeometry args={[46, 46]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

/* ── tunnel ring markers ─────────────────────────────────────────────── */
/**
 * Evenly-spaced circle outlines that travel along the tube Z axis in sync
 * with the particle stream. Each ring brightens as it approaches the camera
 * and fades before passing through, giving the sensation of rushing through
 * a corridor of glowing hoops.
 */
const RING_COUNT  = 20;
const RING_SEG    = 64;
const RING_Z_STEP = TUBE_LEN / RING_COUNT;

function TunnelRings() {
  const ringGeos = useMemo(() =>
    Array.from({ length: RING_COUNT }, () => {
      const pts: number[] = [];
      for (let s = 0; s <= RING_SEG; s++) {
        const a = (s / RING_SEG) * Math.PI * 2;
        const r = TUBE_RADIUS * 0.92;
        pts.push(Math.cos(a) * r, Math.sin(a) * r, 0);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pts), 3));
      return geo;
    }), []);

  const ringMats = useMemo(() =>
    Array.from({ length: RING_COUNT }, () =>
      new THREE.LineBasicMaterial({
        color:       new THREE.Color(0.45, 0.78, 1.0),
        transparent: true,
        opacity:     0,
        blending:    THREE.AdditiveBlending,
        depthWrite:  false,
      })
    ), []);

  const linesRef = useRef<(THREE.Line | null)[]>([]);

  useEffect(() => () => {
    ringGeos.forEach(g => g.dispose());
    ringMats.forEach(m => m.dispose());
  }, [ringGeos, ringMats]);

  useFrame(({ clock }) => {
    const t    = clock.getElapsedTime();
    const sp3  = getPortfolioSpiralBlend();
    const spe3 = sp3 * sp3 * (3 - 2 * sp3);

    if (spe3 < 0.01) { ringMats.forEach(m => { m.opacity = 0; }); return; }

    const zOffset = getTunnelDepth() * TUBE_TRAVEL + t * TUBE_AUTO;

    linesRef.current.forEach((line, idx) => {
      if (!line) return;
      const baseZ = TUBE_FAR + idx * RING_Z_STEP;
      let worldZ  = baseZ + zOffset;
      worldZ = ((worldZ - TUBE_FAR) % TUBE_LEN + TUBE_LEN) % TUBE_LEN + TUBE_FAR;
      line.position.z = worldZ;

      const depthT   = (worldZ - TUBE_FAR) / TUBE_LEN;
      const ramp     = depthT < 0.12 ? 0 : Math.pow((depthT - 0.12) / 0.88, 1.6);
      /* fade out as ring passes near-clip so it doesn't flash through camera */
      const nearFade = depthT > 0.90 ? (1.0 - depthT) / 0.10 : 1.0;
      ringMats[idx].opacity = spe3 * ramp * nearFade * 0.52;
    });
  });

  return (
    <>
      {ringGeos.map((geo, i) => (
        <primitive
          key={i}
          object={(() => { const l = new THREE.Line(geo, ringMats[i]); return l; })()}
          ref={(el: THREE.Line | null) => { linesRef.current[i] = el; }}
        />
      ))}
    </>
  );
}

/* ── portal entrance ring ────────────────────────────────────────────── */
/**
 * A single glowing circle that travels from the far end of the tunnel toward
 * the camera as spe3 increases. When it passes through the camera it fades —
 * giving the cinematic sensation of flying into and through the portal mouth.
 */
function PortalEntrance() {
  const geo = useMemo(() => {
    const pts: number[] = [];
    for (let s = 0; s <= 128; s++) {
      const a = (s / 128) * Math.PI * 2;
      pts.push(Math.cos(a), Math.sin(a), 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pts), 3));
    return g;
  }, []);

  const mat = useMemo(() => new THREE.LineBasicMaterial({
    color:       new THREE.Color(0.55, 0.85, 1.0),
    transparent: true,
    opacity:     0,
    blending:    THREE.AdditiveBlending,
    depthWrite:  false,
  }), []);

  const obj = useMemo(() => new THREE.Line(geo, mat), [geo, mat]);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  useFrame(() => {
    const sp3  = getPortfolioSpiralBlend();
    const spe3 = sp3 * sp3 * (3 - 2 * sp3);

    if (spe3 < 0.005) { mat.opacity = 0; return; }

    /* t: 0 → 1 as spe3 goes 0 → 0.65 — the approach-and-punch-through arc */
    const t = Math.min(spe3 / 0.65, 1.0);

    /* Ring starts small (far) and grows large (near) — classic portal zoom-in */
    const scale = TUBE_RADIUS * (0.55 + t * 7.5);
    obj.scale.set(scale, scale, 1);

    /* Z: deep inside tunnel → just past camera */
    obj.position.z = -22 + t * 24;

    /* Fade in quickly, fade out as it passes through camera */
    const fadeIn  = Math.min(spe3 * 10.0, 1.0);
    const fadeOut = t > 0.78 ? Math.max(0, 1.0 - (t - 0.78) / 0.22) : 1.0;
    mat.opacity   = fadeIn * fadeOut * 0.88;
  });

  return <primitive object={obj} />;
}

/* ── depth layer shaders ─────────────────────────────────────────────── */
const depthLayerVert = /* glsl */`
  attribute float aBrightness;
  varying   float vBrightness;
  uniform   vec2  uParallax;
  uniform   float uSizeBase;
  uniform   float uFade;

  void main() {
    vBrightness  = aBrightness * uFade;
    vec3  pos    = position;
    pos.x       += uParallax.x;
    pos.y       += uParallax.y;
    vec4  mv     = modelViewMatrix * vec4(pos, 1.0);
    float depth  = max(-mv.z, 0.3);
    gl_PointSize = min((uSizeBase + vBrightness * 2.0) * (14.0 / depth), 7.0);
    gl_Position  = projectionMatrix * mv;
  }
`;

const depthLayerFrag = /* glsl */`
  varying float vBrightness;

  void main() {
    vec2  c    = gl_PointCoord - 0.5;
    float r    = dot(c, c);
    if (r > 0.25) discard;
    float edge  = 1.0 - smoothstep(0.06, 0.25, r);
    float core  = exp(-r * 20.0) * vBrightness * 1.5;
    float alpha = edge * (0.22 + vBrightness * 0.60) + core;
    gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
  }
`;

/* ── decorative depth layer ──────────────────────────────────────────── */
/**
 * A separate Points cloud rendered behind or in front of the main system.
 * Responds to mouse with a different parallax factor per layer, creating
 * a multi-plane depth illusion.  Fades out when the tunnel activates so
 * it does not compete with the wormhole effect.
 */
function DepthLayer({
  count, zMin, zMax, sizeBase, parallaxFactor, brightMin, brightMax,
}: {
  count: number; zMin: number; zMax: number;
  sizeBase: number; parallaxFactor: number;
  brightMin: number; brightMax: number;
}) {
  const mouse = useRef({ x: 0, y: 0 });

  const phases = useMemo(() => {
    const p = new Float32Array(count);
    for (let i = 0; i < count; i++) p[i] = Math.random() * Math.PI * 2;
    return p;
  }, [count]);

  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const bri = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i*3]   = (Math.random() - 0.5) * 28;
      pos[i*3+1] = (Math.random() - 0.5) * 18;
      pos[i*3+2] = zMin + Math.random() * (zMax - zMin);
      bri[i]     = brightMin + Math.random() * (brightMax - brightMin);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position",    new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aBrightness", new THREE.BufferAttribute(bri, 1));
    return g;
  }, [count, zMin, zMax, brightMin, brightMax]);

  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader:   depthLayerVert,
    fragmentShader: depthLayerFrag,
    uniforms: {
      uParallax: { value: new THREE.Vector2(0, 0) },
      uSizeBase: { value: sizeBase },
      uFade:     { value: 1.0 },
    },
    transparent: true,
    depthWrite:  false,
    blending:    THREE.AdditiveBlending,
  }), [sizeBase]);

  useEffect(() => {
    const onMouse = (e: MouseEvent) => {
      mouse.current.x =  (e.clientX / window.innerWidth  - 0.5);
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("mousemove", onMouse);
    return () => {
      window.removeEventListener("mousemove", onMouse);
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame(({ clock }) => {
    const t    = clock.getElapsedTime();
    const bArr = geo.attributes.aBrightness.array as Float32Array;

    /* per-particle twinkle at a slower, more ethereal rate than the main system */
    for (let i = 0; i < count; i++) {
      bArr[i] = brightMin + Math.abs(Math.sin(t * 0.16 + phases[i])) * (brightMax - brightMin);
    }

    /* parallax — each layer shifts by a different amount relative to mouse */
    mat.uniforms.uParallax.value.x = mouse.current.x * parallaxFactor;
    mat.uniforms.uParallax.value.y = mouse.current.y * parallaxFactor;

    /* smooth fade when tunnel activates — let the wormhole dominate */
    const sp3  = getPortfolioSpiralBlend();
    const spe3 = sp3 * sp3 * (3 - 2 * sp3);
    const target = 1.0 - spe3 * 0.92;
    mat.uniforms.uFade.value += (target - mat.uniforms.uFade.value) * 0.055;

    geo.attributes.aBrightness.needsUpdate = true;
  });

  return <points geometry={geo} material={mat} />;
}

/* ── main scene ──────────────────────────────────────────────────────── */
function Scene() {
  const phaseRef       = useRef<Phase>("scatter");
  const convergeStartT = useRef(-1);
  const mouse          = useRef({ x: 0, y: 0 });
  const scrollProg     = useRef(0);
  const statsProg      = useRef(0);
  const logoBaseRef    = useRef<Float32Array | null>(null);
  const statsBaseRef   = useRef<Float32Array | null>(null);
  const tubeBaseRef    = useRef<Float32Array | null>(null);
  const justWentLive   = useRef(false);
  const scrollSpeed    = useRef(0);
  const lastScrollY    = useRef(0);

  const data = useMemo(() => {
    const scatterPos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      scatterPos[i*3]   = (Math.random()-.5)*18;
      scatterPos[i*3+1] = (Math.random()-.5)*12;
      scatterPos[i*3+2] = (Math.random()-.5)*6;
    }
    const delays     = new Float32Array(COUNT);
    for (let i=0;i<COUNT;i++) delays[i]=Math.random()*MAX_DELAY;

    const livePos    = new Float32Array(scatterPos);
    const brightness = new Float32Array(COUNT).fill(0.3);
    /* Random phase per particle — breaks the visible index-correlated bands
       caused by the previous i*0.031 offset (every ~200 particles shared phase) */
    const phases = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      phases[i*3]   = Math.random() * Math.PI * 2;
      phases[i*3+1] = Math.random() * Math.PI * 2;
      phases[i*3+2] = Math.random() * Math.PI * 2;
    }
    const velocity   = new Float32Array(COUNT * 3);
    return { scatterPos, delays, livePos, brightness, velocity, phases };
  }, []);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position",    new THREE.BufferAttribute(data.livePos, 3));
    g.setAttribute("aBrightness", new THREE.BufferAttribute(data.brightness, 1));
    return g;
  }, [data]);

  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader:   vert,
    fragmentShader: frag,
    uniforms: {
      uScrollSpeed: { value: 0.0 },
      uTubeBlend:   { value: 0.0 },
    },
    transparent: true,
    depthWrite:  false,
    blending:    THREE.AdditiveBlending,
  }), []);

  useEffect(() => {
    sampleLogo("/logo-niolla.png", COUNT).then(pos => { logoBaseRef.current = pos; });
    statsBaseRef.current = generateSphere(COUNT);
    tubeBaseRef.current  = generateTube(COUNT);

    const unsub = particlePhase.subscribe(p => {
      phaseRef.current = p;
      if (p === "converge") convergeStartT.current = -1;
      if (p === "live")     justWentLive.current   = true;
    });

    const onMouse = (e: MouseEvent) => {
      mouse.current.x =  (e.clientX / window.innerWidth)  - 0.5;
      mouse.current.y = -((e.clientY / window.innerHeight) - 0.5);
    };

    const onScroll = () => {
      /* scroll speed — used for particle-size boost */
      const delta = Math.abs(window.scrollY - lastScrollY.current);
      scrollSpeed.current = Math.min(delta / window.innerHeight * 5, 2.0);
      lastScrollY.current = window.scrollY;

      /* hero: logo → scatter */
      const raw = (window.scrollY - window.innerHeight * 0.3) / (window.innerHeight * 0.6);
      scrollProg.current = Math.min(Math.max(raw, 0), 1);

      /* stats */
      const statsEl = document.getElementById("stats");
      if (statsEl) {
        const rect = statsEl.getBoundingClientRect();
        const raw2 = (window.innerHeight * 0.7 - rect.top) / (window.innerHeight * 0.5);
        statsProg.current = Math.min(Math.max(raw2, 0), 1);
        _statsBlend = statsProg.current;
      }

      /* wormhole tunnel — synced to the wormhole section (now #process) */
      const portEl = document.getElementById("process");
      /* phones get their own dedicated tunnel inside the Process section */
      if (portEl && window.innerWidth >= 768 && window.innerWidth > window.innerHeight) {
        const rect  = portEl.getBoundingClientRect();
        const raw3  = (window.innerHeight * 0.78 - rect.top) / (window.innerHeight * 0.52);
        const blend = Math.min(Math.max(raw3, 0), 1);
        setPortfolioSpiralBlend(blend);
        const rawDepth = (window.innerHeight - rect.top) / window.innerHeight;
        setTunnelDepth(Math.max(0, rawDepth));
        /* drive vignette opacity — smooth S-curve so corners darken gradually */
        const v = document.getElementById("niolla-vignette") as HTMLElement | null;
        if (v) v.style.opacity = String((blend * blend * (3 - 2 * blend)) * 0.90);
      } else {
        setPortfolioSpiralBlend(0);
        setTunnelDepth(0);
        const v = document.getElementById("niolla-vignette") as HTMLElement | null;
        if (v) v.style.opacity = "0";
      }
    };

    window.addEventListener("mousemove", onMouse);
    window.addEventListener("scroll",    onScroll, { passive: true });
    onScroll();

    return () => {
      unsub();
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("scroll",    onScroll);
    };
  }, []);

  /* ── render loop ─────────────────────────────────────────────────── */
  useFrame(({ clock, size, camera }) => {
    const t     = clock.getElapsedTime();
    const phase = phaseRef.current;

    /* 3-D parallax: camera drifts with the pointer on desktop and sways on its
       own on touch screens, so the particle logo always reads as a real object */
    const touch = size.width < 768;
    const px = touch ? Math.sin(t * 0.35) * 0.35 : mouse.current.x * 0.9;
    const py = touch ? Math.cos(t * 0.27) * 0.25 : mouse.current.y * 0.6;
    camera.position.x += (px - camera.position.x) * 0.04;
    camera.position.y += (py - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    const { scatterPos, delays, velocity, phases } = data;
    const posArr = geometry.attributes.position.array    as Float32Array;
    const bArr   = geometry.attributes.aBrightness.array as Float32Array;

    if (phase === "converge" && convergeStartT.current === -1) convergeStartT.current = t;

    /* decay scroll speed each frame */
    scrollSpeed.current *= 0.90;
    material.uniforms.uScrollSpeed.value = scrollSpeed.current;

    /* read portal state once per frame (written by Portfolio.tsx scroll handler) */
    const burst      = getPortalBurst();
    const portalProg = getPortalProgress();

    /* ── SCATTER ───────────────────────────────────────────────────── */
    if (phase === "scatter") {
      for (let i = 0; i < COUNT; i++) {
        const i3=i*3;
        posArr[i3]  =scatterPos[i3]  +Math.sin(t*.20+phases[i3])*.14;
        posArr[i3+1]=scatterPos[i3+1]+Math.cos(t*.17+phases[i3+1])*.14;
        posArr[i3+2]=scatterPos[i3+2]+Math.sin(t*.14+phases[i3+2])*.09;
        bArr[i]=.04+Math.abs(Math.sin(t*.28+phases[i3]))*.10;
      }
      material.uniforms.uTubeBlend.value = 0;
    }

    /* ── CONVERGE ──────────────────────────────────────────────────── */
    else if (phase === "converge") {
      const logoBase = logoBaseRef.current;
      if (!logoBase) return;

      const elapsed = convergeStartT.current < 0 ? 0 : t - convergeStartT.current;
      let allDone = true;
      const L0 = logoLayout(size.width / size.height);

      for (let i = 0; i < COUNT; i++) {
        const i3=i*3;
        const pt=Math.min(Math.max(0,(elapsed-delays[i])/CONVERGE_DUR),1);
        if(pt<1) allDone=false;
        const e=easeInOut3(pt);

        const sx=scatterPos[i3]  +Math.sin(t*.20+phases[i3])*.14;
        const sy=scatterPos[i3+1]+Math.cos(t*.17+phases[i3+1])*.14;
        const sz=scatterPos[i3+2]+Math.sin(t*.14+phases[i3+2])*.09;
        const tlx=(logoBase[i3]-LOGO_X)*L0.s+L0.ox;
        const tly=logoBase[i3+1]*L0.s+L0.oy;
        posArr[i3]  =sx+(tlx-sx)*e;
        posArr[i3+1]=sy+(tly-sy)*e;
        posArr[i3+2]=sz+(logoBase[i3+2]-sz)*e;
        bArr[i]=(.04+Math.abs(Math.sin(t*.28+phases[i3]))*.10)*(1-e)+.65*e;
      }
      material.uniforms.uTubeBlend.value = 0;

      if (allDone) particlePhase.set("live");
    }

    /* ── LIVE ──────────────────────────────────────────────────────── */
    else {
      const logoBase = logoBaseRef.current;
      if (!logoBase) return;

      if (justWentLive.current) { velocity.fill(0); justWentLive.current = false; }

      const sp   = scrollProg.current;
      const spe  = sp*sp*(3-2*sp);
      const sp2  = statsProg.current;
      const spe2 = sp2*sp2*(3-2*sp2);
      const sp3  = getPortfolioSpiralBlend();
      const spe3 = sp3*sp3*(3-2*sp3);

      /* push tube colour blend to shader */
      material.uniforms.uTubeBlend.value = spe3;

      const statsBase = statsBaseRef.current;
      const tubeBase  = tubeBaseRef.current;

      /* Z travel: scroll-driven + gentle idle drift */
      const zOffset = getTunnelDepth() * TUBE_TRAVEL + t * TUBE_AUTO;

      const aspect = size.width / size.height;
      const mwx    = mouse.current.x * 2 * HALF_H * aspect;
      const mwy    = mouse.current.y * 2 * HALF_H;
      const LL        = logoLayout(aspect);
      const dxCL      = mwx - LL.ox;
      const dyCL      = mwy - LL.oy;
      const cursorNear = spe < 0.25 && spe2 < 0.1 &&
        (dxCL*dxCL + dyCL*dyCL) < INTERACT_R*INTERACT_R;

      /* Sphere rotation — Y-axis spin + gentle oscillating X-tilt */
      const cosY    =  Math.cos(t * 0.08);
      const sinY    =  Math.sin(t * 0.08);
      const tiltAng =  Math.sin(t * 0.055) * 0.18;   // ±10° gentle organic wobble
      const cosT    =  Math.cos(tiltAng);
      const sinT    =  Math.sin(tiltAng);

      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        let sphereNZ = 0;   /* rotated Z of sphere position — used for depth brightness */
        const lx=(logoBase[i3]-LOGO_X)*LL.s+LL.ox, ly=logoBase[i3+1]*LL.s+LL.oy, lz=logoBase[i3+2];

        const drift = spe2 > 0 ? 0 : spe;
        const sx=scatterPos[i3]  +Math.sin(t*.20+phases[i3])*.14*drift;
        const sy=scatterPos[i3+1]+Math.cos(t*.17+phases[i3+1])*.14*drift;
        const sz=scatterPos[i3+2];

        let targetX: number, targetY: number, targetZ: number;
        let tubeBoost = 0;
        let inTube    = false;

        if (spe2 > 0 && statsBase) {
          /* 3-D sphere rotation: Y-axis spin + oscillating X-tilt */
          const bx  = statsBase[i3], by  = statsBase[i3+1], bz0 = statsBase[i3+2];

          /* Step 1 — rotate around Y axis */
          const rx1 =  bx * cosY + bz0 * sinY;
          const rz1 = -bx * sinY + bz0 * cosY;

          /* Step 2 — apply gentle X-axis tilt */
          const rx  =  rx1;
          const ry  =  by  * cosT - rz1 * sinT;
          const rz  =  by  * sinT + rz1 * cosT;

          /* Save rotated Z for depth-based brightness (front bright, back dim) */
          sphereNZ  =  rz;

          const statsX     = scatterPos[i3]   + (rx - scatterPos[i3])   * spe2;
          const statsY     = scatterPos[i3+1] + (ry - scatterPos[i3+1]) * spe2;
          const statsZ_tgt = scatterPos[i3+2] + (rz - scatterPos[i3+2]) * spe2;
          targetZ = statsZ_tgt;
          let tx = statsX, ty = statsY;

          if (spe3 > 0.001 && tubeBase) {
            inTube = true;

            /* ring / in-ring index — needed for position AND brightness */
            const ring   = Math.floor(i / TUBE_PER_RING);
            const inRing = i % TUBE_PER_RING;

            /* wrap Z for seamless infinite tunnel */
            const baseZ = TUBE_FAR + (ring / TUBE_RINGS) * TUBE_LEN;
            let worldZ  = baseZ + zOffset;
            worldZ = ((worldZ - TUBE_FAR) % TUBE_LEN + TUBE_LEN) % TUBE_LEN + TUBE_FAR;

            /* depth: 0 = far end, 1 = near camera */
            const depthT = (worldZ - TUBE_FAR) / TUBE_LEN;

            /* Curved wormhole path ─────────────────────────────────────────
               sin(depthT*PI) = 0 at both ends → rings stay centered near
               camera and near the far glow; peak offset at mid-depth.
               bendAngle rotates slowly so the bend direction drifts over
               time, making the wormhole feel alive rather than static.     */
            /* High-frequency turbulence layered on the main bend */
            const bendAngle = t * 0.04;
            const bendMag   = 1.55 * Math.sin(depthT * Math.PI);
            const turbX     = 0.30 * Math.sin(depthT * Math.PI * 3.2 + t * 0.11 + 1.0);
            const turbY     = 0.26 * Math.sin(depthT * Math.PI * 2.8 + t * 0.09 + 2.3);
            const pathXOff  = bendMag * Math.cos(bendAngle) + turbX;
            const pathYOff  = bendMag * Math.sin(bendAngle)
                            + 0.78 * Math.sin(depthT * Math.PI * 2.0) + turbY;

            /* Dynamic radius: ripple wave (tube breathes) + per-particle wobble */
            const radiusRipple = 0.17 * Math.sin(depthT * Math.PI * 4.5 - t * 2.4);
            const wobble       = 0.06 * Math.sin(t * 2.2 + phases[i3]);
            const dynR         = TUBE_RADIUS + radiusRipple + wobble;

            /* Final position: angle computed directly, includes slow rotation */
            const baseAngle = (inRing / TUBE_PER_RING) * Math.PI * 2 + ring * 0.13;
            const finalAng  = baseAngle + t * 0.012 * spe3;
            const tubeX     = dynR * Math.cos(finalAng) + pathXOff;
            const tubeY     = dynR * Math.sin(finalAng) + pathYOff;

            tx = statsX + (tubeX - statsX) * spe3;
            ty = statsY + (tubeY - statsY) * spe3;
            targetZ = statsZ_tgt * (1 - spe3) + worldZ * spe3;

            /* Brightness: depth gradient + ring shimmer + energy pulse waves
               sin² gives sharp bright peaks traveling far → near           */
            const shimmer    = Math.sin(t * 1.8  + ring * 0.52) * 0.05;
            const rawPulse   = Math.sin(depthT * Math.PI * 6.0 - t * 3.8);
            const pulseWave  = rawPulse > 0 ? rawPulse * rawPulse * 0.40 : 0;
            const depthCurve = depthT * depthT * (3 - 2 * depthT);
            tubeBoost = spe3 * (depthCurve * 0.82 + shimmer * depthT + pulseWave * depthT);

            /* blazing marker ring */
            if (ring % RING_INTERVAL === 0 && depthT > RING_THRESHOLD) {
              const t2 = (depthT - RING_THRESHOLD) / (1.0 - RING_THRESHOLD);
              tubeBoost += spe3 * t2 * t2 * 1.35;
            }
          }

          targetX = tx;
          targetY = ty;
        } else {
          targetX = lx + (sx-lx)*spe;
          targetY = ly + (sy-ly)*spe;
          targetZ = lz + (sz-lz)*spe;
        }

        const dx=posArr[i3]  -targetX;
        const dy=posArr[i3+1]-targetY;
        const dz=posArr[i3+2]-targetZ;

        velocity[i3]   -= SPRING_K * dx;
        velocity[i3+1] -= SPRING_K * dy;
        /* no spring on Z in tube mode — wrap must be instantaneous */
        if (!inTube) velocity[i3+2] -= SPRING_K * dz;

        /* Vortex pull — when portal opens, background stars gently spiral inward */
        if (spe3 > 0.02 && !inTube && spe2 < 0.4) {
          const pull = spe3 * 0.0018;
          velocity[i3]   -= posArr[i3]   * pull;
          velocity[i3+1] -= posArr[i3+1] * pull;
        }

        if (cursorNear) {
          const rx=posArr[i3]-mwx, ry=posArr[i3+1]-mwy;
          const d2=rx*rx+ry*ry;
          if (d2 > 0.0001 && d2 < REPEL_RADIUS*REPEL_RADIUS) {
            const d=Math.sqrt(d2), f=(REPEL_RADIUS-d)/REPEL_RADIUS*REPEL_FORCE;
            velocity[i3]  +=(rx/d)*f;
            velocity[i3+1]+=(ry/d)*f;
          }
        }

        /* ── Portal wormhole wave-ring scatter ──────────────────────────
           A Gaussian ring travels outward from the wormhole mouth, matching
           the card's growing edge (waveR = portalProg × WAVE_MAX_R).
           Particles AT the ring boundary receive a strong outward push;
           particles inside / outside the wave front barely feel it.
           The result is a clean ripple that stretches WITH the card.
           Spring + damping pull everything home ("shrink back") for free.  */
        if (burst > 0.005 && !inTube) {
          const bpx = posArr[i3], bpy = posArr[i3+1];
          const bd  = Math.sqrt(bpx*bpx + bpy*bpy);
          /* Gaussian ring centred at the card's current world-space edge */
          const waveR      = portalProg * WAVE_MAX_R;
          const ringDist   = Math.abs(bd - waveR);
          const ringFactor = Math.exp(-ringDist * ringDist / (WAVE_W * WAVE_W));

          if (bd > 0.01) {
            const f = burst * BURST_K_RING * ringFactor;
            velocity[i3]   += (bpx / bd) * f;
            velocity[i3+1] += (bpy / bd) * f;
          }
          /* Z flutter: half fly toward camera, half away — 3-D depth feel */
          velocity[i3+2] += (phases[i3] > Math.PI ? 1 : -1) * burst * ringFactor * 0.058;

          /* Brightness flare — ring particles glow white-hot as the wave passes */
          const flare = burst * ringFactor * 0.72;
          if (flare > 0.005) bArr[i] = Math.min(1.0, bArr[i] + flare);
        }

        velocity[i3]  *=DAMPING;
        velocity[i3+1]*=DAMPING;
        velocity[i3+2]*=DAMPING;

        posArr[i3]  +=velocity[i3];
        posArr[i3+1]+=velocity[i3+1];
        posArr[i3+2]+=velocity[i3+2];

        /* direct Z placement in tube to avoid spring-fight with wrap */
        if (inTube) { posArr[i3+2]=targetZ; velocity[i3+2]=0; }

        /* brightness */
        const logoB    = Math.max(.60, Math.min(1.00, .62+Math.sqrt(dx*dx+dy*dy)*1.2));
        /* Scatter twinkle — halved range so background reads as distant stars */
        const scatterB = .05+Math.abs(Math.sin(t*.28+phases[i3]))*.10;

        /* Sphere brightness — depth-shaded so front hemisphere glows, back falls dark */
        let starB: number;
        if (statsBase && i < SPHERE_SURFACE) {
          /* Depth shading: nZ = -1 (back) → +1 (front camera-facing)
             maps to brightness 0.22 → 1.0 — creates the 3-D illusion */
          const nZ     = sphereNZ / SPHERE_R;                         // normalised Z
          const depthB = 0.22 + 0.78 * (nZ * 0.5 + 0.5);
          const blen   = Math.sqrt(statsBase[i3]*statsBase[i3] + statsBase[i3+1]*statsBase[i3+1] + statsBase[i3+2]*statsBase[i3+2]);
          const pulse  = 0.86 + Math.sin(t * 1.55 + blen * 0.35) * 0.14;
          starB = depthB * 0.92 * pulse;
        } else {
          /* Inner nebula cloud: gentle dim twinkle */
          starB = 0.04 + Math.abs(Math.sin(t * 0.24 + phases[i3])) * 0.10;
        }

        if (spe2 > 0) {
          const starPulse = spe3>0 ? Math.sin(t*2.2+i*.02)*.09*spe3 : 0;
          /* Fade starburst base to near-zero when tunnel activates */
          const baseB = starB * (1.0 - spe3 * 0.94);
          bArr[i] = scatterB*(1-spe2) + (baseB + starPulse + tubeBoost)*spe2;
        } else {
          bArr[i] = logoB*(1-spe) + scatterB*spe;
        }

      }
    }

    geometry.attributes.position.needsUpdate    = true;
    geometry.attributes.aBrightness.needsUpdate = true;
  });

  return (
    <>
      <PortalEntrance />
      <points geometry={geometry} material={material} />
    </>
  );
}

/* ── export ──────────────────────────────────────────────────────────── */
export default function ParticleSystem() {
  return (
    <div style={{ position:"fixed", inset:0, zIndex:0, pointerEvents:"none" }}>
      <Canvas
        style={{ width:"100%", height:"100%" }}
        dpr={[1, 1.5]}
        camera={{ position:[0,0,8], fov:62 }}
        gl={{ alpha:true, antialias:true, powerPreference:"high-performance" }}
      >
        <Scene />
      </Canvas>

      {/* Cinematic vignette — darkens corners during tunnel, framing the wormhole.
          Opacity is driven by the portfolio scroll blend via the scroll handler
          in Scene's useEffect which writes to this element's style directly. */}
      <div
        id="niolla-vignette"
        style={{
          position:   "absolute",
          inset:      0,
          background: "radial-gradient(ellipse 80% 80% at 50% 52%, transparent 36%, rgba(8,8,8,0.96) 100%)",
          opacity:    0,
          transition: "opacity 1.0s ease",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
