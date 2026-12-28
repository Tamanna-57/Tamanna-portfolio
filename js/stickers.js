// The stickers on her laptop lid can be picked up and stuck somewhere else.
export function bootStickers(lid) {
  if (!lid) return;
  let top = 20, held = null;
  lid.addEventListener('dragstart', (e) => e.preventDefault());
  lid.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.stk');
    if (!el || held || e.button) return;
    const L = lid.getBoundingClientRect();
    held = { el, id: e.pointerId, L, dx: e.clientX - L.left - el.offsetLeft, dy: e.clientY - L.top - el.offsetTop, x: e.clientX, tilt: 0 };
    el.setPointerCapture(e.pointerId);
    el.style.zIndex = ++top;
    el.classList.remove('is-stuck'); el.classList.add('is-held');
  });
  lid.addEventListener('pointermove', (e) => {
    if (!held || e.pointerId !== held.id) return;
    const { el, L } = held;
    const x = Math.max(-6, Math.min(L.width - el.offsetWidth + 6, e.clientX - L.left - held.dx));
    const y = Math.max(-6, Math.min(L.height - el.offsetHeight + 6, e.clientY - L.top - held.dy));
    // in percent, so a moved sticker keeps its place when the lid is resized
    el.style.left = `${(x / L.width) * 100}%`; el.style.top = `${(y / L.height) * 100}%`;
    held.tilt += (Math.max(-16, Math.min(16, (e.clientX - held.x) * 1.6)) - held.tilt) * 0.25; // it swings behind the hand
    held.x = e.clientX;
    el.style.setProperty('--swing', `${held.tilt.toFixed(1)}deg`);
  });
  const drop = (e) => {
    if (!held || e.pointerId !== held.id) return;
    const { el, tilt } = held; held = null;
    el.style.setProperty('--r', `${(Math.max(-12, Math.min(12, tilt)) || (Math.random() * 14 - 7)).toFixed(1)}deg`);
    el.style.setProperty('--swing', '0deg');
    el.classList.remove('is-held'); el.classList.add('is-stuck');
  };
  lid.addEventListener('pointerup', drop);
  lid.addEventListener('pointercancel', drop);
}
