// The wooden mobile arm: one slow turn around the ceiling pivot, with soft
// inertia. The arm never hurries — its speed is capped low and it eases
// toward the player's steering, then eases back to stillness. Each charm's
// thread sways like a pendulum, lagging a little behind the arm.
import { ARM_EASE, ARM_LIMIT, ARM_MAX_SPEED, PIVOT } from './config.js';

export function createMobile() {
  const state = {
    /** The arm's angle, radians from straight down. */
    angle: -0.45,
    /** The arm's turning speed, radians per second. */
    speed: 0,
    /** Each charm's sway angle, radians from vertical, lagging the arm. */
    sway: [0.06, -0.05, 0.08, -0.06, 0.05],
  };

  /** Steer the arm for one step: keys push it, a drag pulls it toward the
   * pointer. `brake` (0..1) eases the arm near a shadow, so it hesitates
   * there instead of rushing past: the mobile slows where a charm can rest. */
  function step(dt, direction, dragTarget, brake = 1) {
    let wanted = 0;
    if (dragTarget !== null) {
      wanted = (dragTarget * ARM_LIMIT - state.angle) * 1.6;
    } else {
      wanted = direction * ARM_MAX_SPEED;
    }
    wanted = Math.max(-ARM_MAX_SPEED, Math.min(ARM_MAX_SPEED, wanted)) * brake;
    state.speed += (wanted - state.speed) * Math.min(1, ARM_EASE * dt);
    state.angle += state.speed * dt;
    if (state.angle > ARM_LIMIT) {
      state.angle = ARM_LIMIT;
      state.speed = 0;
    } else if (state.angle < -ARM_LIMIT) {
      state.angle = -ARM_LIMIT;
      state.speed = 0;
    }
    // The threads trail the arm: each sways toward the arm's motion, then
    // settles back, a little out of step with its neighbours.
    for (let index = 0; index < state.sway.length; index += 1) {
      const target = -state.speed * 0.55 + Math.sin(index * 1.7) * 0.012;
      state.sway[index] += (target - state.sway[index]) * Math.min(1, 1.8 * dt);
    }
  }

  /** Where a charm hangs on the arm, before its thread: the pivot plus the
   * charm's offset along the turned arm. */
  function hangPoint(offset) {
    const cos = Math.cos(state.angle);
    const sin = Math.sin(state.angle);
    return {
      x: PIVOT.x + offset * cos,
      y: PIVOT.y + offset * sin,
    };
  }

  function reset() {
    state.angle = -0.45;
    state.speed = 0;
    state.sway = [0.06, -0.05, 0.08, -0.06, 0.05];
  }

  return { state, step, hangPoint, reset };
}
