// One project in detail, in a <dialog> that slides up as a sheet. It has its own address
// (#project/<id>), so the back button closes it and a link can point straight to a project.
import { PROJECTS, KINDS } from './projects.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ARROW = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 11 11 3M5 3h6v6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>';

function scene(p, i, { phone = false, lazy = true } = {}) {
  const [src] = p.shots[i];
  const plate = (p.plate || []).includes(i);
  const withPhone = phone && p.phone;
  const load = lazy ? ' loading="lazy"' : '';
  return `<span class="pj-scene${withPhone ? ' has-phone' : ''}" style="--panel:${p.panel}">`
    + `<span class="pj-win${plate ? ' is-plate' : ''}">${plate ? '' : '<span class="pj-bar"><i></i><i></i><i></i></span>'}<img src="${src}" alt=""${load} decoding="async"></span>`
    + `${withPhone ? `<span class="pj-phone"><img src="${p.phone}" alt=""${load} decoding="async"></span>` : ''}</span>`;
}

export function createDetail(dialog, { reducedMotion = false } = {}) {
  if (!dialog) return null;
  const list = PROJECTS;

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
    if (pushed) { pushed = false; history.back(); } else { const id = fromHash(); hide(); location.replace(`#at-${id}`); } // opened from a link: land on its row
  }
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-close]')) leave();
    const n = e.target.closest('[data-next]'); if (n) go(n.dataset.next);
  });
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
  addEventListener('popstate', sync);

  if (fromHash()) sync();
  return { open: go };
}
