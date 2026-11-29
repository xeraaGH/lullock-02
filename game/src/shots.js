// The screenshot scenes behind ?shot=start|mid|late|breath. Each one stages
// the real game state — the same state a player reaches by rocking the
// mobile — and the real renderer paints it, so the frame is what a session
// genuinely looks like at that point, and the same seed always gives the
// same frame.
import { SCREEN_BREATH, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Set the game to the named scene (start, mid, late or breath) and return
 * the screen to draw. Unknown names stage the start.
 */
export function stageShot(name, game) {
  const mobile = game.mobile;
  const charms = game.charms;
  const lamp = game.lamp;
  const breathing = game.breathing;

  if (name === 'mid') {
    // Three charms at rest, the room halfway to indigo, stars waking.
    mobile.state.angle = -0.15;
    mobile.state.speed = 0.02;
    settle(charms, 0);
    settle(charms, 1);
    settle(charms, 2);
    game.settled = 3;
    lamp.state.dim = 3;
    lamp.step(0.001, 3);
    lamp.state.dim = 3;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'late') {
    // All five charms at rest, the room deep indigo, only the moon's light left.
    mobile.state.angle = 0;
    mobile.state.speed = 0;
    for (let index = 0; index < charms.state.length; index += 1) settle(charms, index);
    game.settled = 5;
    lamp.state.dim = 5;
    lamp.step(0.001, 5);
    lamp.state.dim = 5;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'breath') {
    // The closing cue, mid in-breath, big and readable even when shrunk.
    for (let index = 0; index < charms.state.length; index += 1) settle(charms, index);
    game.settled = 5;
    lamp.state.dim = 5;
    lamp.step(0.001, 5);
    lamp.state.dim = 5;
    breathing.begin();
    breathing.state.fade = 1;
    breathing.state.fullness = 0.62;
    breathing.state.left = 2.5;
    return { screen: SCREEN_BREATH };
  }
  // start: a warm amber nursery, the mobile mid-rock, the moon charm lit.
  mobile.state.angle = -0.28;
  mobile.state.speed = 0.06;
  game.settled = 0;
  lamp.state.dim = 0;
  lamp.step(0.001, 0);
  lamp.state.dim = 0;
  return { screen: SCREEN_PLAY };
}

function settle(charms, index) {
  const charm = charms.state[index];
  charm.settled = true;
  charm.linger = 1;
  charm.settleEase = 1;
}
