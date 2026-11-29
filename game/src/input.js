// Keyboard and pointer input. Held keys give a steering direction; one-shot
// presses (begin, again) are queued as bit flags and taken once by the loop,
// so a press between two frames is never lost and never counted twice.
// Dragging sideways steers the arm toward the pointer: the drag target is a
// fraction of the arm's travel, so a slow drag rocks the mobile slowly.
export const ACTION_BEGIN = 1;
export const ACTION_AGAIN = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const BEGIN = new Set(['Space', 'Enter']);
const AGAIN = new Set(['KeyR']);

export function createInput(canvas) {
  let left = false;
  let right = false;
  let actions = 0;
  /** Drag target as a fraction of the arm's travel, -1..1, or null when idle. */
  let dragTarget = null;

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (BEGIN.has(event.code)) {
      if (!event.repeat) actions |= ACTION_BEGIN;
    } else if (AGAIN.has(event.code)) {
      if (!event.repeat) actions |= ACTION_AGAIN;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  // A key released while the tab is hidden never sends keyup: let go on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    dragTarget = null;
  });

  function pointerFraction(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / Math.max(1, rect.width);
    return Math.max(-1, Math.min(1, (x - 0.5) * 2));
  }

  canvas.addEventListener('pointerdown', (event) => {
    dragTarget = pointerFraction(event);
    actions |= ACTION_BEGIN;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (dragTarget !== null) dragTarget = pointerFraction(event);
  });
  function endDrag() {
    dragTarget = null;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** The drag target fraction, or null when the pointer is not dragging. */
    dragTarget() {
      return dragTarget;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
