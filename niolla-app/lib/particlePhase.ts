/**
 * particlePhase — module-level singleton
 * Lets Preloader signal the particle canvas to converge.
 * No React context needed — simple pub/sub.
 */

export type Phase = "scatter" | "converge" | "live";

const listeners = new Set<(p: Phase) => void>();
let _phase: Phase = "scatter";

export const particlePhase = {
  get current(): Phase {
    return _phase;
  },
  set(p: Phase): void {
    _phase = p;
    listeners.forEach((cb) => cb(p));
  },
  subscribe(cb: (p: Phase) => void): () => void {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
};
