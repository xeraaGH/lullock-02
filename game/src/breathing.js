// The closing breathing cue: a slow 4-7-8 breath, in seconds — breathe in
// for 4, hold for 7, breathe out for 8 — looping gently until the player
// rocks the mobile again. The circle grows as the breath comes in, holds
// still, and shrinks as it leaves. No countdown pressure, just the rhythm.
import { BREATH } from './config.js';

export const PHASE_INHALE = 'inhale';
export const PHASE_HOLD = 'hold';
export const PHASE_EXHALE = 'exhale';

const PHASES = [
  { phase: PHASE_INHALE, seconds: BREATH.inhale, label: 'Breathe in', count: BREATH.inhale },
  { phase: PHASE_HOLD, seconds: BREATH.hold, label: 'Hold', count: BREATH.hold },
  { phase: PHASE_EXHALE, seconds: BREATH.exhale, label: 'Breathe out', count: BREATH.exhale },
];

export function createBreathing() {
  const state = {
    active: false,
    /** 0..1: the fade from the nursery into the breathing screen. */
    fade: 0,
    phaseIndex: 0,
    /** Seconds left in this phase, counting down for the text. */
    left: BREATH.inhale,
    /** 0..1: how full the breath circle is right now. */
    fullness: 0.25,
  };

  function begin() {
    state.active = true;
    state.phaseIndex = 0;
    state.left = BREATH.inhale;
    state.fullness = 0.25;
  }

  function step(dt) {
    if (!state.active) return;
    state.fade = Math.min(1, state.fade + dt / 2.0);
    const current = PHASES[state.phaseIndex];
    state.left -= dt;
    const done = 1 - Math.max(0, state.left) / current.seconds;
    if (current.phase === PHASE_INHALE) state.fullness = 0.25 + 0.65 * done;
    else if (current.phase === PHASE_HOLD) state.fullness = 0.9;
    else state.fullness = 0.9 - 0.65 * done;
    if (state.left <= 0) {
      state.phaseIndex = (state.phaseIndex + 1) % PHASES.length;
      state.left = PHASES[state.phaseIndex].seconds;
    }
  }

  /** The phase on screen now: its label and the whole seconds left in it. */
  function current() {
    const phase = PHASES[state.phaseIndex];
    return {
      phase: phase.phase,
      label: phase.label,
      count: Math.max(1, Math.ceil(state.left)),
    };
  }

  function reset() {
    state.active = false;
    state.fade = 0;
    state.phaseIndex = 0;
    state.left = BREATH.inhale;
    state.fullness = 0.25;
  }

  return { state, begin, step, current, reset };
}
