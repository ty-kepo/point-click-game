// input.js — mouse and keyboard, translated into game intentions:
// hover (what is under the cursor), click (walk there and act, double
// click to hurry), and keys for walking, cycling hotspots and shortcuts.

export function attachInput(canvas, handlers) {
  let lastClickAt = 0;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      px: event.clientX - rect.left,
      py: event.clientY - rect.top,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    handlers.onHover(p.x, p.y, p.px, p.py);
  });
  canvas.addEventListener('mouseleave', () => handlers.onHover(-1, -1, 0, 0));
  canvas.addEventListener('click', (event) => {
    const now = performance.now();
    const hurry = now - lastClickAt < 350;
    lastClickAt = now;
    const p = toCanvas(event);
    handlers.onClick(p.x, p.y, hurry);
  });
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    const p = toCanvas(event);
    handlers.onRightClick(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'Tab') {
      event.preventDefault();
      handlers.onKey(event.shiftKey ? 'tab-back' : 'tab');
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      handlers.onKey('enter');
    } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      handlers.onKey('left');
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      handlers.onKey('right');
    } else if (key >= '1' && key <= '4') {
      handlers.onKey(`room-${key}`);
    } else if (key === 'h' || key === 'H') {
      handlers.onKey('hint');
    } else if (key === 'm' || key === 'M') {
      handlers.onKey('mute');
    } else if (key === 'Escape') {
      handlers.onKey('escape');
    } else if (key === 'l' || key === 'L') {
      handlers.onKey('verb-look');
    } else if (key === 't' || key === 'T') {
      handlers.onKey('verb-take');
    } else if (key === 'u' || key === 'U') {
      handlers.onKey('verb-use');
    }
  });
}
