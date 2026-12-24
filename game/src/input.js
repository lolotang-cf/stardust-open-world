// Keyboard, mouse and touch input. Held keys give a walk direction; one-shot
// presses (interact, pause, map, confirm) are queued as flags taken once by
// the loop. Clicking the world sets a walk-to point; on touch screens a
// virtual joystick appears where the thumb lands.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MAP = 4;
export const ACTION_MUTE = 8;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const CONFIRM = new Set(['Space', 'Enter']);
const INTERACT = new Set(['KeyE', 'Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MAP = new Set(['KeyM', 'Tab']);
const MUTE = new Set(['KeyN']);
const SPRINT = new Set(['ShiftLeft', 'ShiftRight']);

export function createInput(canvas, toWorld) {
  const held = { left: false, right: false, up: false, down: false, sprint: false };
  let actions = 0;
  let interactQueued = false;
  let clickPoint = null;
  const joystick = { active: false, id: -1, baseX: 0, baseY: 0, dx: 0, dy: 0 };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) {
      if (MAP.has(event.code) || PAUSE.has(event.code)) event.preventDefault();
      return;
    }
    if (LEFT.has(event.code)) held.left = true;
    else if (RIGHT.has(event.code)) held.right = true;
    else if (UP.has(event.code)) held.up = true;
    else if (DOWN.has(event.code)) held.down = true;
    else if (SPRINT.has(event.code)) held.sprint = true;
    else if (CONFIRM.has(event.code)) {
      actions |= ACTION_CONFIRM;
      interactQueued = true;
    } else if (INTERACT.has(event.code)) interactQueued = true;
    else if (PAUSE.has(event.code)) actions |= ACTION_PAUSE;
    else if (MAP.has(event.code)) actions |= ACTION_MAP;
    else if (MUTE.has(event.code)) actions |= ACTION_MUTE;
    else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) held.left = false;
    else if (RIGHT.has(event.code)) held.right = false;
    else if (UP.has(event.code)) held.up = false;
    else if (DOWN.has(event.code)) held.down = false;
    else if (SPRINT.has(event.code)) held.sprint = false;
  });
  window.addEventListener('blur', () => {
    held.left = held.right = held.up = held.down = held.sprint = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    actions |= ACTION_CONFIRM;
    if (event.pointerType === 'touch') {
      joystick.active = true;
      joystick.id = event.pointerId;
      joystick.baseX = event.clientX;
      joystick.baseY = event.clientY;
      joystick.dx = 0;
      joystick.dy = 0;
    } else {
      clickPoint = toWorld(event.clientX, event.clientY);
      interactQueued = true;
    }
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!joystick.active || event.pointerId !== joystick.id) return;
    joystick.dx = event.clientX - joystick.baseX;
    joystick.dy = event.clientY - joystick.baseY;
    const length = Math.hypot(joystick.dx, joystick.dy);
    if (length > 56) {
      joystick.dx = (joystick.dx / length) * 56;
      joystick.dy = (joystick.dy / length) * 56;
    }
  });
  const endPointer = (event) => {
    if (event.pointerId === joystick.id) {
      joystick.active = false;
      joystick.dx = 0;
      joystick.dy = 0;
    }
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  return {
    joystick,
    /** The current walk input snapshot for one simulation step. */
    snapshot() {
      let moveX = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      let moveY = (held.down ? 1 : 0) - (held.up ? 1 : 0);
      if (joystick.active && Math.hypot(joystick.dx, joystick.dy) > 9) {
        moveX = joystick.dx / 56;
        moveY = joystick.dy / 56;
      }
      const interact = interactQueued;
      interactQueued = false;
      return { moveX, moveY, sprint: held.sprint, interact };
    },
    /** One-shot action flags since the last call. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** A world point the player clicked to walk to, or null. */
    takeClick() {
      const point = clickPoint;
      clickPoint = null;
      return point;
    },
  };
}
