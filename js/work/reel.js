// The projects on the Work page. The stage is pinned with CSS while page scroll turns the pages: each
// project wipes up over the one before it, its screens staying put, and rests there a moment. This
// script only reads the scroll position. With reduced motion, or on very short screens, the projects
// simply stack. Opening one shows it in detail in a <dialog> with its own address (#project/<id>).
import { PROJECTS, KINDS } from './projects.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ARROW = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 11 11 3M5 3h6v6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function scene(p, i, { phone = false, lazy = true } = {}) {
  const [src] = p.shots[i];
  const plate = (p.plate || []).includes(i);
  const withPhone = phone && p.phone;
  const load = lazy ? ' loading="lazy"' : '';
  return `<span class="pj-scene${withPhone ? ' has-phone' : ''}" style="--panel:${p.panel}">`
    + `<span class="pj-win${plate ? ' is-plate' : ''}">${plate ? '' : '<span class="pj-bar"><i></i><i></i><i></i></span>'}<img src="${src}" alt=""${load} decoding="async"></span>`
    + `${withPhone ? `<span class="pj-phone"><img src="${p.phone}" alt=""${load} decoding="async"></span>` : ''}</span>`;
}

export function createReel(root, dialog, { reducedMotion = false } = {}) {
  if (!root || !dialog) return null;
  const $ = (n) => root.querySelector(`[data-${n}]`);
  const track = $('track'), listEl = $('list'), ticks = $('ticks');
  const short = matchMedia('(max-height: 459px)');
  const list = PROJECTS, last = list.length - 1;
  let pinned = false, active = -1, shown = 0, step = 1, raf = 0, prev = 0, onScreen = false;

  root.style.setProperty('--n', list.length);
  listEl.innerHTML = list.map((p, i) => `<li class="rl" style="--panel:${p.panel};--on:${p.on}">`
    + `<button type="button" class="rl-open" data-id="${p.id}" aria-haspopup="dialog" aria-label="Open ${esc(p.title)}"><span class="rl-mark" aria-hidden="true">${esc(p.title)}</span>${scene(p, 0, { phone: true, lazy: i > 1 })}<span class="rl-go" aria-hidden="true">Open</span></button>`
    + `<p class="rl-cap"><span class="rl-n">${String(i + 1).padStart(2, '0')}</span><span class="rl-name">${esc(p.title)}</span><span class="rl-role">${esc(p.role)}</span></p></li>`).join('');
  ticks.innerHTML = list.map((p) => `<a href="#at-${p.id}" aria-label="${esc(p.title)}"></a>`).join('');
  $('anchors').innerHTML = list.map((p, i) => `<i class="reel-at" id="at-${p.id}" style="top:calc(${i} * var(--step))"></i>`).join('');
  const cards = [...listEl.children], opens = cards.map((c) => c.firstElementChild), links = [...ticks.children];

  function measure() {
    pinned = !reducedMotion && !short.matches;
    root.classList.toggle('is-pinned', pinned);
    step = pinned ? Math.max(1, (track.offsetHeight - root.querySelector('.reel-stage').offsetHeight) / last) : 1;
    active = -1; shown = pinned ? target() : 0;
    if (!pinned) { cards.forEach((c) => c.removeAttribute('style')); cards.forEach((c, i) => { c.style.cssText = `--panel:${list[i].panel};--on:${list[i].on}`; }); opens.forEach((o) => { o.tabIndex = 0; o.style.clipPath = ''; }); }
    kick();
  }
  // it rests on each project, then wipes to the next
  function target() {
    const raw = clamp(-track.getBoundingClientRect().top / step, 0, last);
    const i = Math.floor(raw), f = clamp((raw - i - 0.3) / 0.62, 0, 1);
    return i + f * f * (3 - 2 * f);
  }
  function frame(now) {
    raf = 0;
    if (!pinned) return;
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now;
    const to = target();
    shown += (to - shown) * (1 - Math.exp(-dt * 13));
    if (Math.abs(to - shown) < 0.0005) shown = to;
    const at = Math.floor(shown), f = shown - at, on = Math.round(shown);
    cards.forEach((c, i) => {
      const vis = i === at || (i === at + 1 && f > 0);
      c.classList.toggle('is-shown', vis);
      if (vis) opens[i].style.clipPath = i === at ? 'none' : `inset(${((1 - f) * 100).toFixed(2)}% 0 0 0)`;
    });
    if (on !== active) {
      active = on;
      cards.forEach((c, i) => { c.classList.toggle('is-on', i === on); opens[i].tabIndex = i === on ? 0 : -1; });
      links.forEach((a, i) => (i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    }
    if (shown !== to && !document.hidden) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame((t) => { if (t - prev > 200) prev = t - 16; frame(t); }); }

  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) kick(); }, { rootMargin: '100px' }).observe(root);
  addEventListener('scroll', () => { if (onScreen) kick(); }, { passive: true });
  // covers load before the section arrives, so a jump along the row never shows an empty frame
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { listEl.querySelectorAll('img[loading]').forEach((im) => { im.loading = 'eager'; }); io.disconnect(); } }, { rootMargin: '600px' }).observe(root);
  new ResizeObserver(measure).observe(root.querySelector('.reel-stage'));
  short.addEventListener('change', measure);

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

  let closing = 0;
  function show(id) {
    const p = PROJECTS.find((q) => q.id === id);
    if (!p) return;
    clearTimeout(closing); dialog.classList.remove('is-closing');
    fill(p);
    if (dialog.open) { dialog.querySelector('[data-close]').focus({ preventScroll: true }); return; }
    document.documentElement.style.paddingRight = `${innerWidth - document.documentElement.clientWidth}px`;
    document.documentElement.classList.add('pj-lock');
    dialog.showModal();
  }
  function hide() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');                 // the sheet drops back down, then closes
    closing = setTimeout(() => {
      dialog.classList.remove('is-closing'); dialog.close();
      document.documentElement.classList.remove('pj-lock');
      document.documentElement.style.paddingRight = '';
      kick();
    }, reducedMotion ? 0 : 300);
  }

  // the address follows the open project, so the back button closes it and a link can point to it
  const fromHash = () => (location.hash.startsWith('#project/') ? decodeURIComponent(location.hash.slice(9)) : null);
  const sync = () => { const id = fromHash(); if (id) show(id); else hide(); };
  let pushed = false;
  function go(id) {
    if (dialog.open) history.replaceState(history.state, '', `#project/${id}`);
    else { history.pushState(null, '', `#project/${id}`); pushed = true; }
    show(id);
  }
  function leave() {
    if (pushed) { pushed = false; history.back(); } else { const id = fromHash(); hide(); location.replace(`#at-${id}`); } // opened from a link: land on its post in the row
  }
  listEl.addEventListener('click', (e) => { const b = e.target.closest('.rl-open'); if (b) go(b.dataset.id); });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-close]')) leave();
    const n = e.target.closest('[data-next]'); if (n) go(n.dataset.next);
  });
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
  addEventListener('popstate', sync);

  measure();
  if (fromHash()) sync();
  return { open: go };
}
