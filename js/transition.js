// Moving between pages: eight cream steps fall from the left, the next page's name shows in the
// middle, and the steps climb back out on the page you asked for. The far side of it (html.pt-in)
// is set by the small inline script at the top of each page, and is pure CSS from there.
export function bootTransition({ reducedMotion }) {
  const el = document.querySelector('.pt');
  if (!el) return;
  const root = document.documentElement;
  if (root.classList.contains('pt-in')) setTimeout(() => root.classList.remove('pt-in'), 1500);
  addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('pt-in', 'pt-out'); });
  if (reducedMotion) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-to]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    e.preventDefault();
    if (root.classList.contains('pt-out')) return;
    el.querySelector('b').textContent = a.dataset.to;
    try { sessionStorage.setItem('pt', a.dataset.to); } catch { /* the page still changes, without the second half */ }
    root.classList.remove('pt-in'); root.classList.add('pt-out');
    setTimeout(() => { location.href = a.href; }, 960);
  });
}
