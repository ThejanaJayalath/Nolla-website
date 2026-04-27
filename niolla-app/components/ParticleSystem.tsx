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
const HALF_H       = Math.tan((48 / 2) * (Math.PI / 180)) * 8;

/* tube tunnel */
const TUBE_RADIUS  = 3.6;
const TUBE_RINGS   = 80;
const TUBE_PER_RING = Math.ceil(COUNT / TUBE_RINGS);  // 50
const TUBE_NEAR    = 6.5;
const TUBE_FAR     = -28;
const TUBE_LEN     = TUBE_NEAR - TUBE_FAR;   // 34.5 wu
const TUBE_TRAVEL  = 35;
const TUBE_AUTO    = 0.18;   // wu/s idle drift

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

/* ── stats grid ──────────────────────────────────────────────────────── */
const STATS_GRID_COLS = 72;

function generateGrid(count: number): Float32Array {
  const ROWS = Math.ceil(count / STATS_GRID_COLS);
  const W = 14.4, H = 7.4;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const c=i%STATS_GRID_COLS, r=Math.floor(i/STATS_GRID_COLS);
    pos[i*3]  =-W/2+(c+.5)*(W/STATS_GRID_COLS);
    pos[i*3+1]= H/2-(r+.5)*(H/ROWS);
    pos[i*3+2]=0;
  }
  return pos;
}

/* ── tube generator ──────────────────────────────────────────────────── */
/**
 * Places particles on a long cylinder (tube) along Z.
 * Slight helix rotation per ring + radius wobble for organic feel.
 */
function generateTube(count: number): Float32Array {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const ring   = Math.floor(i / TUBE_PER_RING);
    const inRing = i % TUBE_PER_RING;
    const angle  = (inRing / TUBE_PER_RING) * Math.PI * 2 + ring * 0.13;
    const z      = TUBE_FAR + (ring / TUBE_RINGS) * TUBE_LEN;
    const r      = TUBE_RADIUS + (Math.random() - 0.5) * 0.55;
    pos[i*3]     = r * Math.cos(angle);
    pos[i*3 + 1] = r * Math.sin(angle);
    pos[i*3 + 2] = z;
  }
  return pos;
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

  void main() {
    vBrightness  = aBrightness;
    vec4 mv      = modelViewMatrix * vec4(position, 1.0);
    float boost  = 1.0 + uScrollSpeed * 0.55;
    gl_PointSize = (2.2 + vBrightness * 0.6) * boost * (14.0 / -mv.z);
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
    float edge  = 1.0 - smoothstep(0.08, 0.25, r);
    float alpha = edge * (0.40 + vBrightness * 0.85);

    /* Depth-gradient colour: far = electric deep blue, near = icy blue-white */
    vec3 farCol  = vec3(0.22, 0.42, 0.98);
    vec3 nearCol = vec3(0.78, 0.92, 1.00);
    vec3 tubeCol = mix(farCol, nearCol, smoothstep(0.0, 0.85, vBrightness));

    /* Blend white (non-tube) → blue gradient (tunnel) */
    vec3 col = mix(vec3(1.0), tubeCol, uTubeBlend);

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

  void main() {
    float r     = length(vUv - 0.5) * 2.0;
    /* wide soft halo + tight bright core */
    float halo  = exp(-r * r * 2.8) * 0.45;
    float core  = exp(-r * r * 22.0) * 0.90;
    float glow  = halo + core;
    vec3  inner = vec3(0.85, 0.95, 1.00);
    vec3  outer = vec3(0.18, 0.38, 1.00);
    vec3  col   = mix(outer, inner, exp(-r * r * 14.0));
    gl_FragColor = vec4(col, glow * uOp);
  }
`;

function TunnelGlow() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader:   glowVert,
    fragmentShader: glowFrag,
    uniforms:       { uOp: { value: 0.0 } },
    transparent:    true,
    depthWrite:     false,
    blending:       THREE.AdditiveBlending,
  }), []);

  useFrame(({ clock }) => {
    const t    = clock.getElapsedTime();
    const sp3  = getPortfolioSpiralBlend();
    const spe3 = sp3 * sp3 * (3 - 2 * sp3);
    /* gentle multi-frequency pulse so it breathes rather than strobe */
    const pulse = 0.50 + Math.sin(t * 0.65) * 0.10 + Math.sin(t * 1.45) * 0.05;
    mat.uniforms.uOp.value = spe3 * pulse * 0.58;
  });

  /* plane sits at the far end of the tube, faces the camera (+Z) */
  return (
    <mesh position={[0, 0, -21]}>
      <planeGeometry args={[17, 17]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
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
    const velocity   = new Float32Array(COUNT * 3);
    return { scatterPos, delays, livePos, brightness, velocity };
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
    statsBaseRef.current = generateGrid(COUNT);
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
      }

      /* portfolio tunnel */
      const portEl = document.getElementById("portfolio");
      if (portEl) {
        const rect = portEl.getBoundingClientRect();
        const raw3 = (window.innerHeight * 0.78 - rect.top) / (window.innerHeight * 0.52);
        setPortfolioSpiralBlend(Math.min(Math.max(raw3, 0), 1));
        const rawDepth = (window.innerHeight - rect.top) / window.innerHeight;
        setTunnelDepth(Math.max(0, rawDepth));
      } else {
        setPortfolioSpiralBlend(0);
        setTunnelDepth(0);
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
  useFrame(({ clock, size }) => {
    const t     = clock.getElapsedTime();
    const phase = phaseRef.current;
    const { scatterPos, delays, velocity } = data;
    const posArr = geometry.attributes.position.array    as Float32Array;
    const bArr   = geometry.attributes.aBrightness.array as Float32Array;

    if (phase === "converge" && convergeStartT.current === -1) convergeStartT.current = t;

    /* decay scroll speed each frame */
    scrollSpeed.current *= 0.90;
    material.uniforms.uScrollSpeed.value = scrollSpeed.current;

    /* ── SCATTER ───────────────────────────────────────────────────── */
    if (phase === "scatter") {
      for (let i = 0; i < COUNT; i++) {
        const i3=i*3;
        posArr[i3]  =scatterPos[i3]  +Math.sin(t*.20+i*.031)*.14;
        posArr[i3+1]=scatterPos[i3+1]+Math.cos(t*.17+i*.027)*.14;
        posArr[i3+2]=scatterPos[i3+2]+Math.sin(t*.14+i*.023)*.09;
        bArr[i]=.10+Math.abs(Math.sin(t*.35+i*.07))*.20;
      }
      material.uniforms.uTubeBlend.value = 0;
    }

    /* ── CONVERGE ──────────────────────────────────────────────────── */
    else if (phase === "converge") {
      const logoBase = logoBaseRef.current;
      if (!logoBase) return;

      const elapsed = convergeStartT.current < 0 ? 0 : t - convergeStartT.current;
      let allDone = true;

      for (let i = 0; i < COUNT; i++) {
        const i3=i*3;
        const pt=Math.min(Math.max(0,(elapsed-delays[i])/CONVERGE_DUR),1);
        if(pt<1) allDone=false;
        const e=easeInOut3(pt);

        const sx=scatterPos[i3]  +Math.sin(t*.20+i*.031)*.14;
        const sy=scatterPos[i3+1]+Math.cos(t*.17+i*.027)*.14;
        const sz=scatterPos[i3+2]+Math.sin(t*.14+i*.023)*.09;
        posArr[i3]  =sx+(logoBase[i3]  -sx)*e;
        posArr[i3+1]=sy+(logoBase[i3+1]-sy)*e;
        posArr[i3+2]=sz+(logoBase[i3+2]-sz)*e;
        bArr[i]=(.10+Math.abs(Math.sin(t*.35+i*.07))*.20)*(1-e)+.65*e;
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
      const dxCL      = mwx - LOGO_X;
      const cursorNear = spe < 0.25 && spe2 < 0.1 &&
        (dxCL*dxCL + mwy*mwy) < INTERACT_R*INTERACT_R;

      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        const lx=logoBase[i3], ly=logoBase[i3+1], lz=logoBase[i3+2];

        const drift = spe2 > 0 ? 0 : spe;
        const sx=scatterPos[i3]  +Math.sin(t*.20+i*.031)*.14*drift;
        const sy=scatterPos[i3+1]+Math.cos(t*.17+i*.027)*.14*drift;
        const sz=scatterPos[i3+2];

        let targetX: number, targetY: number, targetZ: number;
        let tubeBoost = 0;
        let inTube    = false;

        if (spe2 > 0 && statsBase) {
          const nx=statsBase[i3], ny=statsBase[i3+1];
          const statsX=scatterPos[i3]  +(nx-scatterPos[i3]  )*spe2;
          const statsY=scatterPos[i3+1]+(ny-scatterPos[i3+1])*spe2;
          targetZ=0;
          let tx=statsX, ty=statsY;

          if (spe3 > 0.001 && tubeBase) {
            inTube = true;

            /* wrap Z into [TUBE_FAR, TUBE_NEAR) for seamless infinite tunnel */
            let worldZ = tubeBase[i3+2] + zOffset;
            worldZ = ((worldZ - TUBE_FAR) % TUBE_LEN + TUBE_LEN) % TUBE_LEN + TUBE_FAR;

            /* gentle slow rotation so tube feels alive at rest */
            const rotA = t * 0.07 * spe3;
            const cosR = Math.cos(rotA), sinR = Math.sin(rotA);
            const tbx  = tubeBase[i3], tby = tubeBase[i3+1];
            const tubeX = tbx*cosR - tby*sinR;
            const tubeY = tbx*sinR + tby*cosR;

            tx = statsX + (tubeX - statsX) * spe3;
            ty = statsY + (tubeY - statsY) * spe3;
            targetZ = worldZ * spe3;

            /* depth brightness: far=dim, near=bright */
            const depthT  = (worldZ - TUBE_FAR) / TUBE_LEN;   // 0=far, 1=near
            const shimmer = Math.sin(t*1.8+i*.09)*.08;
            tubeBoost     = spe3 * (0.08 + depthT * 0.72 + shimmer);

            /* marker ring: every 8th ring blazes extra bright as it approaches */
            const ring = Math.floor(i / TUBE_PER_RING);
            if (ring % 8 === 0 && depthT > 0.55) {
              tubeBoost += spe3 * ((depthT - 0.55) / 0.45) * 0.52;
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

        if (cursorNear) {
          const rx=posArr[i3]-mwx, ry=posArr[i3+1]-mwy;
          const d2=rx*rx+ry*ry;
          if (d2 > 0.0001 && d2 < REPEL_RADIUS*REPEL_RADIUS) {
            const d=Math.sqrt(d2), f=(REPEL_RADIUS-d)/REPEL_RADIUS*REPEL_FORCE;
            velocity[i3]  +=(rx/d)*f;
            velocity[i3+1]+=(ry/d)*f;
          }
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
        const scatterB = .10+Math.abs(Math.sin(t*.35+i*.07))*.20;
        const gridB    = 0.42;

        if (spe2 > 0) {
          const gridPulse = spe3>0 ? Math.sin(t*2.2+i*.02)*.09*spe3 : 0;
          bArr[i] = scatterB*(1-spe2) + (gridB + gridPulse + tubeBoost)*spe2;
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
      <TunnelGlow />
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
        camera={{ position:[0,0,8], fov:48 }}
        gl={{ alpha:true, antialias:true, powerPreference:"high-performance" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
