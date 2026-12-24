// Boots the two 3D pieces. Everything on the page reads fine without this script.
import { createStreet } from './street.js';
import { createWalker } from './walker.js';
import { createBoard } from './board.js';
import { createReel } from './work/reel.js';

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

/* ------------------------------------------------ work: every project, sliding past as she walks */
createReel(document.querySelector('[data-reel]'), document.querySelector('[data-pj]'), { reducedMotion });

/* ------------------------------------------------ work: her desk and the work book, loaded as you approach */
function bootDesk() {
  const root = document.querySelector('[data-desk]');
  if (!root) return;
  const listBtn = root.querySelector('[data-list]');
  listBtn.addEventListener('click', () => {
    const on = root.classList.toggle('show-list');
    listBtn.setAttribute('aria-expanded', String(on));
    listBtn.textContent = on ? 'Hide the list' : 'Read as a list';
    if (on) root.querySelector('#book-list').focus();
  });
  // on phones the open book's pages are small: the bar offers the same pages as a plain list
  root.querySelector('[data-list-bar]').addEventListener('click', () => {
    root.querySelector('[data-close]').click();
    if (!root.classList.contains('show-list')) listBtn.click(); else root.querySelector('#book-list').focus();
  });
  if (!webgl) { root.classList.add('no-gl'); root.classList.remove('is-on'); return; }
  const go = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    go.disconnect();
    try {
      const { createDesk } = await import('./work/desk.js');
      const desk = await createDesk(root, { reducedMotion, lowPower });
      if (location.search.includes('debug')) window.__desk = desk; // test hook only
    } catch (err) {
      console.warn('desk', err);
      root.classList.add('no-gl');
    }
  }, { rootMargin: '1600px 0px' });
  go.observe(root);
}
bootDesk();
