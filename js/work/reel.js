// The Work section: every project slides past from right to left while Tamanna's mascot walks the
// pavement underneath. On wide screens page scroll drives it (the stage is pinned with CSS and this
// script only reads the scroll position); on phones and with reduced motion it is a native swipe row.
// Opening a project shows it in detail in a <dialog>, with its own address (#work/<id>).
import { createWalker } from '../walker.js';
import { PROJECTS, KINDS } from './projects.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ARROW = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 11 11 3M5 3h6v6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function scene(p, i, { phone = false, lazy = true } = {}) {
  const [src] = p.shots[i];
  const plate = (p.plate || []).includes(i);
  const withPhone = phone && p.phone;
  const load = lazy ? ' loading="lazy"' : '';
  return `<span class="pj-scene t-${p.tint}${withPhone ? ' has-phone' : ''}">`
    + `<span class="pj-win${plate ? ' is-plate' : ''}">${plate ? '' : '<span class="pj-bar"><i></i><i></i><i></i></span>'}<img src="${src}" alt=""${load} decoding="async"></span>`
    + `${withPhone ? `<span class="pj-phone"><img src="${p.phone}" alt=""${load} decoding="async"></span>` : ''}</span>`;
}

export function createReel(root, dialog, { reducedMotion = false } = {}) {
  if (!root || !dialog) return;
  const $ = (n) => root.querySelector(`[data-${n}]`);
  const track = $('track'), view = $('view'), rail = $('rail'), ticks = $('ticks');
  const girlEl = $('girl'), filter = $('filter'), anchors = $('anchors'), walk = $('walk');
  const wide = matchMedia('(min-width: 901px) and (min-height: 560px)');

  let kind = 'all', list = PROJECTS, cards = [], links = [];
  let pinned = false, active = -1;
  let shown = 0;                 // eased reel position, in projects
  let step = 1, cardW = 1, viewW = 1, walkW = 1, girlScale = 1;
  let girlX = null, face = 1, phase = 0, still = 0;
  let raf = 0, last = 0, onScreen = false;

  const girl = createWalker(girlEl);

  /* ---------------- building the row */
  filter.innerHTML = Object.entries(KINDS).map(([k, name]) => {
    const n = k === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.kind === k).length;
    return `<a href="#work" data-kind="${k}">${esc(name)} ${n}</a>`;
  }).join('');

  function build() {
    list = kind === 'all' ? PROJECTS : PROJECTS.filter((p) => p.kind === kind);
    root.style.setProperty('--n', list.length);
    rail.innerHTML = list.map((p, i) => `<li class="reel-card"><button type="button" class="pj-open" data-id="${p.id}" aria-haspopup="dialog">`
      + scene(p, 0, { phone: true, lazy: i > 2 })
      + `<span class="pj-cap"><span class="pj-text"><span class="pj-name">${esc(p.title)}</span><br><span class="pj-role">${esc(p.role)}</span></span><span class="pj-go" aria-hidden="true">Open</span></span></button></li>`).join('');
    ticks.innerHTML = list.map((p) => `<a href="#at-${p.id}" aria-label="${esc(p.title)}"><span aria-hidden="true">${esc(p.title)}</span></a>`).join('');
    anchors.innerHTML = list.map((p, i) => `<i class="reel-at" id="at-${p.id}" style="top:calc(${i} * var(--step))"></i>`).join('');
    cards = [...rail.children]; links = [...ticks.children];
    filter.querySelectorAll('a').forEach((a) => (a.dataset.kind === kind ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    active = -1; shown = 0; view.scrollLeft = 0;
    measure();
  }

  function measure() {
    pinned = wide.matches && !reducedMotion;
    root.classList.toggle('is-pinned', pinned);
    if (!pinned) rail.style.transform = '';
    viewW = view.clientWidth; walkW = walk.clientWidth;
    cardW = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : viewW;
    step = pinned ? Math.max(1, (track.offsetHeight - innerHeight) / Math.max(1, list.length - 1)) : 1;
    girlScale = girlEl.offsetHeight / 122;
    girlX = null;
    if (!pinned) cards.forEach((c) => { c.inert = false; c.style.removeProperty('--shift'); });
    active = -1;
    kick();
  }

  /* ---------------- where the reel should be: it rests on each project, then slides to the next */
  function target() {
    if (!pinned) return clamp(view.scrollLeft / cardW, 0, list.length - 1);
    const raw = clamp(-track.getBoundingClientRect().top / step, 0, list.length - 1);
    const i = Math.floor(raw), f = clamp((raw - i - 0.2) / 0.6, 0, 1);
    return i + f * f * (3 - 2 * f);
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    // in the pinned reel only the project in the middle takes focus; the posts below reach the others
    if (pinned) cards.forEach((c, k) => { c.inert = Math.abs(k - i) > 1; c.firstElementChild.tabIndex = k === i ? 0 : -1; });
    else cards.forEach((c) => { c.firstElementChild.tabIndex = 0; });
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    const to = target();
    shown = pinned ? shown + (to - shown) * (1 - Math.exp(-dt * 9)) : to;
    if (Math.abs(to - shown) < 0.0004) shown = to;

    if (pinned) {
      const x = (viewW - cards[0].offsetWidth) / 2 - shown * cardW;
      rail.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      // the windows drift a little behind their cards
      cards.forEach((c, i) => { const d = i - shown; if (Math.abs(d) < 1.6) c.style.setProperty('--shift', (d * 46).toFixed(1)); });
    }
    setActive(Math.round(shown));

    // she keeps step with the ground she covers, so her feet never slide
    const gx = ((shown + 0.5) / list.length) * walkW;
    const dx = girlX == null ? 0 : gx - girlX;
    girlX = gx;
    const moving = Math.abs(dx) > 0.12;
    if (moving) { face = dx > 0 ? 1 : -1; phase += Math.abs(dx) / (68 * girlScale); still = 0; } else still += dt;
    girlEl.style.transform = `translate3d(${(gx - girlEl.offsetWidth * (34 / 76)).toFixed(1)}px,0,0) scaleX(${face})`;
    if (reducedMotion) girl.draw(0, 'idle'); else girl.draw(phase, moving || still < 0.09 ? 'walk' : 'idle', { dt });

    if (onScreen && !document.hidden && !dialog.open && (shown !== to || still < 0.6)) kick();
  }
  function kick() { if (!raf) { raf = requestAnimationFrame((t) => { if (t - last > 200) last = t - 16; frame(t); }); } }

  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) kick(); }, { rootMargin: '100px' }).observe(root);
  // covers load a screen or two before the section arrives, so a jump along the row never shows blanks
  let near = false;
  const wake = () => { if (near) rail.querySelectorAll('img[loading]').forEach((im) => { im.loading = 'eager'; }); };
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { near = true; wake(); io.disconnect(); } }, { rootMargin: '1200px' }).observe(root);
  const onMove = () => { if (onScreen) { still = 0; kick(); } };
  addEventListener('scroll', onMove, { passive: true });
  view.addEventListener('scroll', onMove, { passive: true });
  new ResizeObserver(measure).observe(root.querySelector('.reel-stage'));
  wide.addEventListener('change', measure);

  /* The filter links point at the start of this section, so the browser itself brings you back to
     the first project after the row changes length. */
  filter.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-kind]');
    if (!a) return;
    kind = a.dataset.kind; build(); wake();
    if (!pinned) e.preventDefault();
  });
  ticks.addEventListener('click', (e) => {
    const i = links.indexOf(e.target.closest('a'));
    if (pinned || i < 0) return;
    e.preventDefault();
    view.scrollTo({ left: i * cardW, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  /* ---------------- one project, opened */
  function fill(p) {
    const i = list.indexOf(p), next = list[(i + 1) % list.length];
    const ext = (href, text, cls) => `<a class="btn ${cls}" href="${href}" target="_blank" rel="noopener">${text} ${ARROW}</a>`;
    dialog.innerHTML = `<div class="pj-top"><span class="pj-count">Project ${i + 1} of ${list.length}</span>`
      + `<span class="pj-links" style="display:flex;gap:8px">${p.live ? ext(p.live, 'Visit', 'btn--amber') : ''}${p.code ? ext(p.code, 'Code', 'btn--ghost') : ''}</span>`
      + '<button type="button" class="btn btn--ghost pj-ic" data-close aria-label="Close" autofocus><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 2.5l9 9M11.5 2.5l-9 9" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></div>'
      + `<div class="pj-hero">${scene(p, 0, { phone: true, lazy: false })}</div>`
      + `<div class="pj-body"><div><h2 class="pj-h" id="pj-title">${esc(p.title)}</h2><p class="pj-sub">${esc(p.role)}</p><p class="pj-lede">${esc(p.lede)}</p>`
      + `<ul class="pj-points">${p.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`
      + `<div class="pj-side">${p.numbers ? `<ul class="pj-nums">${p.numbers.map(([v, l]) => `<li><b>${esc(v)}</b><span>${esc(l)}</span></li>`).join('')}</ul>` : ''}`
      + `<dl>${p.when === 'Project' ? '' : `<dt>When</dt><dd>${esc(p.when)}</dd>`}<dt>Kind</dt><dd>${esc(KINDS[p.kind])}</dd>`
      + `${p.stack.length ? `<dt>Built with</dt><dd class="pj-stack">${p.stack.map((s) => `<span>${esc(s)}</span>`).join('')}</dd>` : ''}</dl>`
      + `${p.note ? `<p class="pj-note">${esc(p.note)}</p>` : ''}</div></div>`
      + `${p.shots.length > 1 ? `<div class="pj-more">${p.shots.slice(1).map(([, cap], k) => `<figure>${scene(p, k + 1)}<figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>` : ''}`
      + `<button type="button" class="pj-next" data-next="${next.id}"><span><small>Next project</small>${esc(next.title)}</span><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 7h12M8.5 2.5 13 7l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.1"/></svg></button>`;
    // describe the cover for screen readers; the frames around it are decoration
    dialog.querySelector('.pj-hero img').alt = `${p.title}: ${p.shots[0][1]}`;
    dialog.scrollTop = 0;
  }

  const cardScene = (id) => rail.querySelector(`[data-id="${id}"] .pj-scene`);
  // run a change as a view transition where the browser has them: the card's picture grows into the page
  function morph(from, change, to) {
    if (reducedMotion || !document.startViewTransition || document.hidden) { change(); return; }
    if (from) from.style.viewTransitionName = 'pj-scene';
    const vt = document.startViewTransition(() => {
      if (from) from.style.viewTransitionName = '';
      change();
      const el = to(); if (el) el.style.viewTransitionName = 'pj-scene';
    });
    vt.finished.finally(() => { const el = to(); if (el) el.style.viewTransitionName = ''; });
  }
  const heroScene = () => dialog.querySelector('.pj-hero .pj-scene');

  function show(id) {
    const p = PROJECTS.find((q) => q.id === id);
    if (!p) return;
    if (!list.includes(p)) { kind = 'all'; build(); }
    if (dialog.open) { fill(p); dialog.querySelector('[data-close]').focus({ preventScroll: true }); return; }
    morph(cardScene(id), () => {
      fill(p);
      document.documentElement.style.paddingRight = `${innerWidth - document.documentElement.clientWidth}px`;
      document.documentElement.classList.add('pj-lock');
      dialog.showModal();
    }, heroScene);
  }
  function hide() {
    if (!dialog.open) return;
    const near = cards[active] && cards[active].querySelector('.pj-scene');
    morph(heroScene(), () => {
      dialog.close();
      document.documentElement.classList.remove('pj-lock');
      document.documentElement.style.paddingRight = '';
    }, () => near);
    kick();
  }

  // the address follows the open project, so the back button closes it and a link can point to it
  const fromHash = () => (location.hash.startsWith('#work/') ? decodeURIComponent(location.hash.slice(6)) : null);
  const sync = () => { const id = fromHash(); if (id) show(id); else hide(); };
  let pushed = false;
  function go(id) {
    if (dialog.open) history.replaceState(history.state, '', `#work/${id}`);
    else { history.pushState(null, '', `#work/${id}`); pushed = true; }
    show(id);
  }
  function leave() {
    if (pushed) { pushed = false; history.back(); } else { const id = fromHash(); hide(); location.replace(`#at-${id}`); } // opened from a link: land on its post in the row
  }
  rail.addEventListener('click', (e) => { const b = e.target.closest('.pj-open'); if (b) go(b.dataset.id); });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-close]')) leave();
    const n = e.target.closest('[data-next]'); if (n) go(n.dataset.next);
  });
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
  addEventListener('popstate', sync);

  build();
  if (fromHash()) sync();
}
