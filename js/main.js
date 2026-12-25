// Boots both pages (index.html, work.html): each part starts only if its markup is there.
import { createStreet } from './street.js';
import { createWalker } from './walker.js';
import { createBoard } from './board.js';
import { createReel } from './work/reel.js';
import { PROJECTS } from './work/projects.js';
import { bootTransition } from './transition.js';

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

/* ------------------------------------------------ expertise: the words stay put and change with the card you are on */
function bootExpertise() {
  const sec = document.getElementById('expertise');
  if (!sec) return;
  const reads = [...sec.querySelectorAll('.fc-read')];
  const pics = [...sec.querySelectorAll('.fc-pic')];
  const wide = matchMedia('(min-width: 961px)');
  const live = new Set();
  let active = -1;

  // a card plays only while it is on screen and, on wide screens, the one the words describe
  function run() {
    pics.forEach((p, i) => p.classList.toggle('is-run', live.has(p) && (i === active || !wide.matches)));
  }
  function setActive(i) {
    if (i === active) return;
    active = i;
    reads.forEach((r, k) => r.classList.toggle('is-on', k === i));
    pics.forEach((p, k) => p.classList.toggle('is-on', k === i));
    run();
  }

  // the card crossing the middle of the screen is the one you are reading about
  const pick = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) setActive(+e.target.dataset.i);
  }, { rootMargin: '-45% 0px -45% 0px' });
  // each card lifts in once, the first time it shows
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-seen'); seen.unobserve(e.target); }
  }, { threshold: 0.15 });
  const vis = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? live.add(e.target) : live.delete(e.target);
    run();
  });
  pics.forEach((p) => { pick.observe(p); seen.observe(p); vis.observe(p); });
  wide.addEventListener('change', run);
  sec.classList.add('rv-ready');
  setActive(0);

  // the model card steps through its three models while it plays
  const ai = sec.querySelector('.fc-s-ai');
  const aiPic = ai && ai.closest('.fc-pic');
  if (ai && !reducedMotion) {
    setInterval(() => {
      if (document.hidden || !aiPic.classList.contains('is-run')) return;
      ai.dataset.t = String((+ai.dataset.t + 1) % 3);
    }, 2600);
  }
}
bootExpertise();

/* ------------------------------------------------ reveals: a heading's words come into focus, tiles rise in left to right */
function bootReveal() {
  const els = [...document.querySelectorAll('[data-rv]')];
  if (reducedMotion || !('IntersectionObserver' in window)) return;
  els.forEach((el) => el.classList.add('rv-wait'));
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.remove('rv-wait');
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, { threshold: 0.25, rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
}
bootReveal();

/* ------------------------------------------------ the Work page: the ring of screens, then every project */
const projects = createReel(document.querySelector('[data-reel]'), document.querySelector('[data-pj]'), { reducedMotion });

async function bootRing() {
  const host = document.querySelector('[data-ring]');
  if (!host || !webgl) return;
  const { createRing } = await import('./work/ring.js');
  // real screens only (no drawn diagrams), ordered so neighbours differ in colour
  const list = ['metal-coatings', 'bakes-by-mom', 'zoomeet', 'traffic-violation-ai', 'softmatch', 'prakriva', 'khandelwal-busar-group', 'refboard', 'kbi-wires', 'neuvia', 'vectorshift', 'smriti', 'terravit', 'citymonitor', 'khandelwal-busar-industries', 'velcoris']
    .map((id) => PROJECTS.find((p) => p.id === id));
  if (await createRing(host, list, { reducedMotion, lowPower, onPick: (id) => projects.open(id) })) host.classList.add('is-on');
}
bootRing().catch((e) => console.warn('ring', e));

bootTransition({ reducedMotion });
