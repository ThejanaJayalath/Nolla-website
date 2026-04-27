/**
 * Scroll-driven blend values for Stats → Portfolio handoff.
 * ParticleSystem writes on scroll; AnimatedBg reads each frame (no React re-renders).
 */
let portfolioSpiralBlend = 0;
let tunnelDepth          = 0;   // continuous (not clamped), drives tube Z travel

export function getPortfolioSpiralBlend(): number { return portfolioSpiralBlend; }
export function setPortfolioSpiralBlend(v: number): void {
  portfolioSpiralBlend = Math.min(1, Math.max(0, v));
}

export function getTunnelDepth(): number { return tunnelDepth; }
export function setTunnelDepth(v: number): void {
  tunnelDepth = Math.max(0, v);
}
