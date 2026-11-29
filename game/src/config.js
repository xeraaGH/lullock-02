// Every tuning number, colour and melody in one place. The room is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The mobile hangs from this ceiling point; the arm turns around it. */
export const PIVOT = { x: 640, y: 132 };

/** How far the arm may turn each way, in radians (about 29 degrees). */
export const ARM_LIMIT = 0.5;
/** The arm's top turning speed, radians per second: deliberately slow. */
export const ARM_MAX_SPEED = 0.22;
/** How quickly the arm eases toward its target speed. */
export const ARM_EASE = 2.2;
/** How far, in radians, a charm may sit from its shadow and still count as aligned. */
export const ALIGN_TOLERANCE = 0.055;
/** Seconds a charm must linger aligned before it settles. */
export const SETTLE_LINGER = 0.9;

/**
 * The five carved charms, in the order they hang along the wooden arm.
 * offset: where the charm hangs along the arm, in pixels from the pivot.
 * string: how long its thread is. target: the arm angle where the charm
 * meets the shadow painted for it on the wall. size: its drawing radius.
 */
export const CHARMS = [
  { id: 'bird', name: 'little bird', kind: 'bird', offset: -300, string: 104, target: -0.30, size: 34 },
  { id: 'star', name: 'star', kind: 'star', offset: -150, string: 128, target: -0.15, size: 36 },
  { id: 'moon', name: 'crescent moon', kind: 'moon', offset: 0, string: 172, target: 0, size: 46 },
  { id: 'cloud', name: 'cloud', kind: 'cloud', offset: 150, string: 132, target: 0.15, size: 38 },
  { id: 'fish', name: 'little fish', kind: 'fish', offset: 300, string: 108, target: 0.30, size: 34 },
];

/**
 * One palette per settled charm, from a warm amber nursery at dusk to a
 * deep indigo room lit only by the moon charm. The lamp lerps between
 * neighbours, so the room never jumps from one light to the next.
 * wall: the wall wash. floor: the floorboards. sky: the dusk sky in the
 * window. lamp: the lamp's glow colour. glow: lamp glow strength 0..1.
 * ink: the main text colour. soft: the quiet secondary text colour.
 */
export const DIM_STAGES = [
  { wall: '#f2c98f', floor: '#a97e52', sky: '#f7b96a', lamp: '#ffd98a', glow: 1.0, ink: '#4a2f1d', soft: '#7a5a3a' },
  { wall: '#eeb28e', floor: '#96684d', sky: '#e08a6d', lamp: '#ffc27d', glow: 0.85, ink: '#4a2c22', soft: '#7d5644' },
  { wall: '#d99a92', floor: '#7d5648', sky: '#b96a7d', lamp: '#ffb37a', glow: 0.68, ink: '#452634', soft: '#7d5260' },
  { wall: '#a87e9e', floor: '#5f4358', sky: '#7d5a8f', lamp: '#f2a37e', glow: 0.5, ink: '#e8d5e0', soft: '#b89bb0' },
  { wall: '#6d5a8f', floor: '#453a5e', sky: '#4a3f7d', lamp: '#e8b98a', glow: 0.32, ink: '#e6dcf2', soft: '#a89cc4' },
  { wall: '#2e2a55', floor: '#211d3d', sky: '#1c1740', lamp: '#d9c9a8', glow: 0.16, ink: '#e8e2f5', soft: '#9d94c2' },
];

/** The music-box lullaby: one five-note phrase, played on a loop. Each
 * settled charm drops the phrase's last note, so the tune thins 5 to 1. */
export const LULLABY = [392.0, 523.25, 659.25, 783.99, 659.25]; // G4 C5 E5 G5 E5
export const NOTE_SPACING = 0.95; // seconds between notes
export const CHIME_NOTE = 1046.5; // the soft bell when a charm settles

/** The closing breathing cue: in 4, hold 7, out 8, in slow seconds. */
export const BREATH = { inhale: 4, hold: 7, exhale: 8 };
/** Seconds of stillness after the fifth charm before the breathing cue fades in. */
export const BREATH_DELAY = 1.6;

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
