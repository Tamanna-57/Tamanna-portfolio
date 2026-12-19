// Tamanna Arora portfolio: small, dependency-free behaviour. Content works without it.
(() => {
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Copy email: only offered where the Clipboard API exists; never claims success before it happens */
  const copy = $('[data-copy]');
  const status = $('[data-copy-status]');
  if (copy && navigator.clipboard && window.isSecureContext) {
    copy.hidden = false;
    let timer;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copy.dataset.copy);
        copy.setAttribute('data-done', '');
        status.textContent = 'Email copied to the clipboard.';
        clearTimeout(timer);
        timer = setTimeout(() => { copy.removeAttribute('data-done'); status.textContent = ''; }, 2000);
      } catch {
        status.textContent = `Could not copy. The address is ${copy.dataset.copy}.`;
      }
    });
  }

  /* Toggletips on real figures: Escape hides; tap toggles on touch; the next hover after one opens is instant */
  document.body.classList.add('fig-zone');
  let instantTimer;
  $$('.fig').forEach((fig) => {
    const btn = $('.fig__btn', fig);
    btn.addEventListener('click', () => fig.toggleAttribute('data-open'));
    btn.addEventListener('blur', () => fig.removeAttribute('data-open'));
    fig.addEventListener('mouseenter', () => { clearTimeout(instantTimer); setTimeout(() => { if (fig.matches(':hover')) document.body.setAttribute('data-instant', ''); }, 820); });
    fig.addEventListener('mouseleave', () => { fig.removeAttribute('data-open'); instantTimer = setTimeout(() => document.body.removeAttribute('data-instant'), 400); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    $$('.fig[data-open]').forEach((f) => f.removeAttribute('data-open'));
    const active = document.activeElement;
    if (active && active.classList.contains('fig__btn')) { active.nextElementSibling.style.opacity = '0'; active.addEventListener('blur', () => active.nextElementSibling.style.removeProperty('opacity'), { once: true }); }
  });

  /* Scroll position: which stop are we at? Drives nav A's marker and nav B's label */
  const sections = ['work', 'experience', 'skills', 'recognition', 'contact'].map((id) => document.getElementById(id)).filter(Boolean);
  const route = $('.route');
  const marker = $('.route__marker');
  const current = $('[data-current]');
  const names = { work: 'Work', experience: 'Experience', skills: 'Skills', recognition: 'Recognition', contact: 'Contact' };
  let activeId = null;
  function setActive(id) {
    if (id === activeId) return;
    activeId = id;
    $$('[data-stop]').forEach((a) => (a.dataset.stop === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    if (current) current.textContent = id ? names[id] : 'Start';
    if (!route || !marker) return;
    const link = id && $(`.route [data-stop="${id}"]`);
    if (!link) { route.removeAttribute('data-active'); return; }
    const x = link.offsetLeft + link.offsetWidth / 2 - marker.offsetWidth / 2;
    marker.style.setProperty('--marker-x', `${x}px`);
    route.setAttribute('data-active', '');
    if (route.scrollWidth > route.clientWidth) link.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  function pick() {
    const line = window.innerHeight * 0.35;
    let id = null;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
    setActive(id);
  }
  let ticking = false;
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { pick(); ticking = false; }); } }, { passive: true });
  window.addEventListener('resize', () => { const id = activeId; activeId = null; setActive(id); }, { passive: true });
  pick();

  /* Nav B: the contents pill (disclosure). Escape and outside click close it and return focus */
  const toggle = $('.contents__toggle');
  const panel = $('#contents-panel');
  if (toggle && panel) {
    const close = (focus) => { panel.hidden = true; toggle.setAttribute('aria-expanded', 'false'); if (focus) toggle.focus(); };
    toggle.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) $('a', panel).focus();
    });
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) close(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(true); });
    document.addEventListener('pointerdown', (e) => { if (!panel.hidden && !e.target.closest('.contents')) close(false); });
  }
})();
