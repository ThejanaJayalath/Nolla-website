"use client";
/**
 * ParticleSystem — three phases:
 *
 *  scatter  →  8 000 particles drifting across the full viewport (hidden behind preloader)
 *  converge →  particles stream from scatter → NIOLLA logo shape as curtain opens
 *  live     →  logo ↔ scatter (scroll), then stats grid, then same dots spiral
 *             inside the #portfolio screen rect (Our Work)
 *
 * Target positions are sampled from the logo PNG at runtime using a canvas.
 * Fallback: mathematical diamond outline if the image hasn't loaded.
 */
import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { particlePhase } from "@/lib/particlePhase";
import type { Phase } from "@/lib/particlePhase";
import { getPortfolioSpiralBlend, setPortfolioSpiralBlend } from "@/lib/sectionScroll";

/* ── config ──────────────────────────────────────────────────────────── */
const COUNT        = 4_000;
const LOGO_X       = 3.0;    // world-space X centre of logo (pushed further right)
const LOGO_SCALE   = 2.5;    // half-size of logo in world units
const CONVERGE_DUR = 1.7;    // seconds for convergence movement
const MAX_DELAY    = 0.55;   // per-particle stagger max delay (seconds)
const SAMPLE_RES   = 600;    // pixel resolution to sample logo at (higher = better letter detail)

/* spring / repulsion (live phase) */
const SPRING_K     = 0.045;  // stiffness — how fast particles snap back
const DAMPING      = 0.80;   // velocity decay per frame (0=instant stop, 1=no decay)
const REPEL_RADIUS = 1.1;    // world-unit radius of cursor push per particle
const REPEL_FORCE  = 0.14;   // push strength
const INTERACT_R   = 3.2;    // world-unit radius around logo centre that activates cursor
/* world-space mouse conversion: camera at z=8, fov=48 */
const HALF_H       = Math.tan((48 / 2) * (Math.PI / 180)) * 8; // ≈ 3.56 wu

/* ── logo pixel sampler ──────────────────────────────────────────────── */
/**
 * Grid-based sampler — dots are placed on an evenly-spaced lattice that falls
 * inside the logo's dark pixels, so the logo reads as a clean dot-matrix
 * pattern rather than a noisy random cloud.
 */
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

      /* ── step 1: scan every pixel, snap dark ones to nearest grid node ──
         This guarantees thin strokes are never missed — a 2px letter stroke
         still gets snapped to its nearest grid position and represented.   */
      const STEP = 6;
      const seen = new Set<number>();
      const gridPts: [number, number][] = [];
      for (let y = 0; y < SAMPLE_RES; y++) {
        for (let x = 0; x < SAMPLE_RES; x++) {
          const idx   = (y * SAMPLE_RES + x) * 4;
          const lum   = (px[idx] + px[idx + 1] + px[idx + 2]) / 3;
          const alpha = px[idx + 3];
          if (lum < 140 || (alpha > 100 && lum < 210)) {
            /* snap to nearest grid node */
            const gx  = Math.round(x / STEP) * STEP;
            const gy  = Math.round(y / STEP) * STEP;
            const key = gy * 1024 + gx;   // unique key per grid node
            if (!seen.has(key)) {
              seen.add(key);
              gridPts.push([gx, gy]);
            }
          }
        }
      }

      /* fallback */
      if (gridPts.length === 0) {
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const t = Math.random(), side = Math.floor(Math.random() * 4);
          let fx = 0, fy = 0;
          switch (side) {
            case 0: fx = t;     fy = 1 - t;  break;
            case 1: fx = 1 - t; fy = -t;     break;
            case 2: fx = -t;    fy = -(1-t); break;
            case 3: fx = -(1-t);fy = t;      break;
          }
          pos[i * 3]     = fx * LOGO_SCALE + LOGO_X;
          pos[i * 3 + 1] = fy * LOGO_SCALE;
          pos[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
        }
        resolve(pos); return;
      }

      /* ── step 2: bounding box → world-space transform ── */
      let minX = SAMPLE_RES, maxX = 0, minY = SAMPLE_RES, maxY = 0;
      for (const [x, y] of gridPts) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      const cxPx = (minX + maxX) / 2;
      const cyPx = (minY + maxY) / 2;
      const span = Math.max(maxX - minX, maxY - minY);

      /* ── step 3: place particles ──
         count ≤ gridPts.length → subsample uniformly (skip every Nth node).
         count > gridPts.length → cycle through nodes; duplicates get a tiny
         jitter so they don't stack exactly on top of each other.
         Z=0 for all → every dot the same perspective size → uniform grid. */
      const pos = new Float32Array(count * 3);
      if (count <= gridPts.length) {
        /* subsample: stride evenly so we cover the whole logo */
        const stride = gridPts.length / count;
        for (let i = 0; i < count; i++) {
          const src = gridPts[Math.floor(i * stride)];
          pos[i * 3]     =  ((src[0] - cxPx) / span) * LOGO_SCALE * 2 + LOGO_X;
          pos[i * 3 + 1] = -((src[1] - cyPx) / span) * LOGO_SCALE * 2;
          pos[i * 3 + 2] = 0;
        }
      } else {
        /* use every grid node once, then fill remaining with jittered copies */
        for (let i = 0; i < count; i++) {
          const src    = gridPts[i % gridPts.length];
          const jitter = i >= gridPts.length ? STEP * 0.25 : 0;
          const gx     = src[0] + (Math.random() - 0.5) * jitter;
          const gy     = src[1] + (Math.random() - 0.5) * jitter;
          pos[i * 3]     =  ((gx - cxPx) / span) * LOGO_SCALE * 2 + LOGO_X;
          pos[i * 3 + 1] = -((gy - cyPx) / span) * LOGO_SCALE * 2;
          pos[i * 3 + 2] = 0;
        }
      }

      resolve(pos);
    };

    img.onerror = () => {
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const t = Math.random(), side = Math.floor(Math.random() * 4);
        let fx = 0, fy = 0;
        switch (side) {
          case 0: fx = t;     fy = 1 - t;  break;
          case 1: fx = 1 - t; fy = -t;     break;
          case 2: fx = -t;    fy = -(1-t); break;
          case 3: fx = -(1-t);fy = t;      break;
        }
        pos[i * 3]     = fx * LOGO_SCALE + LOGO_X;
        pos[i * 3 + 1] = fy * LOGO_SCALE;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      }
      resolve(pos);
    };

    img.src = url;
  });
}

/* stats / portfolio spiral share the same lattice indexing */
const STATS_GRID_COLS = 72;

/* ── uniform dot grid ────────────────────────────────────────────────── */
/**
 * Arranges all particles into a perfectly even rectangular grid that covers
 * the full viewport. When the stats section scrolls into view, the chaotic
 * scatter snaps into this ordered geometry — chaos → order.
 *
 * Grid dimensions chosen so spacing feels open but clearly structured.
 */
function generateGrid(count: number): Float32Array {
  /* viewport at z=0 with camera at (0,0,8) fov 48 and 16:9 aspect:
       width ≈ 14.2 wu   height ≈ 7.12 wu
     Target ~25px between dots at 1080p → ≈ 0.22 wu spacing            */
  const ROWS = Math.ceil(count / STATS_GRID_COLS);
  const W    = 14.4;  // world-unit span (slightly wider than viewport)
  const H    =  7.4;

  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const c = i % STATS_GRID_COLS;
    const r = Math.floor(i / STATS_GRID_COLS);
    pos[i * 3]     = -W / 2 + (c + 0.5) * (W / STATS_GRID_COLS);
    pos[i * 3 + 1] =  H / 2 - (r + 0.5) * (H / ROWS);
    pos[i * 3 + 2] = 0;
  }
  return pos;
}

/* z=0 plane + temps — screen → world for portfolio spiral in DOM rect */
const Z0_PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const _btA = new THREE.Vector3();
const _btB = new THREE.Vector3();
const _cTL = new THREE.Vector3();
const _cTR = new THREE.Vector3();
const _cBL = new THREE.Vector3();
const _cBR = new THREE.Vector3();
const _spiralW = new THREE.Vector3();

function clientToWorldZ0(
  cam: THREE.PerspectiveCamera,
  clientX: number,
  clientY: number,
  vw: number,
  vh: number,
  rc: THREE.Raycaster,
  out: THREE.Vector3,
): boolean {
  const ndcX = (clientX / vw) * 2 - 1;
  const ndcY = -(clientY / vh) * 2 + 1;
  rc.setFromCamera(new THREE.Vector2(ndcX, ndcY), cam);
  return rc.ray.intersectPlane(Z0_PLANE, out) !== null;
}

function bilinearQuad(
  tl: THREE.Vector3,
  tr: THREE.Vector3,
  bl: THREE.Vector3,
  br: THREE.Vector3,
  u: number,
  v: number,
  out: THREE.Vector3,
) {
  _btA.lerpVectors(tl, tr, u);
  _btB.lerpVectors(bl, br, u);
  out.lerpVectors(_btA, _btB, v);
}

/* ── easing ──────────────────────────────────────────────────────────── */
function easeInOut3(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/* ── shaders (same as before — tiny soft circles, additive blending) ── */
const vert = /* glsl */`
  attribute float aBrightness;
  varying   float vBrightness;
  void main() {
    vBrightness  = aBrightness;
    vec4 mv      = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (2.2 + vBrightness * 0.6) * (14.0 / -mv.z);
    gl_Position  = projectionMatrix * mv;
  }
`;

const frag = /* glsl */`
  varying float vBrightness;
  void main() {
    vec2  c = gl_PointCoord - 0.5;
    float r = dot(c, c);
    if (r > 0.25) discard;
    float edge  = 1.0 - smoothstep(0.08, 0.25, r);
    float alpha = edge * (0.40 + vBrightness * 0.85);
    gl_FragColor = vec4(vec3(1.0), alpha);
  }
`;

/* ── inner R3F scene ─────────────────────────────────────────────────── */
function Scene() {
  const phaseRef       = useRef<Phase>("scatter");
  const convergeStartT = useRef(-1);
  const mouse          = useRef({ x: 0, y: 0 });
  const scrollProg     = useRef(0);   // 0 = logo, 1 = fully scattered (hero → services)
  const statsProg      = useRef(0);   // 0 = scattered, 1 = stats numbers formed
  const logoBaseRef    = useRef<Float32Array | null>(null);
  const statsBaseRef   = useRef<Float32Array | null>(null);
  const justWentLive   = useRef(false);
  const raycasterRef   = useRef(new THREE.Raycaster());

  /* same (u,v) cell as stats grid — reused for spiral layout over #portfolio */
  const cellUV = useMemo(() => {
    const arr = new Float32Array(COUNT * 2);
    const rowCount = Math.ceil(COUNT / STATS_GRID_COLS);
    for (let i = 0; i < COUNT; i++) {
      const c = i % STATS_GRID_COLS;
      const r = Math.floor(i / STATS_GRID_COLS);
      arr[i * 2]     = (c + 0.5) / STATS_GRID_COLS;
      arr[i * 2 + 1] = (r + 0.5) / rowCount;
    }
    return arr;
  }, []);

  /* scatter positions + stagger delays — computed once */
  const data = useMemo(() => {
    const scatterPos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      scatterPos[i * 3]     = (Math.random() - 0.5) * 18;
      scatterPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      scatterPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const delays = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) delays[i] = Math.random() * MAX_DELAY;

    const livePos    = new Float32Array(scatterPos);   // starts at scatter
    const brightness = new Float32Array(COUNT).fill(0.3);
    const velocity   = new Float32Array(COUNT * 3);    // zero-init spring velocities

    return { scatterPos, delays, livePos, brightness, velocity };
  }, []);

  /* Three.js objects */
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position",    new THREE.BufferAttribute(data.livePos, 3));
    g.setAttribute("aBrightness", new THREE.BufferAttribute(data.brightness, 1));
    return g;
  }, [data]);

  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader:   vert,
    fragmentShader: frag,
    transparent:    true,
    depthWrite:     false,
    blending:       THREE.AdditiveBlending,
  }), []);

  /* Load logo positions + subscribe to phase + scroll/mouse listeners */
  useEffect(() => {
    /* start loading immediately — preloader takes ~2.3 s, plenty of time */
    sampleLogo("/logo-niolla.png", COUNT).then((pos) => {
      logoBaseRef.current = pos;
    });

    const unsub = particlePhase.subscribe((p) => {
      phaseRef.current = p;
      if (p === "converge") convergeStartT.current = -1;
      if (p === "live")     justWentLive.current   = true;
    });

    const onMouse = (e: MouseEvent) => {
      mouse.current.x =  (e.clientX / window.innerWidth)  - 0.5;
      mouse.current.y = -((e.clientY / window.innerHeight) - 0.5);
    };
    /* generate ordered grid — pure maths, instant, no canvas needed */
    statsBaseRef.current = generateGrid(COUNT);

    const onScroll = () => {
      /* hero logo → scatter */
      const raw = (window.scrollY - window.innerHeight * 0.3) / (window.innerHeight * 0.6);
      scrollProg.current = Math.min(Math.max(raw, 0), 1);

      /* scatter → stats numbers */
      const statsEl = document.getElementById("stats");
      if (statsEl) {
        const rect = statsEl.getBoundingClientRect();
        /* start when stats section top crosses 70% viewport, full at 20% */
        const raw2 = (window.innerHeight * 0.7 - rect.top) / (window.innerHeight * 0.5);
        statsProg.current = Math.min(Math.max(raw2, 0), 1);
      }

      /* stats grid → spiral-wave field (handoff into Our Work canvas) */
      const portEl = document.getElementById("portfolio");
      if (portEl) {
        const rect = portEl.getBoundingClientRect();
        /* ramps as portfolio rises into view — overlaps tail of stats formation */
        const raw3 =
          (window.innerHeight * 0.78 - rect.top) / (window.innerHeight * 0.52);
        setPortfolioSpiralBlend(Math.min(Math.max(raw3, 0), 1));
      } else {
        setPortfolioSpiralBlend(0);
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

  /* ── main render loop ────────────────────────────────────────────── */
  useFrame(({ clock, size, camera, gl }) => {
    const t     = clock.getElapsedTime();
    const phase = phaseRef.current;
    const { scatterPos, delays, velocity } = data;
    const posArr = geometry.attributes.position.array    as Float32Array;
    const bArr   = geometry.attributes.aBrightness.array as Float32Array;

    /* arm converge start time */
    if (phase === "converge" && convergeStartT.current === -1) {
      convergeStartT.current = t;
    }

    /* ── SCATTER ──────────────────────────────────────────────────── */
    if (phase === "scatter") {
      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        posArr[i3]     = scatterPos[i3]     + Math.sin(t * 0.20 + i * 0.031) * 0.14;
        posArr[i3 + 1] = scatterPos[i3 + 1] + Math.cos(t * 0.17 + i * 0.027) * 0.14;
        posArr[i3 + 2] = scatterPos[i3 + 2] + Math.sin(t * 0.14 + i * 0.023) * 0.09;
        bArr[i] = 0.10 + Math.abs(Math.sin(t * 0.35 + i * 0.07)) * 0.20;
      }
    }

    /* ── CONVERGE ─────────────────────────────────────────────────── */
    else if (phase === "converge") {
      const logoBase = logoBaseRef.current;
      if (!logoBase) return; // wait for image to load

      const elapsed = convergeStartT.current < 0 ? 0 : t - convergeStartT.current;
      let allDone = true;

      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        const delay = delays[i];
        const pt    = Math.min(Math.max(0, (elapsed - delay) / CONVERGE_DUR), 1);
        if (pt < 1) allDone = false;
        const e = easeInOut3(pt);

        /* drifting scatter source */
        const sx = scatterPos[i3]     + Math.sin(t * 0.20 + i * 0.031) * 0.14;
        const sy = scatterPos[i3 + 1] + Math.cos(t * 0.17 + i * 0.027) * 0.14;
        const sz = scatterPos[i3 + 2] + Math.sin(t * 0.14 + i * 0.023) * 0.09;

        /* logo target (no z-wave during converge — clean arrival) */
        const lx = logoBase[i3], ly = logoBase[i3 + 1], lz = logoBase[i3 + 2];

        posArr[i3]     = sx + (lx - sx) * e;
        posArr[i3 + 1] = sy + (ly - sy) * e;
        posArr[i3 + 2] = sz + (lz - sz) * e;

        const scatterB = 0.10 + Math.abs(Math.sin(t * 0.35 + i * 0.07)) * 0.20;
        bArr[i] = scatterB * (1 - e) + 0.65 * e;
      }

      if (allDone) particlePhase.set("live");
    }

    /* ── LIVE — scroll-driven scatter/reform + cursor repulsion ──────── */
    else {
      const logoBase = logoBaseRef.current;
      if (!logoBase) return;

      /* on first live frame: zero out velocities so spring starts clean */
      if (justWentLive.current) {
        velocity.fill(0);
        justWentLive.current = false;
      }

      /* smoothstep values for all three states */
      const sp  = scrollProg.current;
      const spe = sp * sp * (3 - 2 * sp);           // logo → scatter

      const sp2  = statsProg.current;
      const spe2 = sp2 * sp2 * (3 - 2 * sp2);       // scatter → stats numbers

      const sp3 = getPortfolioSpiralBlend();
      const spe3 = sp3 * sp3 * (3 - 2 * sp3);      // stats grid → spiral (scroll)

      const statsBase = statsBaseRef.current;

      const vw = gl.domElement.clientWidth || size.width;
      const vh = gl.domElement.clientHeight || size.height;
      const cam = camera as THREE.PerspectiveCamera;
      const rc  = raycasterRef.current;

      let portfolioCornersOk = false;
      if (spe3 > 0.001 && spe2 > 0 && statsBase && vw > 8 && vh > 8) {
        const pel = document.getElementById("portfolio");
        if (pel) {
          const rect = pel.getBoundingClientRect();
          if (rect.width > 8 && rect.height > 8) {
            portfolioCornersOk =
              clientToWorldZ0(cam, rect.left, rect.top, vw, vh, rc, _cTL) &&
              clientToWorldZ0(cam, rect.right, rect.top, vw, vh, rc, _cTR) &&
              clientToWorldZ0(cam, rect.left, rect.bottom, vw, vh, rc, _cBL) &&
              clientToWorldZ0(cam, rect.right, rect.bottom, vw, vh, rc, _cBR);
          }
        }
      }

      /* mouse → world space (for cursor repulsion on logo) */
      const aspect = size.width / size.height;
      const mwx    = mouse.current.x * 2 * HALF_H * aspect;
      const mwy    = mouse.current.y * 2 * HALF_H;

      const dxCL      = mwx - LOGO_X;
      const cursorNear = spe < 0.25 && spe2 < 0.1 &&
        (dxCL * dxCL + mwy * mwy) < (INTERACT_R * INTERACT_R);

      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        const lx = logoBase[i3], ly = logoBase[i3 + 1], lz = logoBase[i3 + 2];

        /* scatter target with drift */
        const drift = spe2 > 0 ? 0 : spe; // stop drift when converging to numbers
        const sx = scatterPos[i3]     + Math.sin(t * 0.20 + i * 0.031) * 0.14 * drift;
        const sy = scatterPos[i3 + 1] + Math.cos(t * 0.17 + i * 0.027) * 0.14 * drift;
        const sz = scatterPos[i3 + 2];

        let targetX: number, targetY: number, targetZ: number;
        let tubeBoost = 0;

        if (spe2 > 0 && statsBase) {
          /* ── converge scatter → stats numbers ── */
          const nx = statsBase[i3], ny = statsBase[i3 + 1];
          const statsX = scatterPos[i3]     + (nx - scatterPos[i3])     * spe2;
          const statsY = scatterPos[i3 + 1] + (ny - scatterPos[i3 + 1]) * spe2;
          targetZ = 0;

          let tx = statsX;
          let ty = statsY;

          /* ── same dots → spiral + hole inside #portfolio screen rect ── */
          if (spe3 > 0.001 && portfolioCornersOk) {
            const bu = cellUV[i * 2];
            const bv = cellUV[i * 2 + 1];
            let dx0 = bu - 0.5;
            let dy0 = bv - 0.5;
            let rNorm = Math.hypot(dx0, dy0) * 2.05;
            const be = spe3;

            const holeR = 0.112 * be;
            if (holeR > 0.008 && rNorm < holeR * 0.95) {
              const s = (holeR * 0.98) / (rNorm + 1e-5);
              dx0 *= s;
              dy0 *= s;
              rNorm = Math.hypot(dx0, dy0) * 2.05;
            }

            const ang = Math.atan2(dy0, dx0 + 1e-8);
            const seed = delays[i] * 2;
            /* tube-like vortex: wide mouth + tight throat + entry sweep */
            const rad0 = Math.hypot(dx0, dy0);
            const swirl = be * (1.85 / (rNorm + 0.28) + 0.26 * rNorm);
            const theta = ang + swirl + t * 0.55 + seed * 0.12;

            let rad = rad0 * (0.90 + 0.10 * Math.sqrt(Math.max(rad0, 0)));
            const throat = 0.052 + 0.038 * be;
            if (rad < throat) rad = throat;

            let sxN = Math.cos(theta) * rad;
            let syN = Math.sin(theta) * rad;

            const sweep = 0.22 * be * Math.max(0, 1 - rad * 1.35);
            sxN += sweep;
            syN -= sweep * 0.62;

            const inv = 1 / (Math.hypot(sxN, syN) + 1e-5);
            const ux = sxN * inv;
            const uy = syN * inv;
            const px = -uy;
            const py = ux;

            const ringWave =
              Math.sin(theta * 3.2 - t * 2.0 + seed) *
              (0.014 + 0.026 * Math.max(0, 1 - rad * 1.25)) *
              be;
            const flowWave =
              Math.sin(rNorm * 3.1 - t * 2.6 + seed * 0.8) * 0.015 * be;

            let u = 0.5 + sxN + px * ringWave + ux * flowWave;
            let v = 0.5 + syN + py * ringWave + uy * flowWave;
            u = Math.min(1, Math.max(0, u));
            v = Math.min(1, Math.max(0, v));

            const armFocus = 0.5 + 0.5 * Math.cos(theta - 0.8);
            tubeBoost = be * (0.06 + 0.32 * Math.max(0, 1 - rad * 1.2) * armFocus);

            bilinearQuad(_cTL, _cTR, _cBL, _cBR, u, v, _spiralW);
            tx = statsX + (_spiralW.x - statsX) * spe3;
            ty = statsY + (_spiralW.y - statsY) * spe3;
          }

          targetX = tx;
          targetY = ty;
        } else {
          /* ── logo ←→ scatter (hero scroll) ── */
          targetX = lx + (sx - lx) * spe;
          targetY = ly + (sy - ly) * spe;
          targetZ = lz + (sz - lz) * spe;
        }

        const dx = posArr[i3]     - targetX;
        const dy = posArr[i3 + 1] - targetY;
        const dz = posArr[i3 + 2] - targetZ;

        velocity[i3]     -= SPRING_K * dx;
        velocity[i3 + 1] -= SPRING_K * dy;
        velocity[i3 + 2] -= SPRING_K * dz;

        /* cursor repulsion — only on logo */
        if (cursorNear) {
          const rx    = posArr[i3]     - mwx;
          const ry    = posArr[i3 + 1] - mwy;
          const dist2 = rx * rx + ry * ry;
          if (dist2 > 0.0001 && dist2 < REPEL_RADIUS * REPEL_RADIUS) {
            const dist  = Math.sqrt(dist2);
            const force = (REPEL_RADIUS - dist) / REPEL_RADIUS * REPEL_FORCE;
            velocity[i3]     += (rx / dist) * force;
            velocity[i3 + 1] += (ry / dist) * force;
          }
        }

        velocity[i3]     *= DAMPING;
        velocity[i3 + 1] *= DAMPING;
        velocity[i3 + 2] *= DAMPING;

        posArr[i3]     += velocity[i3];
        posArr[i3 + 1] += velocity[i3 + 1];
        posArr[i3 + 2] += velocity[i3 + 2];

        /* brightness: bright & steady on logo/numbers, dim twinkle when scattered */
        const logoB    = Math.max(0.60, Math.min(1.00, 0.62 + Math.sqrt(dx*dx+dy*dy) * 1.2));
        const scatterB = 0.10 + Math.abs(Math.sin(t * 0.35 + i * 0.07)) * 0.20;
        /* grid: uniform mid-brightness so every dot reads equally */
        const gridB = 0.42;

        if (spe2 > 0) {
          const gridPulse =
            spe3 > 0 ? Math.sin(t * 2.2 + i * 0.02) * 0.09 * spe3 : 0;
          bArr[i] = scatterB * (1 - spe2) + (gridB + gridPulse + tubeBoost) * spe2;
        } else {
          bArr[i] = logoB * (1 - spe) + scatterB * spe;
        }
      }
    }

    geometry.attributes.position.needsUpdate    = true;
    geometry.attributes.aBrightness.needsUpdate = true;
  });

  return <points geometry={geometry} material={material} />;
}

/* ── exported canvas ──────────────────────────────────────────────────── */
export default function ParticleSystem() {
  return (
    <div
      style={{
        position:      "fixed",
        inset:         0,
        zIndex:        0,
        pointerEvents: "none",
      }}
    >
      <Canvas
        style={{ width: "100%", height: "100%" }}
        camera={{ position: [0, 0, 8], fov: 48 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
