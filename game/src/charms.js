// The five charms and their shadows. A charm settles when the player turns
// the arm until the charm hangs over the shadow painted for it on the wall
// and lets it linger there a moment: it locks gently in place, stops
// swaying, and glows softly. A settled charm never moves again this session.
import { ALIGN_TOLERANCE, CHARMS, PIVOT, SETTLE_LINGER } from './config.js';

export function createCharms() {
  const state = CHARMS.map((charm) => ({
    ...charm,
    /** Where the charm's shadow sits on the wall, fixed for the session. */
    shadow: shadowPosition(charm),
    settled: false,
    /** 0..1: how long the charm has lingered over its shadow. */
    linger: 0,
    /** 0..1: the settle-in ease, so the lock is a slow glow, never a snap. */
    settleEase: 0,
  }));

  return { state };
}

/** A charm's shadow sits where the charm hangs when the arm rests at the
 * charm's own target angle, on the wall behind the mobile. */
export function shadowPosition(charm) {
  const cos = Math.cos(charm.target);
  const sin = Math.sin(charm.target);
  const hangX = PIVOT.x + charm.offset * cos;
  const hangY = PIVOT.y + charm.offset * sin;
  return { x: hangX, y: hangY + charm.string };
}

/** How close the arm is to one charm's target, 0 when far, 1 when on it. */
export function alignmentOf(charmState, armAngle) {
  const gap = Math.abs(armAngle - charmState.target);
  return Math.max(0, 1 - gap / (ALIGN_TOLERANCE * 2.4));
}

/**
 * Advance the settle logic one step. Returns the charms that settled on this
 * step, so the caller can chime and dim for each. A charm only settles while
 * the arm turns slowly over its shadow: rushing past never locks it.
 */
export function stepCharms(charms, armAngle, armSpeed, dt) {
  const settledNow = [];
  for (const charm of charms.state) {
    if (charm.settled) {
      charm.settleEase = Math.min(1, charm.settleEase + dt / 1.4);
      continue;
    }
    const gap = Math.abs(armAngle - charm.target);
    const slowEnough = Math.abs(armSpeed) < 0.12;
    if (gap <= ALIGN_TOLERANCE && slowEnough) {
      charm.linger += dt / SETTLE_LINGER;
      if (charm.linger >= 1) {
        charm.settled = true;
        charm.linger = 1;
        settledNow.push(charm);
      }
    } else {
      charm.linger = Math.max(0, charm.linger - dt / 0.5);
    }
  }
  return settledNow;
}

/** How many charms are resting against their shadows. */
export function settledCount(charms) {
  let count = 0;
  for (const charm of charms.state) if (charm.settled) count += 1;
  return count;
}

/** The next charm still waiting for its shadow, for the gentle highlight. */
export function nextUnsettled(charms) {
  for (const charm of charms.state) if (!charm.settled) return charm;
  return null;
}
