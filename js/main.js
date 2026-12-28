// Boots both pages (index.html, work.html): each part starts only if its markup is there.
import { createStreet } from './street.js';
import { createWalker } from './walker.js';
import { createStamps } from './stamps.js';
import { bootStickers } from './stickers.js';
import { bootHello } from './hello.js';
import { createBoard } from './board.js';
import { createShelf } from './work/shelf.js';
import { createDetail } from './work/detail.js';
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
  let first = true, street = null, stamps = null, waveUntil = 0, stayUntil = 0;
  const stampHost = document.querySelector('[data-stamps]');
  if (stampHost) stamps = createStamps(stampHost, { onPick(i) { waveUntil = 0; stayUntil = 0; hush(); street && street.goTo(i); if (street) stayUntil = performance.now() + 4200; } });

  // click her and she stops, waves and says something
  const box = view.parentElement;
  const hit = document.createElement('button');
  hit.type = 'button'; hit.className = 'walker-hit'; hit.setAttribute('aria-label', 'Say hi to Tamanna');
  const bubble = document.createElement('p');
  bubble.className = 'bubble walker-say'; bubble.setAttribute('role', 'status');
  box.append(hit, bubble);
  const LINES = ['Hi, I’m Tamanna!', 'This street is my story so far.', 'Chai first, then code.'];
  let line = 0, hushT = 0;
  function hush() { clearTimeout(hushT); bubble.classList.remove('is-on'); }
  function greet() {
    bubble.textContent = LINES[line++ % LINES.length];
    bubble.classList.remove('is-on'); void bubble.offsetWidth; bubble.classList.add('is-on');
    clearTimeout(hushT); hushT = setTimeout(hush, 2600);
    if (reducedMotion) return;
    waveUntil = performance.now() + 1700; stayUntil = waveUntil + 700;
    if (street.canRun()) return;
    let last = performance.now(); // the street is a still picture here, but she can still wave
    requestAnimationFrame(function f(now) {
      walker.draw(0, now < waveUntil ? 'wave' : 'idle', { dt: Math.min(0.05, Math.max(0, now - last) / 1000) }); last = now;
      if (now < stayUntil) requestAnimationFrame(f);
    });
  }

  street = await createStreet(canvas, {
    reducedMotion, lowPower,
    onStop(stop, i) {
      if (stamps) stamps.mark(i);
      if (first) { first = false; return; } // the page already shows the first stop
      nameEl.textContent = stop.name; roleEl.textContent = stop.role;
      say.classList.remove('is-new'); void say.offsetWidth; say.classList.add('is-new');
    },
    onFreeze() { walker.draw(0, 'idle'); },
    onFrame(dt, pace) {
      const now = performance.now();
      street && street.hold(now < stayUntil);
      phase += dt * strideRate * Math.min(pace, 2.4);
      walker.draw(phase, now < waveUntil ? 'wave' : pace > 0.12 ? 'walk' : 'idle', { dt });
    },
  });
  hit.addEventListener('click', greet);
  if (stamps && !reducedMotion) setTimeout(() => { if (scrollY < 200 && !document.hidden && !line) greet(); }, 1800);
  street.setOnLayout(({ walkerLeft, groundY, pxPerUnit }) => {
    const bodyUnits = 64;                         // she stands about 64 street units tall, like a two-storey door
    const hPx = (bodyUnits / 104) * 122 * pxPerUnit;
    const wPx = hPx * (76 / 122);
    host.style.width = `${wPx.toFixed(1)}px`; host.style.height = `${hPx.toFixed(1)}px`;
    const x = walkerLeft - wPx * (34 / 76), y = groundY - hPx * (116 / 122);
    host.style.setProperty('--wx', `${x.toFixed(1)}px`);
    host.style.setProperty('--wy', `${y.toFixed(1)}px`);
    hit.style.cssText = `left:${x.toFixed(1)}px;top:${(view.offsetTop + y).toFixed(1)}px;width:${wPx.toFixed(1)}px;height:${hPx.toFixed(1)}px`;
    bubble.style.cssText = `left:${(walkerLeft + wPx * 0.3).toFixed(1)}px;top:${(view.offsetTop + y - 14).toFixed(1)}px`;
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
bootStickers(document.querySelector('[data-lid]'));
bootHello(document.querySelector('[data-hello]'), { reducedMotion });

/* ------------------------------------------------ the Work page: a curved shelf of projects, and the scrapbook beside it */
const detail = createDetail(document.querySelector('[data-pj]'), { reducedMotion });
const shelfEl = document.querySelector('[data-shelf]');
if (shelfEl) {
  const shelf = createShelf(shelfEl, { reducedMotion, lowPower, onOpen: (id) => detail.open(id) });
  const host = shelfEl.querySelector('[data-scrap]');
  if (webgl && host) {
    import('./work/scrapbook.js')
      .then(({ createScrapbook }) => createScrapbook(host, { reducedMotion, lowPower, shelf, onOpen: (id) => detail.open(id) }))
      .catch((e) => console.warn('scrapbook', e));
  }
}

bootTransition({ reducedMotion });
