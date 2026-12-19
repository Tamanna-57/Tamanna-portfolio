// Boots the two 3D pieces. Everything on the page reads fine without this script.
import { createStreet } from './street.js';
import { createWalker } from './walker.js';
import { createBoard } from './board.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
// a software renderer (no GPU) draws one still frame instead of animating, so scrolling stays smooth
const lowPower = (() => {
  if (/[?&]force-gl\b/.test(location.search)) return false;
  if (navigator.connection && navigator.connection.saveData) return true;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
    const name = gl ? String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : '';
    gl && gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch { return false; }
})();

/* ------------------------------------------------ the journey street */
async function bootStreet() {
  const view = document.querySelector('[data-street]');
  if (!view || !webgl) return;
  const canvas = view.querySelector('canvas');
  const host = view.querySelector('[data-walker]');
  const say = document.querySelector('[data-say]');
  const nameEl = document.querySelector('[data-name]');
  const roleEl = document.querySelector('[data-role]');
  const walker = createWalker(host);

  // her stride: 68 rig units per two steps; the rig is 122 units tall
  let phase = 0, strideRate = 1.2;
  let first = true;
  const street = await createStreet(canvas, {
    reducedMotion, lowPower,
    onStop(stop) {
      if (first) { first = false; return; } // the page already shows the first stop
      nameEl.textContent = stop.name; roleEl.textContent = stop.role;
      say.classList.remove('is-new'); void say.offsetWidth; say.classList.add('is-new');
    },
    onFrame(dt) { phase += dt * strideRate; walker.draw(phase, 'walk'); },
  });
  street.setOnLayout(({ walkerLeft, groundY, pxPerUnit }) => {
    const bodyUnits = 64;                         // she stands about 64 street units tall, like a two-storey door
    const hPx = (bodyUnits / 104) * 122 * pxPerUnit;
    const wPx = hPx * (76 / 122);
    host.style.width = `${wPx.toFixed(1)}px`; host.style.height = `${hPx.toFixed(1)}px`;
    host.style.setProperty('--wx', `${(walkerLeft - wPx * (34 / 76)).toFixed(1)}px`);
    host.style.setProperty('--wy', `${(groundY - hPx * (116 / 122)).toFixed(1)}px`);
    strideRate = 58 / (68 * (hPx / 122));        // pavement px per second / stride px
    if (reducedMotion || lowPower) walker.draw(0, 'idle');
  });
  view.classList.add('is-on');
  if (location.search.includes('debug')) window.__journey = street; // test hook only
}

/* ------------------------------------------------ the screen wall */
async function bootBoard() {
  const board = document.querySelector('[data-board]');
  if (!board || !webgl) return;
  const list = await fetch('assets/screens/screens.json').then((r) => r.json()).catch(() => []);
  const ok = await createBoard(board.querySelector('canvas'), list, { reducedMotion, lowPower });
  if (ok) board.classList.add('is-on');
}

bootStreet().catch((e) => console.warn('street', e));
bootBoard().catch((e) => console.warn('board', e));

/* ------------------------------------------------ expertise: the stage follows the block you are reading */
function bootExpertise() {
  const sec = document.getElementById('expertise');
  if (!sec) return;
  const blocks = [...sec.querySelectorAll('.fc-block')];
  const stage = sec.querySelector('.fc-stage');
  const layers = [...sec.querySelectorAll('.fc-layer')];
  const narrow = matchMedia('(max-width: 900px)');

  // on phones each panel sits under its own block; on wider screens they share the pinned stage
  function place() {
    layers.forEach((layer, i) => {
      const home = narrow.matches ? blocks[i] : stage;
      if (layer.parentElement !== home) home.appendChild(layer);
    });
    fit();
    if (narrow.matches) layers.forEach((l) => l.classList.add('is-on'));
    else layers.forEach((l, i) => l.classList.toggle('is-on', i === active));
  }
  // the window mock is drawn at 646px wide and scaled to whatever room its panel has
  function fit() {
    layers.forEach((layer) => {
      const w = layer.getBoundingClientRect().width || 736;
      const side = narrow.matches ? 14 : 45;
      layer.style.setProperty('--fit', Math.min(1, (w - side * 2) / 646).toFixed(4));
      const win = layer.querySelector('.win');
      if (win) { win.style.left = `${side}px`; win.style.top = narrow.matches ? '18px' : '34px'; }
    });
  }
  let active = 0;
  const pick = new IntersectionObserver((entries) => {
    if (narrow.matches) return;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      active = +e.target.dataset.fc;
      layers.forEach((l, i) => l.classList.toggle('is-on', i === active));
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  blocks.forEach((b) => pick.observe(b));
  // animate only what is on screen
  const live = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const targets = e.target === stage ? layers.filter((l) => l.parentElement === stage) : [e.target];
      targets.forEach((l) => l.classList.toggle('is-live', e.isIntersecting));
    }
  });
  live.observe(stage); layers.forEach((l) => live.observe(l));
  narrow.addEventListener('change', place);
  let raf;
  addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); }, { passive: true });
  place();
}
bootExpertise();
