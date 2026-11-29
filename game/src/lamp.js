// The lamp: one dimming notch per settled charm. The room's light is a
// smooth value that eases toward the settled count, and the palette is a
// lerp between the two neighbouring stages, so the room darkens in one slow
// glide with no sudden jump. Stars wake on the wall as the room darkens.
import { DIM_STAGES } from './config.js';

export function createLamp() {
  const state = {
    /** The room's dimness, 0 (warm amber) to 5 (deep indigo), eased. */
    dim: 0,
    /** The palette the renderer paints with this frame. */
    palette: { ...DIM_STAGES[0] },
    /** 0..1: how bright the painted stars are. */
    stars: 0,
  };

  function hexToRgb(hex) {
    return [
      Number.parseInt(hex.slice(1, 3), 16),
      Number.parseInt(hex.slice(3, 5), 16),
      Number.parseInt(hex.slice(5, 7), 16),
    ];
  }

  function mixHex(a, b, t) {
    const ca = hexToRgb(a);
    const cb = hexToRgb(b);
    const mixed = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
    return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
  }

  /** Ease the light toward the settled count and rebuild the palette. */
  function step(dt, settled) {
    const gap = settled - state.dim;
    state.dim += gap * Math.min(1, 0.7 * dt);
    if (Math.abs(gap) < 0.002) state.dim = settled;
    const lower = Math.max(0, Math.min(DIM_STAGES.length - 1, Math.floor(state.dim)));
    const upper = Math.min(DIM_STAGES.length - 1, lower + 1);
    const t = state.dim - lower;
    const low = DIM_STAGES[lower];
    const high = DIM_STAGES[upper];
    state.palette = {
      wall: mixHex(low.wall, high.wall, t),
      floor: mixHex(low.floor, high.floor, t),
      sky: mixHex(low.sky, high.sky, t),
      lamp: mixHex(low.lamp, high.lamp, t),
      glow: low.glow + (high.glow - low.glow) * t,
      ink: mixHex(low.ink, high.ink, t),
      soft: mixHex(low.soft, high.soft, t),
    };
    const starTarget = Math.max(0, (state.dim - 1.5) / 3.5);
    state.stars += (starTarget - state.stars) * Math.min(1, 0.4 * dt);
  }

  function reset() {
    state.dim = 0;
    state.palette = { ...DIM_STAGES[0] };
    state.stars = 0;
  }

  return { state, step, reset };
}
