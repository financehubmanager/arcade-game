// EMBER RING — input.js
// One job: turn keyboard and mouse into a single clean input state the game
// reads once per frame. Keys answer in the same frame they are pressed.

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'dash',
  Enter: 'confirm',
  KeyR: 'restart',
  KeyM: 'mute',
  KeyP: 'pause',
  Digit1: 'choice1',
  Numpad1: 'choice1',
  Digit2: 'choice2',
  Numpad2: 'choice2',
};

export function createInput() {
  const held = new Set();
  const pressed = new Set();
  let mouseX = 0;
  let mouseY = 0;
  let mouseDown = false;

  function onKeyDown(event) {
    const action = KEYMAP[event.code];
    if (!action) return;
    event.preventDefault();
    if (!held.has(action)) pressed.add(action);
    held.add(action);
  }

  function onKeyUp(event) {
    const action = KEYMAP[event.code];
    if (!action) return;
    held.delete(action);
  }

  function onMouseMove(event) {
    mouseX = event.clientX;
    mouseY = event.clientY;
  }

  function onMouseDown(event) {
    mouseDown = true;
    pressed.add('dash');
  }

  function onMouseUp() {
    mouseDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  return {
    get left() { return held.has('left'); },
    get right() { return held.has('right'); },
    get up() { return held.has('up'); },
    get down() { return held.has('down'); },
    get dashHeld() { return held.has('dash'); },
    get mouse() { return { x: mouseX, y: mouseY, down: mouseDown }; },
    // True once, on the frame the key went down. The game drains it each frame.
    wasPressed(action) { return pressed.has(action); },
    endFrame() { pressed.clear(); },
  };
}
