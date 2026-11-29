// The music box: a five-note lullaby phrase played on soft WebAudio
// oscillators, no audio files. Each settled charm drops the phrase's last
// note and the whole box gets a little quieter, so the tune thins from five
// notes to one and the room falls quiet with the light. Sound starts only
// on the player's first gesture, as browsers require.
import { CHIME_NOTE, LULLABY, NOTE_SPACING } from './config.js';

export function createMusicBox() {
  let context = null;
  let master = null;
  /** How many notes of the phrase still play: 5 down to 1. */
  let notesKept = LULLABY.length;
  /** The next note of the phrase to play. */
  let noteIndex = 0;
  /** When the next note is due, on the audio clock. */
  let nextTime = 0;
  let started = false;

  function ensure() {
    if (context) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.0;
      master.connect(context.destination);
      return true;
    } catch {
      return false;
    }
  }

  /** Begin the lullaby after the player's first gesture. */
  function start() {
    if (started || !ensure()) return;
    started = true;
    if (context.state === 'suspended') context.resume().catch(() => {});
    nextTime = context.currentTime + 0.4;
    master.gain.setTargetAtTime(0.5, context.currentTime, 1.2);
  }

  /** One soft music-box note: a sine with a faint upper partial, fading out. */
  function pluck(frequency, when, volume, length) {
    const tone = context.createOscillator();
    tone.type = 'sine';
    tone.frequency.value = frequency;
    const overtone = context.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.value = frequency * 3.01;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(volume, when + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
    const overGain = context.createGain();
    overGain.gain.value = 0.18;
    tone.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(master);
    tone.start(when);
    overtone.start(when);
    tone.stop(when + length + 0.05);
    overtone.stop(when + length + 0.05);
  }

  /** The soft bell when a charm settles, then the phrase loses its last note. */
  function onSettled() {
    notesKept = Math.max(1, notesKept - 1);
    if (!context || !started) return;
    const now = context.currentTime;
    pluck(CHIME_NOTE, now, 0.35, 2.4);
    pluck(CHIME_NOTE * 1.5, now + 0.12, 0.16, 1.8);
    const level = 0.12 + 0.38 * (notesKept / LULLABY.length);
    master.gain.setTargetAtTime(level, now, 1.5);
  }

  /** Schedule the phrase's next note when its time comes. */
  function step() {
    if (!context || !started) return;
    if (context.state === 'suspended') return;
    while (nextTime < context.currentTime + 0.25) {
      if (noteIndex < notesKept) {
        pluck(LULLABY[noteIndex], nextTime, 0.5, 2.6);
      }
      noteIndex = (noteIndex + 1) % LULLABY.length;
      nextTime += NOTE_SPACING;
    }
  }

  /** Silence the box for the breathing cue: the room is quiet now. */
  function hush() {
    if (!context || !started) return;
    master.gain.setTargetAtTime(0.0, context.currentTime, 2.0);
  }

  function reset() {
    notesKept = LULLABY.length;
    noteIndex = 0;
    if (context) {
      nextTime = context.currentTime + 0.4;
      master.gain.setTargetAtTime(0.5, context.currentTime, 1.0);
    }
  }

  return { start, step, onSettled, hush, reset, notesLeft: () => notesKept };
}
