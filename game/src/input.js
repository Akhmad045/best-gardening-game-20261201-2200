// Keyboard and pointer input for the garden.
// Held keys steer the gardener (arrows or WASD, all four directions); one-shot key presses
// and clicks are queued and taken once by the loop, so a press between two frames is never
// lost and never counted twice. Pointer positions are reported in the canvas's logical
// 1280x720 coordinates, whatever the window size.

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const PREVENT = new Set([...LEFT, ...RIGHT, ...UP, ...DOWN, 'Space']);

export function createInput(canvas) {
  const held = new Set();
  const pressed = [];
  const clicks = [];
  let pointerX = 640;
  let pointerY = 360;
  let pointerActive = false;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (PREVENT.has(event.code)) event.preventDefault();
    held.add(event.code);
    if (!event.repeat) pressed.push(event.code);
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    held.clear();
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    pointerX = p.x;
    pointerY = p.y;
    pointerActive = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    pointerX = p.x;
    pointerY = p.y;
    pointerActive = true;
    clicks.push(p);
  });

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    get directionX() {
      return (held.has('ArrowRight') || held.has('KeyD') ? 1 : 0)
        - (held.has('ArrowLeft') || held.has('KeyA') ? 1 : 0);
    },
    /** -1 for up, 1 for down, 0 for neither or both. */
    get directionY() {
      return (held.has('ArrowDown') || held.has('KeyS') ? 1 : 0)
        - (held.has('ArrowUp') || held.has('KeyW') ? 1 : 0);
    },
    /** Latest pointer position in logical coordinates. */
    get pointerX() { return pointerX; },
    get pointerY() { return pointerY; },
    /** True once the pointer has moved over the canvas. */
    get pointerActive() { return pointerActive; },
    /** One-shot key presses since the last call, as event.code strings. */
    takeKeys() {
      return pressed.splice(0, pressed.length);
    },
    /** Clicks since the last call, as {x, y} in logical coordinates. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    /** Is this code held down right now? */
    isHeld(code) { return held.has(code); },
  };
}
