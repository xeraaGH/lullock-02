// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The session
// moves between three screens: title, play, and the closing breathing cue.
// ?shot=start|mid|late|breath stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
// window.__lullock exposes the live state for playtesting: screen, settled
// count, dim, and the music box's notes left.
import { STEP } from './config.js';
import { createCharms, nextUnsettled, settledCount, stepCharms } from './charms.js';
import { createLamp } from './lamp.js';
import { createMobile } from './mobile.js';
import { createMusicBox } from './music-box.js';
import { createBreathing } from './breathing.js';
import { ACTION_AGAIN, ACTION_BEGIN, createInput } from './input.js';
import { createRenderer, SCREEN_BREATH, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');

const game = {
  screen: SCREEN_TITLE,
  mobile: createMobile(),
  charms: createCharms(),
  lamp: createLamp(),
  music: createMusicBox(),
  breathing: createBreathing(),
  settled: 0,
  highlight: null,
};

const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

/** Start again from a warm room: every charm back on the mobile. */
function resetSession() {
  game.mobile.reset();
  game.charms = createCharms();
  game.lamp.reset();
  game.music.reset();
  game.breathing.reset();
  game.settled = 0;
  game.highlight = null;
  game.screen = SCREEN_PLAY;
}

function runShot(name) {
  const scene = stageShot(name, game);
  game.screen = scene.screen;
  game.highlight = game.screen === SCREEN_PLAY ? nextUnsettled(game.charms) : null;
  let painted = 0;
  function paint() {
    renderer.draw(game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let accumulator = 0;
  let last = performance.now();

  function beginSession() {
    game.music.start();
    game.screen = SCREEN_PLAY;
    announce('Playing. Rock the mobile gently, and rest each charm on its shadow.');
  }

  function step(dt) {
    if (game.screen === SCREEN_TITLE) {
      // The mobile rocks on its own behind the title, slow and idle.
      game.mobile.step(dt, 0, null);
      return;
    }
    if (game.screen === SCREEN_BREATH) {
      // The room keeps easing to its darkest while the breathing cue plays.
      game.lamp.step(dt, 5);
      game.breathing.step(dt);
      return;
    }
    // Near a shadow the arm brakes, so it hesitates where a charm can rest.
    let brake = 1;
    for (const charm of game.charms.state) {
      if (!charm.settled && Math.abs(game.mobile.state.angle - charm.target) < 0.09) brake = 0.3;
    }
    game.mobile.step(dt, input.direction(), input.dragTarget(), brake);
    const settledNow = stepCharms(game.charms, game.mobile.state.angle, game.mobile.state.speed, dt);
    for (const charm of settledNow) {
      game.music.onSettled();
      announce(`${charm.name} rests. The room dims a little, and the music box thins.`);
    }
    game.settled = settledCount(game.charms);
    game.highlight = nextUnsettled(game.charms);
    game.lamp.step(dt, game.settled);
    game.music.step();
    if (game.settled >= 5) {
      game.music.hush();
      game.screen = SCREEN_BREATH;
      game.breathing.begin();
      announce('All five charms rest. Breathe in… hold… breathe out…');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    if (actions & ACTION_BEGIN) {
      if (game.screen === SCREEN_TITLE) beginSession();
      else game.music.start();
    }
    if (actions & ACTION_AGAIN && game.screen === SCREEN_BREATH) {
      resetSession();
      announce('Playing again. Rock the mobile gently.');
    }
    if (game.screen === SCREEN_TITLE || game.screen === SCREEN_PLAY || game.screen === SCREEN_BREATH) {
      while (accumulator >= STEP) {
        step(STEP);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game);
  }

  // Leaving the tab pauses nothing — there is nothing to lose — but the
  // music box waits quietly until the player returns.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) game.music.hush();
  });

  window.__lullock = {
    game,
    state() {
      return {
        screen: game.screen,
        settled: game.settled,
        dim: game.lamp.state.dim,
        notesLeft: game.music.notesLeft(),
        angle: game.mobile.state.angle,
        linger: game.charms.state.map((c) => +c.linger.toFixed(2)),
        breathing: game.breathing.state.active,
      };
    },
  };

  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
