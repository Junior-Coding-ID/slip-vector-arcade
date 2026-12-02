// input.js — keyboard and mouse listeners, attached exactly once.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouse: { x: 640, y: 600, active: false, down: false },
    pressed: new Set(), // keys pressed since last consume
    clicked: false,
  };

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ShiftLeft: 'slow', ShiftRight: 'slow',
    Space: 'pulse',
    KeyR: 'restart',
  };

  window.addEventListener('keydown', (e) => {
    const k = KEYMAP[e.code];
    if (k) {
      if (!input.keys.has(k)) input.pressed.add(k);
      input.keys.add(k);
      e.preventDefault();
    }
    if (e.code === 'Enter') input.pressed.add('restart');
  });
  window.addEventListener('keyup', (e) => {
    const k = KEYMAP[e.code];
    if (k) input.keys.delete(k);
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = ((e.clientX - r.left) / r.width) * 1280;
    input.mouse.y = ((e.clientY - r.top) / r.height) * 800;
    input.mouse.active = true;
  });
  canvas.addEventListener('mousedown', () => {
    input.mouse.down = true;
    input.clicked = true;
  });
  window.addEventListener('mouseup', () => {
    input.mouse.down = false;
  });
  canvas.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    const r = canvas.getBoundingClientRect();
    input.mouse.x = ((t.clientX - r.left) / r.width) * 1280;
    input.mouse.y = ((t.clientY - r.top) / r.height) * 800;
    input.mouse.active = true;
    input.clicked = true;
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    const r = canvas.getBoundingClientRect();
    input.mouse.x = ((t.clientX - r.left) / r.width) * 1280;
    input.mouse.y = ((t.clientY - r.top) / r.height) * 800;
    e.preventDefault();
  }, { passive: false });

  input.consume = function consume(name) {
    if (input.pressed.has(name) || (name === 'restart' && input.clicked)) {
      input.pressed.delete(name);
      if (name === 'restart') input.clicked = false;
      return true;
    }
    return false;
  };
  input.clearClick = function clearClick() {
    input.clicked = false;
    input.pressed.delete('restart');
  };
  return input;
}
