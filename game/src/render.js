// Drawing only: the room's state and the current screen in, pixels out.
// The 1280x720 room is scaled to fit the window and centred, the margin
// filled with the wall colour. All art is drawn with canvas shapes — soft
// wooden charms, painted shadows, a dusk window — nothing loaded from a file.
import { FIELD, FONT, FONT_UI, PIVOT } from './config.js';
import { alignmentOf } from './charms.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';

const WOOD = '#b07a3e';
const WOOD_DARK = '#8a5c2c';
const CREAM = '#f6e8c8';
const CHARM_FILL = '#e8c88a';
const CHARM_LINE = '#7a4e22';

/** The painted stars that wake on the wall as the room darkens. */
const WALL_STARS = [
  { x: 120, y: 90, r: 2.2 }, { x: 210, y: 150, r: 1.6 }, { x: 300, y: 80, r: 2.0 },
  { x: 980, y: 90, r: 2.2 }, { x: 1080, y: 160, r: 1.7 }, { x: 1160, y: 100, r: 2.0 },
  { x: 160, y: 260, r: 1.5 }, { x: 1120, y: 300, r: 1.6 }, { x: 60, y: 420, r: 1.8 },
  { x: 1220, y: 430, r: 1.8 }, { x: 420, y: 70, r: 1.5 }, { x: 860, y: 64, r: 1.6 },
];

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, font) {
    const key = `${size}:${font}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function circle(x, y, r) {
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fill();
  }

  function starPath(x, y, r, points) {
    context.beginPath();
    for (let i = 0; i < points * 2; i += 1) {
      const radius = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / points;
      const px = x + Math.cos(a) * radius;
      const py = y + Math.sin(a) * radius;
      if (i === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
    context.fill();
  }

  /** One carved charm, drawn at (x, y) with radius r, facing the room. */
  function drawCharm(kind, x, y, r, fill, line) {
    context.save();
    context.translate(x, y);
    context.fillStyle = fill;
    context.strokeStyle = line;
    context.lineWidth = 2.5;
    if (kind === 'moon') {
      // A crescent: the outer arc sweeps the left side, the inner arc cuts
      // the bite back through the same two horn points.
      context.beginPath();
      context.arc(0, 0, r, Math.PI / 3, (Math.PI * 5) / 3, false);
      context.arc(r * 0.825, 0, r * 0.925, 1.93, (Math.PI * 2) - 1.93, false);
      context.closePath();
      context.fill();
      context.stroke();
      circle(-r * 0.35, -r * 0.1, r * 0.07);
    } else if (kind === 'star') {
      starPath(0, 0, r, 5);
      context.stroke();
    } else if (kind === 'cloud') {
      // Fill only: stroking each lobe separately drew a Venn diagram.
      context.beginPath();
      context.arc(-r * 0.5, r * 0.15, r * 0.45, 0, Math.PI * 2);
      context.arc(0, -r * 0.2, r * 0.55, 0, Math.PI * 2);
      context.arc(r * 0.52, r * 0.15, r * 0.45, 0, Math.PI * 2);
      context.fill();
    } else if (kind === 'bird') {
      context.beginPath();
      context.ellipse(0, 0, r * 0.95, r * 0.62, 0, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.beginPath();
      context.arc(r * 0.55, -r * 0.42, r * 0.38, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.beginPath();
      context.moveTo(r * 0.88, -r * 0.45);
      context.lineTo(r * 1.18, -r * 0.32);
      context.lineTo(r * 0.88, -r * 0.28);
      context.closePath();
      context.fill();
      context.beginPath();
      context.ellipse(-r * 0.1, -r * 0.05, r * 0.5, r * 0.22, -0.5, 0, Math.PI * 2);
      context.fill();
    } else if (kind === 'fish') {
      context.beginPath();
      context.ellipse(0, 0, r * 0.95, r * 0.55, 0, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.beginPath();
      context.moveTo(-r * 0.8, 0);
      context.lineTo(-r * 1.3, -r * 0.5);
      context.lineTo(-r * 1.3, r * 0.5);
      context.closePath();
      context.fill();
      context.fillStyle = line;
      circle(r * 0.45, -r * 0.12, r * 0.08);
    }
    context.restore();
  }

  function drawRoom(palette, stars) {
    context.fillStyle = palette.wall;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // The dusk window, left: sky, low sun, sleepy hills.
    context.save();
    context.beginPath();
    context.rect(84, 96, 220, 260);
    context.clip();
    context.fillStyle = palette.sky;
    context.fillRect(84, 96, 220, 260);
    context.fillStyle = palette.lamp;
    context.globalAlpha = 0.55 + 0.3 * palette.glow;
    circle(240, 300, 26);
    context.globalAlpha = 1;
    context.fillStyle = palette.floor;
    context.globalAlpha = 0.55;
    context.beginPath();
    context.ellipse(150, 380, 180, 60, 0, Math.PI, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.ellipse(300, 390, 160, 50, 0, Math.PI, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
    context.restore();
    context.strokeStyle = WOOD_DARK;
    context.lineWidth = 10;
    context.strokeRect(84, 96, 220, 260);
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(194, 96);
    context.lineTo(194, 356);
    context.moveTo(84, 226);
    context.lineTo(304, 226);
    context.stroke();
    // Wall stars, waking as the room darkens.
    if (stars > 0.02) {
      context.fillStyle = '#f2ead8';
      context.globalAlpha = stars * 0.9;
      for (const star of WALL_STARS) {
        starPath(star.x, star.y, star.r * 2.4, 4);
      }
      context.globalAlpha = 1;
    }
    // Floorboards and a round rug under the mobile.
    context.fillStyle = palette.floor;
    context.fillRect(0, 600, FIELD.width, 120);
    context.fillStyle = 'rgba(0, 0, 0, 0.12)';
    for (let y = 624; y < FIELD.height; y += 24) context.fillRect(0, y, FIELD.width, 2);
    context.fillStyle = 'rgba(246, 232, 200, 0.16)';
    context.beginPath();
    context.ellipse(640, 668, 300, 34, 0, 0, Math.PI * 2);
    context.fill();
    // The crib, a quiet silhouette along the bottom.
    context.strokeStyle = 'rgba(90, 58, 30, 0.5)';
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(400, 640);
    context.lineTo(400, 700);
    context.moveTo(880, 640);
    context.lineTo(880, 700);
    context.moveTo(392, 648);
    context.lineTo(888, 648);
    context.stroke();
    context.lineWidth = 3;
    for (let x = 424; x < 880; x += 28) {
      context.beginPath();
      context.moveTo(x, 648);
      context.lineTo(x, 700);
      context.stroke();
    }
    // The bedside lamp, right: warm glow shrinking as the room dims.
    const lampX = 1090;
    const lampY = 470;
    const glowR = 50 + 130 * palette.glow;
    const glow = context.createRadialGradient(lampX, lampY, 8, lampX, lampY, glowR);
    glow.addColorStop(0, palette.lamp);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.globalAlpha = 0.15 + 0.45 * palette.glow;
    context.fillStyle = glow;
    context.fillRect(lampX - glowR, lampY - glowR, glowR * 2, glowR * 2);
    context.globalAlpha = 1;
    context.fillStyle = WOOD_DARK;
    context.fillRect(lampX - 34, 540, 68, 10);
    context.fillRect(lampX - 3, 500, 6, 42);
    context.fillStyle = palette.lamp;
    context.beginPath();
    context.moveTo(lampX - 30, 500);
    context.lineTo(lampX + 30, 500);
    context.lineTo(lampX + 18, 452);
    context.lineTo(lampX - 18, 452);
    context.closePath();
    context.fill();
  }

  function drawShadows(charms, armAngle, palette) {
    for (const charm of charms.state) {
      const shadow = charm.shadow;
      const align = charm.settled ? 1 : alignmentOf(charm, armAngle);
      context.save();
      context.globalAlpha = charm.settled ? 0.5 : 0.22 + 0.3 * align;
      context.fillStyle = charm.settled ? '#f6e8c8' : '#5a3a22';
      drawCharm(charm.kind, shadow.x, shadow.y, charm.size * 1.12, charm.settled ? '#f6e8c8' : '#5a3a22', 'rgba(0,0,0,0)');
      context.restore();
      // A soft ring wakes around a shadow while its charm hovers over it.
      if (!charm.settled && align > 0.45) {
        context.save();
        context.globalAlpha = (align - 0.45) * 1.4;
        context.strokeStyle = '#f6e8c8';
        context.lineWidth = 3;
        context.beginPath();
        context.arc(shadow.x, shadow.y, charm.size * 1.45, 0, Math.PI * 2);
        context.stroke();
        context.restore();
      }
      if (charm.settled) {
        context.save();
        context.globalAlpha = 0.35 + 0.45 * charm.settleEase;
        context.strokeStyle = '#f6e8c8';
        context.lineWidth = 2.5;
        context.beginPath();
        context.arc(shadow.x, shadow.y, charm.size * 1.5, 0, Math.PI * 2);
        context.stroke();
        context.restore();
      }
    }
  }

  function drawMobile(mobile, charms, palette, highlight) {
    const pivot = PIVOT;
    // The ceiling mount and cord.
    context.strokeStyle = WOOD_DARK;
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(pivot.x, 0);
    context.lineTo(pivot.x, pivot.y);
    context.stroke();
    context.fillStyle = WOOD_DARK;
    circle(pivot.x, pivot.y, 10);
    // The wooden arm, turned by the arm's angle.
    context.save();
    context.translate(pivot.x, pivot.y);
    context.rotate(mobile.state.angle);
    context.fillStyle = WOOD;
    context.strokeStyle = WOOD_DARK;
    context.lineWidth = 3;
    context.beginPath();
    context.roundRect(-330, -9, 660, 18, 9);
    context.fill();
    context.stroke();
    context.fillStyle = WOOD_DARK;
    circle(-300, 0, 6);
    circle(-150, 0, 6);
    circle(0, 0, 6);
    circle(150, 0, 6);
    circle(300, 0, 6);
    context.restore();
    // Threads and charms, each swaying on its own thread.
    for (let index = 0; index < charms.state.length; index += 1) {
      const charm = charms.state[index];
      const hang = mobile.hangPoint(charm.offset);
      const sway = mobile.state.sway[index];
      const charmX = hang.x + Math.sin(sway) * charm.string;
      const charmY = hang.y + Math.cos(sway) * charm.string;
      if (charm.settled) {
        // Resting against its shadow: a short thread up to a small wall hook.
        context.strokeStyle = 'rgba(122, 78, 34, 0.8)';
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(charm.shadow.x, charm.shadow.y - charm.size - 14);
        context.lineTo(charm.shadow.x, charm.shadow.y - charm.size + 6);
        context.stroke();
        context.fillStyle = WOOD_DARK;
        circle(charm.shadow.x, charm.shadow.y - charm.size - 14, 4);
        const glow = 0.35 + 0.4 * charm.settleEase;
        context.save();
        context.globalAlpha = glow * 0.5;
        context.fillStyle = '#f6e8c8';
        circle(charm.shadow.x, charm.shadow.y, charm.size * 1.5);
        context.restore();
        drawCharm(charm.kind, charm.shadow.x, charm.shadow.y, charm.size, CHARM_FILL, CHARM_LINE);
        continue;
      }
      context.strokeStyle = 'rgba(90, 58, 30, 0.75)';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(hang.x, hang.y);
      context.lineTo(charmX, charmY);
      context.stroke();
      drawCharm(charm.kind, charmX, charmY, charm.size, CHARM_FILL, CHARM_LINE);
      // The next charm to settle wears a gentle pulsing ring, so the eye
      // knows where the puzzle is pointing.
      if (highlight && highlight.id === charm.id) {
        context.save();
        context.globalAlpha = 0.5 + 0.25 * Math.sin(Date.now() / 500);
        context.strokeStyle = '#fff3d0';
        context.lineWidth = 3;
        context.beginPath();
        context.arc(charmX, charmY, charm.size * 1.45, 0, Math.PI * 2);
        context.stroke();
        context.restore();
      }
      // A thin ring fills while the charm lingers over its shadow.
      if (charm.linger > 0.03) {
        context.save();
        context.strokeStyle = '#fff3d0';
        context.lineWidth = 4;
        context.beginPath();
        context.arc(charmX, charmY, charm.size * 1.45, -Math.PI / 2, -Math.PI / 2 + charm.linger * Math.PI * 2);
        context.stroke();
        context.restore();
      }
    }
  }

  function drawHud(palette, settled, screen) {
    text('Lullock — The Lullaby Mobile', 40, 48, 26, palette.ink, 'left', FONT);
    text('a bedtime puzzle · turn the mobile, rest each charm on its shadow', 40, 78, 17, palette.soft, 'left', FONT_UI);
    // Five small dots: the charms at rest. Progress, never a score.
    for (let index = 0; index < 5; index += 1) {
      const x = 1150 + index * 22;
      context.save();
      context.globalAlpha = index < settled ? 1 : 0.45;
      context.fillStyle = index < settled ? '#f6e8c8' : palette.soft;
      circle(x, 42, 7);
      context.restore();
    }
    if (screen === SCREEN_PLAY) {
      text('drag, or ← → to rock the mobile · hold a charm over its shadow to rest it', 640, 592, 17, palette.soft, 'center', FONT_UI);
    }
  }

  function drawTitle(palette) {
    context.fillStyle = 'rgba(46, 32, 20, 0.28)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text('Lullock', 640, 300, 84, '#fff6e0', 'center', FONT);
    text('The Lullaby Mobile', 640, 352, 34, '#ffe9b8', 'center', FONT);
    text('Turn the wooden mobile, rest each carved charm on its painted shadow,', 640, 412, 21, '#fff3d8', 'center', FONT_UI);
    text('and the nursery dims, the music box thins, and the room falls asleep.', 640, 442, 21, '#fff3d8', 'center', FONT_UI);
    text('click, or press Space to begin', 640, 512, 22, '#fff3d8', 'center', FONT_UI);
    text('drag or ← → to rock · hold a charm over its shadow · no score, no timer, no hurry', 640, 548, 17, '#ffe9b8', 'center', FONT_UI);
  }

  function drawBreath(breathing, palette) {
    const fade = breathing.state.fade;
    context.fillStyle = `rgba(24, 20, 52, ${0.88 * fade})`;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    if (fade < 0.05) return;
    const current = breathing.current();
    const radius = 90 + breathing.state.fullness * 150;
    context.save();
    context.globalAlpha = fade;
    const glow = context.createRadialGradient(640, 320, 10, 640, 320, radius + 60);
    glow.addColorStop(0, 'rgba(232, 220, 245, 0.5)');
    glow.addColorStop(1, 'rgba(232, 220, 245, 0)');
    context.fillStyle = glow;
    context.fillRect(640 - radius - 70, 320 - radius - 70, (radius + 70) * 2, (radius + 70) * 2);
    context.strokeStyle = '#e8dcf5';
    context.lineWidth = 4;
    context.beginPath();
    context.arc(640, 320, radius, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = 'rgba(232, 220, 245, 0.14)';
    context.beginPath();
    context.arc(640, 320, radius, 0, Math.PI * 2);
    context.fill();
    text(`${current.label}…`, 640, 300, 62, '#f2ecfb', 'center', FONT);
    text(String(current.count), 640, 420, 118, '#ffffff', 'center', FONT);
    text('slow breaths · in 4 · hold 7 · out 8', 640, 540, 22, '#b9aed6', 'center', FONT_UI);
    text('press R to rock the mobile again', 640, 580, 18, '#8f84b5', 'center', FONT_UI);
    context.restore();
  }

  /** Paint one frame: the room, the mobile, the HUD, and the screen over it. */
  function draw(game) {
    resize();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = game.lamp.state.palette.wall;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const palette = game.lamp.state.palette;
    drawRoom(palette, game.lamp.state.stars);
    drawShadows(game.charms, game.mobile.state.angle, palette);
    drawMobile(game.mobile, game.charms, palette, game.highlight);
    if (game.screen !== SCREEN_BREATH) drawHud(palette, game.settled, game.screen);
    if (game.screen === SCREEN_TITLE) drawTitle(palette);
    if (game.screen === SCREEN_BREATH) drawBreath(game.breathing, palette);
  }

  return { draw, resize };
}
