// The Work wall: two rows of three cards for every project, on one long wall that you scroll past.
// The wall is flat in the middle of the window. Low in the window it bends towards you, so the cards
// there spread apart and lean out; as they rise they close up and lie flat, then sink back into the
// dark. It is all worked out from where a card is in the window, so scrolling back plays it backwards.
// One WebGL canvas stays in the window and draws the cards; the page underneath has a plain, real
// button over each project. The page's own scroll position is never touched.
import { PROJECTS } from './projects.js';
import { cardsOf, paintCard, fontsReady, WIDE, SQ } from './cards.js';

const VERT = `#version 300 es
in vec2 a; out vec2 vUv;
uniform vec2 uView; uniform vec4 uBox; uniform float uBend;
void main() {
  vec2 p = uBox.xy + a * uBox.zw, eye = uView * vec2(0.5, 0.42);
  float low = max(0.0, p.y / uView.y - 0.56), high = clamp(0.34 - p.y / uView.y, 0.0, 0.8);
  float z = uBend * (0.5 * low * low - 0.13 * high);   // towards you below, away from you above
  float f = 1.0 / (1.0 - min(z, 0.45)), w = 1.0 / f;
  p = eye + (p - eye) * f;
  gl_Position = vec4((p.x / uView.x * 2.0 - 1.0) * w, (1.0 - p.y / uView.y * 2.0) * w, 0.0, w);
  vUv = a;
}`;
const FRAG = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform vec4 uBox; uniform float uLight, uIn, uRound;
void main() {
  vec2 h = uBox.zw * 0.5, q = abs(vUv * uBox.zw - h) - h + uRound;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRound, e = max(fwidth(d), 0.001);
  float alpha = clamp(0.5 - d / e, 0.0, 1.0) * uLight * uIn;
  o = vec4(texture(uTex, vUv).rgb * alpha, alpha);
}`;
const STEPS = 28;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function makeGL(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('wall', gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  const v = []; for (let i = 0; i <= STEPS; i++) v.push(0, i / STEPS, 1, i / STEPS);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const U = {}; for (const n of ['uView', 'uBox', 'uBend', 'uLight', 'uIn', 'uRound']) U[n] = gl.getUniformLocation(prog, n);
  return { gl, U, aniso: gl.getExtension('EXT_texture_filter_anisotropic') };
}

export function createWall(root, { reducedMotion = false, lowPower = false, onOpen } = {}) {
  const listEl = root.querySelector('[data-list]'), stage = root.querySelector('[data-stage]'), canvas = stage.querySelector('canvas');
  const pill = root.querySelector('[data-pill]'), nameEl = pill.querySelector('[data-now]'), menu = pill.querySelector('[data-menu]');
  const pick = pill.querySelector('[data-pick]'), openBtn = pill.querySelector('[data-open]'), tag = root.querySelector('[data-tag]');

  listEl.innerHTML = PROJECTS.map((p, i) => `<li class="wl" id="at-${p.id}"><button type="button" data-i="${i}" aria-label="${esc(p.title)}. ${esc(p.role)}. Open the project"></button></li>`).join('');
  menu.innerHTML = PROJECTS.map((p) => `<li><a href="#at-${p.id}"><i style="background:${p.panel}"></i>${esc(p.title)}</a></li>`).join('');
  const links = [...menu.querySelectorAll('a')];
  const items = PROJECTS.map((p, i) => ({ p, i, li: listEl.children[i], cards: cardsOf(p).map((c) => ({ c, tex: null, seen: 0 })), near: false, token: 0 }));

  const G = makeGL(canvas);
  root.classList.add(G ? 'is-gl' : 'is-flat');
  const ratio = () => Math.min(devicePixelRatio || 1, lowPower ? 1 : 2);
  let W = 0, vh = 0, dpr = 1, tall = 0, y = scrollY, raf = 0, prev = 0, active = -1, shown = true;

  /* ---------------- where every card lies when the wall is flat */
  function measure() {
    W = root.clientWidth; vh = stage.clientHeight || innerHeight; dpr = ratio();
    const phoneSize = W < 700, m = W * (phoneSize ? 0.045 : 0.034), gap = Math.max(6, W * (phoneSize ? 0.018 : 0.0095)), inner = W - 2 * m;
    let rows, h;
    if (phoneSize) {                                       // wide / two / two / wide
      const sq = (inner - gap) / 2, wide = inner / WIDE; h = 0; rows = [];
      [[0], [1, 2], [3, 4], [5]].forEach((r) => { const rh = r.length > 1 ? sq : wide; r.forEach((k, n) => { rows[k] = { x: m + n * (sq + gap), y: h, w: r.length > 1 ? sq : inner, h: rh, side: r.length > 1 ? n * 2 - 1 : 0 }; }); h += rh + gap; });
      h -= gap; tall = wide;
    } else {                                               // wide, square, square / square, square, wide
      const rh = (inner - 2 * gap) / (WIDE + 2 * SQ), big = rh * WIDE; rows = [];
      let x = m; [big, rh, rh].forEach((w, k) => { rows[k] = { x, y: 0, w, h: rh, side: k - 1 }; x += w + gap; });
      x = m; [rh, rh, big].forEach((w, k) => { rows[k + 3] = { x, y: rh + gap, w, h: rh, side: k - 1 }; x += w + gap; });
      h = 2 * rh + gap; tall = rh;
    }
    root.style.setProperty('--wall-h', `${h.toFixed(1)}px`);
    items.forEach((it) => { it.cards.forEach((k, n) => { k.box = rows[n]; }); });
    items.forEach((it) => { it.top = it.li.getBoundingClientRect().top + scrollY; it.h = h; });
    if (G) {
      const w = Math.round(W * dpr), ch = Math.round(vh * dpr);
      if (canvas.width !== w || canvas.height !== ch) { canvas.width = w; canvas.height = ch; }
    }
    kick();
  }

  /* ---------------- pictures are painted when a project comes near and let go when it is far off */
  const pause = () => new Promise((r) => { requestAnimationFrame(r); });
  let queue = fontsReady();
  function load(it) {
    const token = ++it.token;
    queue = queue.then(async () => {
      for (const k of it.cards) {
        if (it.token !== token || k.tex || k.flat) continue;
        const pic = await paintCard(k.c, it.p, Math.round(Math.min(760, tall * dpr * 1.08)));
        if (it.token !== token) return;
        if (G) {
          const { gl, aniso } = G; k.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, k.tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
          k.seen = reducedMotion ? 1 : 0; kick(); await pause();
        } else { k.flat = pic; it.li.append(pic); }
      }
    }).catch((e) => console.warn('wall', e));
  }
  function drop(it) { it.token++; if (G) it.cards.forEach((k) => { if (k.tex) G.gl.deleteTexture(k.tex); k.tex = null; }); }

  /* ---------------- drawing */
  function draw(dt) {
    const { gl, U } = G; let busy = false;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uView, W, vh); gl.uniform1f(U.uBend, reducedMotion ? 0 : 1); gl.uniform1f(U.uRound, W < 700 ? 5 : 7);
    for (const it of items) {
      const top = it.top - y;
      if (top > vh * 1.1 || top + it.h < -vh * 0.25) continue;
      const light = reducedMotion ? 1 : 0.1 + 0.9 * smooth(0.12, 0.74, (top + it.h) / vh);
      for (const k of it.cards) {
        if (!k.tex) continue;
        if (k.seen < 1) { k.seen = Math.min(1, k.seen + dt / 0.35); busy = true; }
        const b = k.box, ry = top + b.y;
        // the lower a row is in the window, the further its cards stand apart
        const apart = reducedMotion ? 0 : clamp((ry / vh - 0.28) / 0.6, 0, 1.15) * W * 0.03;
        gl.bindTexture(gl.TEXTURE_2D, k.tex);
        gl.uniform4f(U.uBox, b.x + b.side * apart, ry, b.w, b.h); gl.uniform1f(U.uLight, light); gl.uniform1f(U.uIn, k.seen);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, (STEPS + 1) * 2);
      }
    }
    return busy;
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    const at = root.getBoundingClientRect(), here = at.bottom > 0 && at.top < vh;
    if (here !== shown) { shown = here; stage.style.visibility = here ? '' : 'hidden'; }
    const gap = scrollY - y;
    // the wall glides after the page, so wheel steps turn into one movement
    if (reducedMotion || lowPower || Math.abs(gap) < 0.3 || Math.abs(gap) > vh * 3) y = scrollY; else y += gap * (1 - Math.exp(-dt * 11));
    const busy = G && here ? draw(dt) : false;
    let on = 0, best = Infinity;
    items.forEach((it, i) => { const d = Math.abs(it.top - y + it.h / 2 - vh * 0.52); if (d < best) { best = d; on = i; } });
    const inWall = items[0].top - y < vh * 0.3 && items.at(-1).top + items.at(-1).h - y > vh * 0.2;
    if (pill.classList.contains('is-on') !== inWall) { pill.classList.toggle('is-on', inWall); pill.inert = !inWall; if (!inWall) shut(); }
    if (on !== active) setActive(on);
    if ((busy || y !== scrollY) && !document.hidden) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame((t) => { if (t - prev > 100) prev = t - 16; frame(t); }); }

  /* ---------------- the bar: which project this is, a list to jump with, and a way in */
  function setActive(i) {
    const down = i > active; active = i;
    const old = nameEl.lastElementChild, el = document.createElement('span');
    el.textContent = PROJECTS[i].title; nameEl.append(el);
    if (old) {
      [...nameEl.children].slice(0, -2).forEach((n) => n.remove());
      if (reducedMotion) old.remove();
      else {
        const o = { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }, s = down ? 1 : -1;
        el.animate([{ transform: `translateY(${s * 100}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], o);
        old.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${s * -100}%)`, opacity: 0 }], o).onfinish = () => old.remove();
      }
    }
    pick.setAttribute('aria-label', `${PROJECTS[i].title}: choose another project`);
    links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
  function shut() { pill.classList.remove('is-open'); pick.setAttribute('aria-expanded', 'false'); }
  pick.addEventListener('click', () => { const o = pill.classList.toggle('is-open'); pick.setAttribute('aria-expanded', String(o)); });
  openBtn.addEventListener('click', () => onOpen?.(PROJECTS[active].id));
  menu.addEventListener('click', shut);
  addEventListener('pointerdown', (e) => { if (!pill.contains(e.target)) shut(); });
  pill.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pill.classList.contains('is-open')) { shut(); pick.focus(); } });
  pill.addEventListener('focusout', (e) => { if (e.relatedTarget && !pill.contains(e.relatedTarget)) shut(); });

  /* ---------------- open a project; a small label with what it is made of follows the mouse */
  listEl.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) onOpen?.(PROJECTS[+b.dataset.i].id); });
  let tagged = -1, px = -1, py = -1;
  const line = tag.firstElementChild;
  function follow() {
    const b = document.elementFromPoint(px, py)?.closest?.('.wl button'), i = b ? +b.dataset.i : -1;
    if (i !== tagged) {
      tagged = i; tag.classList.toggle('is-on', i >= 0);
      if (i >= 0) { const p = PROJECTS[i], t = `${[p.role, ...p.stack].map(esc).join(' <i></i> ')} <i></i> `; line.innerHTML = `<span>${t}</span><span>${t}</span>`; line.style.setProperty('--run', `${(line.firstElementChild.offsetWidth / 46).toFixed(1)}s`); }
    }
    tag.style.transform = `translate(${Math.min(px + 14, W - 200)}px, ${Math.min(py + 14, vh - 44)}px)`;
  }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    listEl.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; follow(); });
    root.addEventListener('pointerleave', () => { tagged = px = -1; tag.classList.remove('is-on'); });
    addEventListener('scroll', () => { if (px >= 0) follow(); }, { passive: true });
  }

  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      const it = items.find((x) => x.li === e.target);
      if (e.isIntersecting && !it.near) { it.near = true; load(it); } else if (!e.isIntersecting && it.near) { it.near = false; drop(it); }
    }
  }, { rootMargin: '80% 0px' });
  // a lost context comes back empty: start the page's wall again rather than leave it dark
  canvas.addEventListener('webglcontextlost', () => { if (!document.hidden) location.reload(); else document.addEventListener('visibilitychange', () => location.reload(), { once: true }); });
  measure();
  items.forEach((it) => io.observe(it.li));
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  document.addEventListener('visibilitychange', kick);
}
