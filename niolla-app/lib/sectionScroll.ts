/**
 * Scroll-driven blend values for Stats → Portfolio handoff.
 * Portfolio / ParticleSystem write on scroll; reads happen each RAF frame.
 * No React re-renders — plain module-level singletons.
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

/**
 * portalBurst — written by Portfolio.tsx whenever a card is punching through
 * the wormhole. 0 = idle, 1 = peak burst (card at 50 % entry scale).
 * Follows sin(π * localT / ENTER) so it rises as the card approaches and
 * falls back to 0 the moment the card fully arrives.
 * ParticleSystem reads this each frame and applies a ring-wave scatter force.
 */
let portalBurst = 0;
export function getPortalBurst(): number { return portalBurst; }
export function setPortalBurst(v: number): void {
  portalBurst = Math.min(1, Math.max(0, v));
}

/**
 * portalProgress — 0→1 tracking how far the entering card has grown through
 * the wormhole (0 = just a dot, 1 = card at full size).
 * ParticleSystem uses this to position the expanding Gaussian ring wave so
 * it travels outward in sync with the card's growing edge.
 */
let portalProgress = 0;
export function getPortalProgress(): number { return portalProgress; }
export function setPortalProgress(v: number): void {
  portalProgress = Math.min(1, Math.max(0, v));
}
