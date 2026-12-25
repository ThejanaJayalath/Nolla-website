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
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { particlePhase } from "@/lib/particlePhase";
import { generateGlobe, type Globe } from "@/lib/globeData";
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
const LITE         = typeof window !== "undefined" && (window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches);
/* adaptive quality: flipped on by PerformanceMonitor when the device cannot hold ~50fps */
const Q = { slow: false, n: 0, last: 0, par: 0 };
const COUNT        = LITE ? 2_000 : 3_000;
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

/* ── globe radius (world units) ── */
const SPHERE_R = 5.8;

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

/* normalised pointer (−1…1) for the formation parallax */
const PTR_N = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener("pointermove", e => { PTR_N.x = (e.clientX / window.innerWidth) * 2 - 1; PTR_N.y = (e.clientY / window.innerHeight) * 2 - 1; }, { passive: true });
}

/* ── section formations ───────────────────────────────────────────────────
   After the globe, the same 4 000 particles morph into a new 3-D shape for
   every section, so the whole page reads as ONE continuous particle film.   */
type FormId = "wave" | "torus" | "helix" | "lattice" | "logo" | "burst" | "rings" | "dna" | "galaxy" | "sphere" | "milky";
const _f = { x: 0, y: 0, z: 0 };
function formTarget(id: FormId, i: number, t: number, w: number) {
  switch (id) {
    case "wave": {
      const col = i % 80, row = (i / 80) | 0;           // 80 × 50 grid
      const x = (col / 79 - 0.5) * 24 * w;
      const z = (row / 49 - 0.5) * 16 - 2;
      _f.x = x;
      _f.y = -1.6 + 1.05 * Math.sin(x * 0.45 + t * 0.9) + 0.8 * Math.sin(z * 0.62 - t * 0.7) + 0.25 * Math.sin((x + z) * 0.9 + t * 1.6);
      _f.z = z; break;
    }
    case "helix": {
      const strand = i & 1, s = (i >> 1) / (COUNT / 2);
      const y = (s - 0.5) * 11;
      const ang = s * 3.4 * Math.PI * 2 + t * 0.7 + strand * Math.PI;
      let r = 2.0 * Math.max(0.55, w);
      let k = 1;
      if (i % 7 === 0) k = (((i * 0.618) % 1) * 2 - 1);  // rungs between the strands
      _f.x = r * Math.cos(ang) * k; _f.y = y; _f.z = r * Math.sin(ang) * k; break;
    }
    case "torus": {
      const th = ((i * 0.61803398875) % 1) * Math.PI * 2, ph = ((i * 0.7548776662) % 1) * Math.PI * 2;
      const R = 3.7 * Math.max(0.6, w), r = 1.25 * Math.max(0.6, w);
      let x = (R + r * Math.cos(ph)) * Math.cos(th), y = r * Math.sin(ph), z = (R + r * Math.cos(ph)) * Math.sin(th);
      const a = t * 0.25, ca = Math.cos(a), sa = Math.sin(a);
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      const tl = 1.05, ct = Math.cos(tl), st = Math.sin(tl);
      _f.x = x1; _f.y = y * ct - z1 * st; _f.z = y * st + z1 * ct; break;
    }
    case "lattice": {
      const n = 16, ix = i % n, iy = ((i / n) | 0) % n, iz = ((i / (n * n)) | 0) % n;
      const sp = 0.62 * Math.max(0.6, w);
      let x = (ix - 7.5) * sp, y = (iy - 7.5) * sp, z = (iz - 7.5) * sp;
      const pulse = 1 + 0.05 * Math.sin(t * 1.1 + ix * 0.4 + iy * 0.3);
      x *= pulse; y *= pulse; z *= pulse;
      const a = t * 0.2, ca = Math.cos(a), sa = Math.sin(a);
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      const b = t * 0.13 + 0.5, cb = Math.cos(b), sb = Math.sin(b);
      _f.x = x1; _f.y = y * cb - z1 * sb; _f.z = y * sb + z1 * cb; break;
    }
    case "burst": {                                   // warp exit: streams radiate from one point
      const k = i + 0.5, y0 = 1 - 2 * ((k * 0.61803398875) % 1), rr = Math.sqrt(Math.max(0, 1 - y0 * y0)), th = k * 2.399963;
      const f = ((i * 0.381966) % 1 + t * 0.09) % 1;
      const r = (0.5 + f * 7.5) * Math.max(0.65, w);
      _f.x = Math.cos(th) * rr * r * 1.25; _f.y = y0 * r * 0.8; _f.z = Math.sin(th) * rr * r - 2; break;
    }
    case "rings": {                                   // gyroscope: three counter-rotating orbits
      const k = i % 3, a = (((i / 3) | 0) / (COUNT / 3)) * Math.PI * 2 + t * (0.35 + k * 0.12) * (k === 1 ? -1 : 1);
      const R = (2.6 + k * 1.05) * Math.max(0.65, w);
      let x = Math.cos(a) * R, y = Math.sin(a) * R, z = 0;
      const tx = t * (0.22 + k * 0.1) + k * 1.1, ty = k * 1.05 + t * 0.12;
      const y1 = y * Math.cos(tx) - z * Math.sin(tx), z1 = y * Math.sin(tx) + z * Math.cos(tx);
      _f.x = x * Math.cos(ty) + z1 * Math.sin(ty); _f.y = y1; _f.z = -x * Math.sin(ty) + z1 * Math.cos(ty); break;
    }
    case "dna": {                                     // tall vertical double helix with base-pair rungs
      const strand = i & 1, s2 = (i >> 1) / (COUNT / 2);
      const y = (s2 - 0.5) * 12;
      const ang = s2 * 4.6 * Math.PI * 2 + t * 0.9 + strand * Math.PI;
      const r = 1.9 * Math.max(0.7, Math.min(1.2, w)); let k = 1;
      if (i % 9 === 0) k = (((i * 0.618) % 1) * 2 - 1);
      _f.x = r * Math.cos(ang) * k; _f.y = y; _f.z = r * Math.sin(ang) * k; break;
    }
    case "galaxy": {                                  // spiral galaxy with a bright core
      const u = ((i * 0.61803398875) % 1), arm = i % 3;
      const r = Math.sqrt(u) * 6.6 * Math.max(0.7, w);
      const a = arm * (Math.PI * 2 / 3) + r * 0.85 + t * 0.14 + (((i * 0.7548776662) % 1) - 0.5) * 0.5;
      const x = Math.cos(a) * r, z = Math.sin(a) * r, y = (((i * 0.3247) % 1) - 0.5) * 0.7 * (1.2 - u);
      const tl = 0.95, ct = Math.cos(tl), st = Math.sin(tl);
      _f.x = x; _f.y = y * ct - z * st; _f.z = y * st + z * ct; break;
    }
    case "sphere": {                                  // meridian globe — the "reach us" network
      const M = 28, m = i % M, u = ((i / M) | 0) / (COUNT / M);
      const lat = (u - 0.5) * Math.PI, lon = (m / M) * Math.PI * 2 + t * 0.22;
      const R = 3.9 * Math.max(0.65, w);
      const x = Math.cos(lat) * Math.cos(lon) * R, y = Math.sin(lat) * R, z = Math.cos(lat) * Math.sin(lon) * R;
      const tl = 0.4, ct = Math.cos(tl), st = Math.sin(tl);
      _f.x = x; _f.y = y * ct - z * st; _f.z = y * st + z * ct; break;
    }
    case "milky": {                                   // Mandakini: a spinning barred spiral galaxy, bright core, two main arms
      const u = ((i * 0.61803398875) % 1), v = ((i * 0.7548776662) % 1), q = ((i * 0.5698402909) % 1);
      const ww = Math.max(0.7, Math.min(1.3, w));
      let x: number, y: number, z: number;
      if (u < 0.2) {                                   // dense glowing bulge
        const r = Math.pow(v, 1.7) * 1.7 * ww, a = q * Math.PI * 2 + t * 0.9 / (r + 0.5);
        x = Math.cos(a) * r * 1.25; z = Math.sin(a) * r; y = (((i * 0.3247) % 1) - 0.5) * 0.9 * (1.4 - r / 2);
      } else {                                         // logarithmic spiral arms, differential rotation
        const arm = i % 4 < 3 ? i % 2 : 2;               // 2 strong arms + a faint third
        const r = (0.9 + Math.pow(v, 0.72) * 7.4) * ww;
        const off = (q - 0.5) * (0.5 + r * 0.16) * (arm === 2 ? 2.2 : 1) + (((i * 0.41421) % 1) - 0.5) * 0.25;
        const a = arm * Math.PI + 1.95 * Math.log(r / ww + 0.35) * 1.9 + off / (r + 0.5) + t * 0.5 / Math.sqrt(r + 0.8);
        x = Math.cos(a) * r * 1.25; z = Math.sin(a) * r; y = (((i * 0.2360679775) % 1) - 0.5) * 0.35;
      }
      const tl = 1.0, ct = Math.cos(tl), st = Math.sin(tl);
      const y1 = y * ct - z * st, z1 = y * st + z * ct;
      const rz = -0.3, cr = Math.cos(rz), sr = Math.sin(rz);
      _f.x = x * cr - y1 * sr; _f.y = x * sr + y1 * cr; _f.z = z1 - 0.5; break;
    }
    default: _f.x = 0; _f.y = 0; _f.z = 0;
  }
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
  uniform   float uLight;
  uniform   float uSizeK;       /* <1 on phones so the logo/globe dots stay crisp */

  void main() {
    vBrightness = aBrightness;
    vec4 mv     = modelViewMatrix * vec4(position, 1.0);
    float depth = -mv.z;

    float boost     = 1.0 + uScrollSpeed * 0.45;
    float baseSize  = mix(1.2 + vBrightness * 0.7, 2.9 + vBrightness * 1.1, uTubeBlend);

    /* In scatter mode, depth-divide makes near particles huge (messy blobs).
       Cap the depth divisor so no particle exceeds ~3.5 px in scatter mode.
       In tunnel mode, bright tube particles grow naturally; dim scatter ones
       stay tiny (≈ distant stars) via the brightness-based size reduction. */
    float depthDiv  = mix(min(14.0 / depth, 1.45),   /* scatter: capped      */
                          14.0 / depth,              /* tunnel:  natural     */
                          uTubeBlend);

    /* Shrink dim particles when tunnel is active → starfield, not blobs */
    float dimShrink = mix(1.0, max(0.18, vBrightness * 2.2), uTubeBlend);

    gl_PointSize = baseSize * boost * depthDiv * dimShrink * uSizeK * mix(1.0, mix(1.3, 1.9, uTubeBlend), uLight);
    /* Hard cap — never exceed 5 px so no particle becomes a beach ball */
    gl_PointSize = clamp(gl_PointSize, 0.8, mix(2.7, 5.0, uTubeBlend));
    gl_Position  = projectionMatrix * mv;
  }
`;

const frag = /* glsl */`
  varying float vBrightness;
  uniform float uTubeBlend;
  uniform float uLight;        /* 1 in light theme: dark-indigo ink, normal blending */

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

    /* light theme colour is pre-inverted (the page filter flips it to #3d4b78) */
    vec3 col = mix(vec3(1.0), vec3(0.649, 0.704, 0.880), uLight);
    /* light theme: fade dim particles harder so the shapes (globe land, logo) pop */
    alpha *= mix(1.0, 0.25 + 0.75 * smoothstep(0.02, 0.45, vBrightness), uLight * (1.0 - uTubeBlend));
    alpha = min(alpha, 1.0);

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
    gl_PointSize = min((uSizeBase + vBrightness * 2.0) * (14.0 / depth), 3.6);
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

/* ── WarpStreams ─────────────────────────────────────────────────────────
   A wormhole of particles that runs the whole length of the page: a hollow
   cylinder of dots around the camera axis streaming toward the viewer. It
   drifts gently at rest and rushes (with stretch-free depth) when you scroll;
   scrolling up reverses the flow. Hidden while the dedicated #process tube is
   in charge so the two tunnels never fight. */
function WarpStreams({ count }: { count: number }) {
  const { geo, mat, ang, rad, z0 } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const ang = new Float32Array(count), rad = new Float32Array(count), z0 = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      ang[i] = Math.random() * Math.PI * 2;
      rad[i] = 4.6 + Math.pow(Math.random(), 1.7) * 9;
      z0[i]  = -46 + Math.random() * 54;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({
      color: new THREE.Color("#a9cfff"), size: 0.07, sizeAttenuation: true,
      transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    return { geo: g, mat: m, ang, rad, z0 };
  }, [count]);

  const st = useRef({ lastY: 0, vel: 0, flow: 0, fade: 0 });

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  useFrame(({ clock }, dt) => {
    const s = st.current, t = clock.getElapsedTime();
    const y = window.scrollY;
    const v = (y - s.lastY) / Math.max(dt, 1 / 120); s.lastY = y;       // px / s
    s.vel += (Math.max(-4000, Math.min(4000, v)) - s.vel) * Math.min(1, dt * 5);
    /* flow speed in world units / s: gentle idle drift + scroll push */
    const speed = 0.9 + Math.abs(s.vel) * 0.0042;
    s.flow += (s.vel >= 0 ? 1 : -1) * speed * dt;

    const tube = getPortfolioSpiralBlend();
    const target = (1 - tube) * 0.5 + Math.min(0.35, Math.abs(s.vel) * 0.00012);
    s.fade += (target - s.fade) * Math.min(1, dt * 3);
    mat.opacity = s.fade;
    mat.size = 0.06 + Math.min(0.06, Math.abs(s.vel) * 0.00002);

    const pos = geo.attributes.position.array as Float32Array;
    const L = 54;
    const spin = t * 0.05 + y * 0.0004;
    for (let i = 0; i < count; i++) {
      let z = ((z0[i] + s.flow) % L + L) % L - 46;
      const a = ang[i] + spin * (0.4 + rad[i] * 0.03);
      const r = rad[i] * (1 + 0.04 * Math.sin(t * 0.4 + i));
      pos[i * 3]     = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r * 0.72;
      pos[i * 3 + 2] = z;
    }
    geo.attributes.position.needsUpdate = true;
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/* ── main scene ──────────────────────────────────────────────────────── */
function Scene() {
  const phaseRef       = useRef<Phase>("scatter");
  const convergeStartT = useRef(-1);
  const mouse          = useRef({ x: 0, y: 0 });
  const scrollProg     = useRef(0);
  const statsProg      = useRef(0);
  const logoBaseRef    = useRef<Float32Array | null>(null);
  const globeRef       = useRef<Globe | null>(null);
  const formLive       = useRef<Float32Array | null>(null);
  const formId         = useRef<FormId>("wave");
  const fbRef          = useRef(0);
  const fbTarget       = useRef(0);
  const globeState     = useRef({ y: 0, s: 0.5, ready: false });
  const signedVel      = useRef(0);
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
      uSizeK:       { value: typeof window !== "undefined" && window.innerWidth < 640 ? 0.95 : 0.78 },
      uTubeBlend:   { value: 0.0 },
      uLight:       { value: 0.0 },
    },
    transparent: true,
    depthWrite:  false,
    blending:    THREE.AdditiveBlending,
  }), []);

  /* light theme → real dark ink with normal blending (additive white inverts into mush) */
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const light = root.dataset.theme === "light";
      material.uniforms.uLight.value = light ? 1 : 0;
      material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      material.needsUpdate = true;
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, [material]);

  useEffect(() => {
    sampleLogo("/logo-niolla.png", COUNT).then(pos => { logoBaseRef.current = pos; });
    globeRef.current = generateGlobe(COUNT, SPHERE_R);
    formLive.current = new Float32Array(data.scatterPos);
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
      signedVel.current = window.scrollY - lastScrollY.current;
      const delta = Math.abs(window.scrollY - lastScrollY.current);
      scrollSpeed.current = Math.min(delta / window.innerHeight * 5, 2.0);
      lastScrollY.current = window.scrollY;

      /* hero: logo → scatter */
      const raw = (window.scrollY - window.innerHeight * 0.3) / (window.innerHeight * 0.6);
      scrollProg.current = Math.min(Math.max(raw, 0), 1);

      /* globe stage — the particle Earth follows this element on screen */
      {
        const vh = window.innerHeight;
        const gsEl = document.getElementById("globe-stage");
        if (gsEl) {
          const r = gsEl.getBoundingClientRect();
          const cy = r.top + r.height / 2;
          const wpp = (2 * HALF_H) / vh;
          globeState.current.y = (vh / 2 - cy) * wpp;
          const rpx = Math.min(r.width / 1.3, r.height) / 2;
          globeState.current.s = Math.min(1.15, (rpx * wpp) / SPHERE_R);
          globeState.current.ready = true;
          const d = Math.abs(cy - vh / 2) / vh;
          const x = Math.min(1, Math.max(0, (d - 0.45) / 0.55));
          const focus = 1 - x * x * (3 - 2 * x);
          fbTarget.current = cy < vh / 2 ? 1 - focus : 0;   // once the globe has scrolled past → formations
        }
        /* which section owns the viewport centre decides the formation */
        const map: [string, FormId][] = [["industries","burst"],["demos","lattice"],["mdm","torus"],["portfolio","rings"],["launches","wave"],["builtlast","dna"],["testimonials","torus"],["about","logo"],["tech","galaxy"],["contact","sphere"]];
        for (const [id, f] of map) {
          const el = document.getElementById(id);
          if (!el) continue;
          const r = el.getBoundingClientRect();
          if (r.top < vh * 0.55 && r.bottom > vh * 0.45) { formId.current = f; break; }
        }
        const ft = document.querySelector("footer");
        if (ft && ft.getBoundingClientRect().top < vh * 0.7) formId.current = "milky";
      }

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
      if (portEl) {
        const rect  = portEl.getBoundingClientRect();
        const raw3  = (window.innerHeight * 0.78 - rect.top) / (window.innerHeight * 0.52);
        /* fade the tunnel back out as the wormhole section scrolls away, so the
           particles can morph into the next section's formation (burst exit) */
        const out   = Math.min(Math.max((rect.bottom - window.innerHeight * 0.15) / (window.innerHeight * 0.75), 0), 1);
        const blend = Math.min(Math.min(Math.max(raw3, 0), 1), out);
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
    let scrollPending = false;
    const onScrollRaf = () => { if (scrollPending) return; scrollPending = true; requestAnimationFrame(() => { scrollPending = false; onScroll(); }); };
    window.addEventListener("scroll",    onScrollRaf, { passive: true });
    onScroll();

    return () => {
      unsub();
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("scroll",    onScrollRaf);
    };
  }, []);

  /* ── render loop ─────────────────────────────────────────────────── */
  useFrame(({ clock, size, camera }) => {
    const t     = clock.getElapsedTime();
    /* frame-rate independent easing: F = how many 60fps frames this step covers */
    const F = Math.min(6, Math.max(1, (t - Q.last) * 60)); Q.last = t;
    const ez = (r: number) => 1 - Math.pow(1 - r, F);
    const NS = Math.min(3, Math.max(1, Math.round(F * 2)));   /* each particle is stepped every 2nd frame */
    const phase = phaseRef.current;

    /* 3-D parallax: camera drifts with the pointer on desktop and sways on its
       own on touch screens, so the particle logo always reads as a real object */
    const touch = size.width < 768;
    const px = touch ? Math.sin(t * 0.35) * 0.35 : mouse.current.x * 0.9;
    const py = touch ? Math.cos(t * 0.27) * 0.25 : mouse.current.y * 0.6;
    const tubeB = getPortfolioSpiralBlend();
    const sy    = typeof window !== "undefined" ? window.scrollY : 0;
    camera.position.x += (px - camera.position.x) * ez(0.04);
    camera.position.y += (py - camera.position.y) * ez(0.04);
    /* cinematic dolly + roll tied to scroll position, FOV kick on fast scroll */
    const dolly = 8 + Math.sin(sy * 0.0009) * 0.7 * (1 - tubeB);
    camera.position.z += (dolly - camera.position.z) * ez(0.05);
    camera.lookAt(0, 0, 0);
    camera.rotateZ((Math.sin(sy * 0.0007) * 0.045 + Math.max(-1, Math.min(1, signedVel.current * 0.02)) * 0.025) * (1 - tubeB));
    signedVel.current *= 0.9;
    const pc = camera as THREE.PerspectiveCamera;
    const fovT = 62 + Math.min(scrollSpeed.current, 2) * 4.5;
    if (Math.abs(pc.fov - fovT) > 0.05) { pc.fov += (fovT - pc.fov) * 0.1; pc.updateProjectionMatrix(); }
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

      const G = globeRef.current;
      const statsBase = G ? G.pos : null;
      fbRef.current += (fbTarget.current - fbRef.current) * ez(0.05);
      const fb = fbRef.current;
      /* gentle pointer parallax → real depth on the formations */
      {
        const pk = fb * (1 - spe3);
        camera.position.x += (PTR_N.x * 0.9 * pk - camera.position.x) * ez(0.04);
        camera.position.y += (-PTR_N.y * 0.55 * pk - camera.position.y) * ez(0.04);
        camera.lookAt(0, 0, 0);
      }
      const gY = globeState.current.y;
      const gS = globeState.current.ready ? globeState.current.s : Math.min(1, Math.max(0.3, HALF_H * (size.width / size.height) * 0.8 / SPHERE_R));
      const fLive = formLive.current;
      const fId = formId.current;
      const wsc = Math.min(1, Math.max(0.45, (HALF_H * (size.width / size.height)) / 7.5));
      const LF = logoLayout(size.width / size.height);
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
      const cosY    =  Math.cos(t * 0.13 + 1.9 + window.scrollY * 0.0016);
      const sinY    =  Math.sin(t * 0.13 + 1.9 + window.scrollY * 0.0016);
      const tiltAng =  0.38 + Math.sin(t * 0.055) * 0.12;   // ±10° gentle organic wobble
      const cosT    =  Math.cos(tiltAng);
      const sinT    =  Math.sin(tiltAng);

      Q.par ^= 1;
      for (let i = 0; i < COUNT; i++) {
        /* interleaved update: half of the particles are simulated each frame (halves CPU cost) */
        if ((i & 1) !== Q.par) continue;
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

          /* globe → screen: follow the #globe-stage element, scaled to fit */
          let gx = rx * gS, gy = ry * gS + gY, gz = rz * gS;

          /* section formation — eased per particle so the morph ripples */
          if (fb > 0.002 && fLive) {
            if (fId === "logo") {
              const lx = (logoBase[i3] - LOGO_X) * LF.s + LF.ox, lz = logoBase[i3+2];
              const yaw = Math.sin(t * 0.55) * 0.5, cy2 = Math.cos(yaw), sy2 = Math.sin(yaw), br = 1 + 0.035 * Math.sin(t * 1.6);
              _f.x = (lx * cy2 + lz * sy2) * br; _f.y = (logoBase[i3+1] * LF.s + LF.oy) * br; _f.z = -lx * sy2 + lz * cy2;
            } else formTarget(fId, i, t, wsc);
            const rate = Math.min(1, (0.025 + ((i * 0.37) % 1) * 0.05) * F * 2);
            fLive[i3]   += (_f.x - fLive[i3])   * rate;
            fLive[i3+1] += (_f.y - fLive[i3+1]) * rate;
            fLive[i3+2] += (_f.z - fLive[i3+2]) * rate;
            gx += (fLive[i3]   - gx) * fb;
            gy += (fLive[i3+1] - gy) * fb;
            gz += (fLive[i3+2] - gz) * fb;
          } else if (fLive) {
            fLive[i3] = gx; fLive[i3+1] = gy; fLive[i3+2] = gz;
          }

          const statsX     = scatterPos[i3]   + (gx - scatterPos[i3])   * spe2;
          const statsY     = scatterPos[i3+1] + (gy - scatterPos[i3+1]) * spe2;
          const statsZ_tgt = scatterPos[i3+2] + (gz - scatterPos[i3+2]) * spe2;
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
            /* portrait screens: narrow the whole wormhole so it fits the width */
            const pk        = Math.min(1, Math.max(0.3, aspect * 1.05));
            const tubeX     = (dynR * Math.cos(finalAng) + pathXOff) * pk;
            const tubeY     = (dynR * Math.sin(finalAng) + pathYOff) * (aspect < 1 ? Math.max(pk, 0.6) : 1);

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

        /* low frame-rate: run the extra spring/damping sub-steps so particles keep
           pace with their targets instead of crawling behind ("stuck") */
        for (let k = 1; k < NS; k++) {
          velocity[i3]   -= SPRING_K * (posArr[i3]   - targetX);
          velocity[i3+1] -= SPRING_K * (posArr[i3+1] - targetY);
          if (!inTube) velocity[i3+2] -= SPRING_K * (posArr[i3+2] - targetZ);
          velocity[i3]*=DAMPING; velocity[i3+1]*=DAMPING; velocity[i3+2]*=DAMPING;
          posArr[i3]+=velocity[i3]; posArr[i3+1]+=velocity[i3+1]; posArr[i3+2]+=velocity[i3+2];
        }

        /* direct Z placement in tube to avoid spring-fight with wrap */
        if (inTube) { posArr[i3+2]=targetZ; velocity[i3+2]=0; }

        /* brightness */
        const logoB    = Math.max(.60, Math.min(1.00, .62+Math.sqrt(dx*dx+dy*dy)*1.2));
        /* Scatter twinkle — halved range so background reads as distant stars */
        const scatterB = .05+Math.abs(Math.sin(t*.28+phases[i3]))*.10;

        /* Sphere brightness — depth-shaded so front hemisphere glows, back falls dark */
        let starB: number;
        if (G) {
          const k = G.kind[i];
          if (k <= 1) {
            /* land bright, ocean faint; front hemisphere glows, back falls dark */
            const nZ     = Math.max(-1, Math.min(1, sphereNZ / SPHERE_R));
            const depthB = 0.2 + 0.8 * (nZ * 0.5 + 0.5);
            const pulse  = 0.88 + Math.sin(t * 1.55 + i * 0.07) * 0.12;
            starB = depthB * pulse * (k === 0 ? 1.15 : 0.07);
            if (G.home[i] > 0) starB = 1.0;                       /* Sri Lanka beacon */
          } else if (k === 2) {
            starB = 0.42 + 0.3 * Math.sin(t * 2.0 + i * 0.05);    /* orbit ring */
          } else {
            starB = 0.04 + Math.abs(Math.sin(t * 0.24 + phases[i3])) * 0.10;
          }
        } else {
          starB = 0.05;
        }
        if (fb > 0.002) {
          const formB = fId === "logo" ? 0.62 : (fId === "milky" || fId === "rings" || fId === "dna" || fId === "sphere" || fId === "galaxy" || fId === "burst") ? 0.5 + Math.abs(Math.sin(t * 0.8 + phases[i3])) * 0.2 : fId === "wave" ? 0.5 + Math.abs(Math.sin(t * 0.7 + phases[i3])) * 0.35 : 0.2 + Math.abs(Math.sin(t * 0.5 + phases[i3])) * 0.2;
          starB = starB * (1 - fb) + formB * fb;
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
      <WarpStreams count={typeof window !== "undefined" && window.innerWidth < 768 ? 350 : 900} />
      <points geometry={geometry} material={material} frustumCulled={false} />
    </>
  );
}

/* ── export ──────────────────────────────────────────────────────────── */
export default function ParticleSystem() {
  return (
    <div className="particle-layer" style={{ position:"fixed", inset:0, zIndex:0, pointerEvents:"none" }}>
      <Canvas
        style={{ width:"100%", height:"100%" }}
        dpr={LITE ? 1 : [1, 1.25]}
        camera={{ position:[0,0,8], fov:62 }}
        gl={{ alpha:true, antialias:!LITE, powerPreference:"high-performance" }}
      >
        <PerformanceMonitor flipflops={2} onDecline={() => { Q.slow = true; }} onIncline={() => { Q.slow = false; }}>
          <Scene />
        </PerformanceMonitor>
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
