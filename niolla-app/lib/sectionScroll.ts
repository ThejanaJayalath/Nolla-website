/**
 * Scroll-driven blend for Stats → Portfolio handoff.
 * ParticleSystem writes on scroll; AnimatedBg reads each frame (no React re-renders).
 */
let portfolioSpiralBlend = 0;

export function getPortfolioSpiralBlend(): number {
  return portfolioSpiralBlend;
}

export function setPortfolioSpiralBlend(v: number): void {
  portfolioSpiralBlend = Math.min(1, Math.max(0, v));
}
