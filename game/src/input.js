// Keyboard, mouse and pointer input. Aiming follows the pointer (or the arrow keys), the
// power is charged while the space key is held, and one-shot actions (start, restart, pause)
// are queued as flags so a press between frames is not lost.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const SWEEP = new Set(['ShiftLeft', 'ShiftRight']);

export function createInput(target, canvas) {
  const keys = new Set();
  const actions = { value: 0 };
  let releaseRequest = false;
  let spaceHeld = false;
  let pointer = { x: 0, y: 0, inside: false };

  const toLocal = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (1280 / rect.width),
      y: (event.clientY - rect.top) * (720 / rect.height),
    };
  };

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      if (!event.repeat) spaceHeld = true;
      event.preventDefault();
      return;
    }
    if (CONFIRM.has(event.code) || PAUSE.has(event.code) || LEFT.has(event.code) || RIGHT.has(event.code) || SWEEP.has(event.code)) {
      if (!event.repeat) {
        if (CONFIRM.has(event.code)) actions.value |= ACTION_CONFIRM;
        if (PAUSE.has(event.code)) actions.value |= ACTION_PAUSE;
      }
    }
    if (LEFT.has(event.code) || RIGHT.has(event.code) || SWEEP.has(event.code)) keys.add(event.code);
    if (CONFIRM.has(event.code) || PAUSE.has(event.code)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') {
      spaceHeld = false;
      releaseRequest = true;
      return;
    }
    keys.delete(event.code);
    if (LEFT.has(event.code) || RIGHT.has(event.code) || SWEEP.has(event.code)) keys.delete(event.code);
  });
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointermove', (event) => { pointer = toLocal(event); pointer.inside = true; });
  canvas.addEventListener('pointerdown', (event) => {
    pointer = toLocal(event);
    pointer.inside = true;
    if (event.button === 0) actions.value |= ACTION_CONFIRM;
  });
  canvas.addEventListener('pointerleave', () => { pointer.inside = false; });

  return {
    pointer,
    keys,
    left() { return keys.has('ArrowLeft') || keys.has('KeyA'); },
    right() { return keys.has('ArrowRight') || keys.has('KeyD'); },
    sweeping() { return keys.has('ShiftLeft') || keys.has('ShiftRight'); },
        charging() { return spaceHeld; },
        takeRelease() {
          const value = releaseRequest;
          releaseRequest = false;
          return value;
        },
        takeActions() {
          const value = actions.value;
          actions.value = 0;
          return value;
        },
  };
}