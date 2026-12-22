// Keyboard and mouse input: arrows/WASD drive, Space drifts, E or Shift
// fires the item, P pauses, R restarts, M mutes, mouse steers on hold.
export function createInput(canvas) {
  const keys = new Set();
  const state = { steer: 0, throttle: 0, drift: false, useItem: false, mouseSteer: null };
  const pressed = new Set();
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointerdown', (e) => { state.mouseSteer = e.offsetX; });
  canvas.addEventListener('pointermove', (e) => { if (state.mouseSteer != null) state.mouseSteer = e.offsetX; });
  window.addEventListener('pointerup', () => { state.mouseSteer = null; });
  function read() {
    let steer = 0, throttle = 0;
    if (keys.has('arrowleft') || keys.has('a')) steer -= 1;
    if (keys.has('arrowright') || keys.has('d')) steer += 1;
    if (keys.has('arrowup') || keys.has('w')) throttle += 1;
    if (keys.has('arrowdown') || keys.has('s')) throttle -= 1;
    if (state.mouseSteer != null) {
      steer = Math.max(-1, Math.min(1, (state.mouseSteer - canvas.clientWidth / 2) / 220));
      if (throttle === 0) throttle = 1;
    }
    const useItem = pressed.has('e') || pressed.has('shift');
    const frame = {
      steer, throttle,
      drift: keys.has(' ') || keys.has('spacebar'),
      useItem,
      pause: pressed.has('p'), restart: pressed.has('r'), mute: pressed.has('m'),
      confirm: pressed.has('enter') || pressed.has(' '),
      left: pressed.has('arrowleft') || pressed.has('a'),
      right: pressed.has('arrowright') || pressed.has('d'),
      up: pressed.has('arrowup') || pressed.has('w'),
      down: pressed.has('arrowdown') || pressed.has('s'),
    };
    pressed.clear();
    return frame;
  }
  return { read, keys };
}
export const CONTROL_LINES = [
  ['DRIVE', 'WASD / ARROWS'], ['DRIFT', 'SPACE + STEER'], ['ITEM', 'E / SHIFT'],
  ['PAUSE', 'P'], ['RESTART', 'R'], ['MUTE', 'M'], ['MOUSE', 'HOLD + STEER'],
];
