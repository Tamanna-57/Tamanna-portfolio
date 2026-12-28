// "Say hello": she waits by the postbox with her chai. She waves when you come near the buttons,
// and a letter drops into the box when you write to her or copy her address.
import { createWalker } from './walker.js';

export function bootHello(sec, { reducedMotion } = {}) {
  if (!sec) return;
  const walker = createWalker(sec.querySelector('[data-hello-girl]'));
  const bubble = sec.querySelector('[data-hello-say]');
  const letter = sec.querySelector('[data-letter]');
  const copy = sec.querySelector('[data-copy]');
  const rest = bubble.textContent;
  let waveUntil = 0, last = 0, raf = 0, sayT = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    walker.draw(0, now < waveUntil ? 'wave' : 'idle', { dt });
    raf = requestAnimationFrame(frame);
  }
  const wave = (ms = 1700) => { if (performance.now() > waveUntil) waveUntil = performance.now() + ms; };
  function say(text) {
    clearTimeout(sayT); bubble.textContent = text;
    bubble.classList.remove('is-new'); void bubble.offsetWidth; bubble.classList.add('is-new');
    sayT = setTimeout(() => { bubble.textContent = rest; }, 4200);
  }
  function post() {
    letter.classList.remove('is-posted'); void letter.getBoundingClientRect(); letter.classList.add('is-posted');
    wave(2400);
  }

  let greeted = false;
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf); raf = 0;
    if (!e.isIntersecting || reducedMotion) return;
    last = performance.now(); raf = requestAnimationFrame(frame);
    if (!greeted) { greeted = true; setTimeout(wave, 900); }
  }, { threshold: 0.35 }).observe(sec.querySelector('.hello-scene'));

  sec.querySelectorAll('.hello-cta .btn').forEach((b) => b.addEventListener('pointerenter', () => wave()));
  sec.querySelectorAll('a[href^="mailto:"]').forEach((a) => a.addEventListener('click', () => { post(); say('Posted. Talk soon!'); }));
  copy.addEventListener('click', async () => {
    const mail = copy.dataset.copy;
    try { await navigator.clipboard.writeText(mail); post(); say('Copied. Talk soon!'); }
    catch { say(mail); }
  });
}
