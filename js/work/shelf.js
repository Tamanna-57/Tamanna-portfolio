// The projects on the Work page: one row of screens for each, all standing on the same curved wall.
// The wall is flat where you read and bends away on the right, and one eye looks at all of it, so a
// row low on the screen tilts up and a row high on the screen tilts down.
// One hidden WebGL canvas draws a row at a time and hands the picture to that row's own canvas,
// which scrolls with the page. Nothing is drawn while nothing moves. No WebGL: the rows are flat.
import { PROJECTS } from './projects.js';

const VERT = `#version 300 es
in vec2 a; out vec2 vUv; out float vTurn;
uniform vec2 uView; uniform float uS, uW, uH, uC, uR, uD, uMid, uEye, uPop;
void main() {
  float t = min((uS + a.x * uW - uC) / uR, 1.35);   // past this the wall is out of sight
  float z = uR * (cos(t) - 1.0) + uPop, f = uD / (uD - z);
  float x = uC + uR * sin(t) * f + uPop * 0.2 * (a.x - 0.5);
  float y = uMid + (a.y - 0.5) * uH * f + uEye * (1.0 - f);
  float w = 1.0 / f;
  gl_Position = vec4((x / uView.x * 2.0 - 1.0) * w, (1.0 - y / uView.y * 2.0) * w, 0.0, w);
  vUv = a; vTurn = t;
}`;
const FRAG = `#version 300 es
precision highp float; in vec2 vUv; in float vTurn; out vec4 o; uniform sampler2D uTex;
void main() {
  vec3 c = texture(uTex, vUv).rgb;
  o = vec4(mix(c, vec3(1.0, 0.988, 0.941), smoothstep(0.3, 1.0, vTurn) * 0.42), 1.0);
}`;
const COLS = 36, GAP = 0.045, PAD = 76;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const loadImage = async (src) => { const im = new Image(); im.src = src; await im.decode(); return im; };

/* ---------------- what stands in a row: its screens, and two cards of facts in the project's colour */
function cardsOf(p) {
  const plate = p.plate || [];
  const shot = (i) => ({ src: p.shots[i][0], ar: plate.includes(i) ? 2048 / 1408 : 1.6 });
  const out = [shot(0)];
  if (p.numbers) out.push({ paint: paintNumbers, ar: 1.12 });
  if (p.shots[1]) out.push(shot(1));
  if (p.phone) out.push({ src: p.phone, ar: 390 / 830 });
  if (p.shots[2]) out.push(shot(2));
  if (!p.numbers || p.shots.length < 2) out.push({ paint: paintPoints, ar: 1.3 });
  if (p.stack.length) out.push({ paint: paintStack, ar: 0.86 });
  return out;
}
const font = (px, w = 500) => `${w} ${px}px "General Sans", "Helvetica Neue", Arial, sans-serif`;
function wrap(g, text, max) {
  const lines = []; let line = '';
  for (const word of text.split(' ')) { const t = line ? `${line} ${word}` : word; if (line && g.measureText(t).width > max) { lines.push(line); line = word; } else line = t; }
  return [...lines, line];
}
// drawn on a 300-unit-tall card
function paintNumbers(g, w, p) {
  g.fillStyle = p.panel; g.fillRect(0, 0, w, 300); g.fillStyle = p.on;
  const n = p.numbers.length, big = n === 1 ? 74 : 44, gap = n === 1 ? 0 : 88;
  let y = n === 1 ? 128 : 60;
  if (n === 2) y = 96;
  p.numbers.forEach(([v, l]) => {
    let px = big; g.letterSpacing = '-1.5px'; g.font = font(px);
    while (g.measureText(v).width > w - 44) g.font = font(px -= 2);
    g.fillText(v, 22, y); g.letterSpacing = '0px'; g.font = font(16, 400);
    wrap(g, l, w - 44).forEach((t, i) => g.fillText(t, 23, y + 25 + i * 21));
    y += gap;
  });
}
function paintPoints(g, w, p) {
  g.fillStyle = '#F3EDD6'; g.fillRect(0, 0, w, 300);
  g.font = font(18); g.letterSpacing = '-0.2px';
  const rows = p.points.map((t) => wrap(g, t, w - 72));
  const tall = rows.reduce((s, r) => s + r.length * 24, 0) + (rows.length - 1) * 18;
  let y = (300 - tall) / 2 + 18;
  rows.forEach((r) => {
    g.fillStyle = '#F3B44A'; g.fillRect(24, y - 11, 9, 9); g.fillStyle = '#16140E';
    r.forEach((t) => { g.fillText(t, 46, y); y += 24; }); y += 18;
  });
}
function paintStack(g, w, p) {
  g.fillStyle = p.panel; g.fillRect(0, 0, w, 300); g.fillStyle = p.on;
  const step = Math.min(40, 236 / p.stack.length); let y = 300 - 26 - (p.stack.length - 1) * step;
  g.font = font(15, 400); g.fillText('Built with', 22, 36);
  g.letterSpacing = '-0.5px';
  p.stack.forEach((t) => { let px = 24; g.font = font(px); while (g.measureText(t).width > w - 40) g.font = font(px -= 1); g.fillText(t, 22, y); y += step; });
}

function makeGL() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('shelf', gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  const v = []; for (let i = 0; i <= COLS; i++) v.push(i / COLS, 0, i / COLS, 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['uView', 'uS', 'uW', 'uH', 'uC', 'uR', 'uD', 'uMid', 'uEye', 'uPop']) U[n] = gl.getUniformLocation(prog, n);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  return { canvas, gl, U, aniso };
}

export function createShelf(root, { reducedMotion = false, lowPower = false, onOpen } = {}) {
  const listEl = root.querySelector('[data-list]'), indexEl = root.querySelector('[data-index]');
  const G = makeGL();
  const dprCap = lowPower ? 1 : 2;
  const watchers = new Set();
  listEl.innerHTML = PROJECTS.map((p) => `<li class="sh" id="at-${p.id}"><div class="sh-name"><h2><button type="button" aria-haspopup="dialog">${esc(p.title)}<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 11 11 3M5 3h6v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg></button></h2><p>${esc(p.role)}</p></div><div class="sh-strip"><canvas aria-hidden="true"></canvas></div></li>`).join('');
  indexEl.innerHTML = PROJECTS.map((p) => `<a href="#at-${p.id}">${esc(p.title)}</a>`).join('');
  const links = [...indexEl.children];

  let W = 1, H = 1, card = 280, dpr = 1, vh = innerHeight, raf = 0, prev = 0, active = -1;
  const rows = [...listEl.children].map((li, i) => {
    const strip = li.querySelector('.sh-strip'), canvas = strip.firstElementChild;
    return { i, p: PROJECTS[i], li, strip, canvas, ctx: canvas.getContext('2d'), cards: cardsOf(PROJECTS[i]), near: false, enter: reducedMotion ? 1 : 0, off: 0, to: 0, vel: 0, held: false, drag: null, hover: -1, dirty: true, loading: false };
  });

  /* the wall, in px of the column: where it faces you, how tight it curls, how far away you stand */
  const wall = () => { const small = W < 600; return { C: W * (small ? 0.34 : 0.27), R: W * (small ? 1.05 : 1.12), D: W * 2.3 }; };
  function place(s) {                                  // arc length to x and scale, as in the shader
    const { C, R, D } = wall(), t = Math.min((s - C) / R, 1.35), f = D / (D - R * (Math.cos(t) - 1));
    return { x: C + R * Math.sin(t) * f, f };
  }
  function unplace(x) { let a = -W * 0.4, b = W * 1.5; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (place(m).x < x) a = m; else b = m; } return (a + b) / 2; }

  function measure() {
    W = listEl.clientWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, dprCap);
    H = rows[0].strip.clientHeight; card = H - 2 * PAD;
    const inset = parseFloat(getComputedStyle(rows[0].li.firstElementChild).marginLeft);
    rows.forEach((r) => {
      let s = G ? unplace(inset) : inset;
      r.cards.forEach((c) => { c.s = s; c.w = card * c.ar; s += c.w + card * GAP; });
      r.max = Math.max(0, s - card * GAP - (G ? unplace(W - inset) : W - inset)); r.dirty = true;
      if (r.near) fit(r);
    });
    if (G) { G.canvas.width = Math.round(W * dpr); G.canvas.height = Math.round(H * dpr); }
    kick();
  }
  function fit(r) { const w = Math.round(W * dpr), h = Math.round(H * dpr); if (r.canvas.width !== w || r.canvas.height !== h) { r.canvas.width = w; r.canvas.height = h; } r.dirty = true; }

  /* pictures are made when a row comes near, and let go when it is far away */
  async function load(r) {
    if (r.loading) return; r.loading = true;
    const th = Math.min(720, Math.round(card * dpr * 1.05));
    await document.fonts.load(font(20)).catch(() => {});
    await Promise.all(r.cards.map(async (c) => {
      if (c.pic || c.tex) return;
      const pic = document.createElement('canvas'); pic.height = th; pic.width = Math.round(th * c.ar);
      const g = pic.getContext('2d'); g.imageSmoothingQuality = 'high';
      if (c.src) {
        g.fillStyle = r.p.panel; g.fillRect(0, 0, pic.width, th);
        try { const im = await loadImage(c.src), k = Math.max(pic.width / im.naturalWidth, th / im.naturalHeight); g.drawImage(im, (pic.width - im.naturalWidth * k) / 2, 0, im.naturalWidth * k, im.naturalHeight * k); } catch { /* the project's colour stands in */ }
      } else { g.scale(th / 300, th / 300); c.paint(g, 300 * c.ar, r.p); g.setTransform(1, 0, 0, 1, 0, 0); }
      g.strokeStyle = 'rgba(22,20,14,.2)'; g.lineWidth = Math.max(1, dpr) * 2; g.strokeRect(0, 0, pic.width, th);   // a hairline, so white screens keep an edge
      if (!r.near) return;
      if (G) {
        const { gl, aniso } = G; c.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, c.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      } else c.pic = pic;
      r.dirty = true;
    }));
    r.loading = false; r.ready = true; r.dirty = true; kick();
    if (!r.near) drop(r);
  }
  function drop(r) { r.ready = false; r.cards.forEach((c) => { if (c.tex) G.gl.deleteTexture(c.tex); c.tex = c.pic = null; }); r.canvas.width = r.canvas.height = 1; }

  function draw(r, mid) {
    r.dirty = false; r.drawnAt = mid;
    const { ctx } = r, cw = r.canvas.width, ch = r.canvas.height;
    const e = 1 - (1 - r.enter) ** 4, shift = r.off - (1 - e) * W * 1.05;
    if (!G) {
      ctx.clearRect(0, 0, cw, ch);
      r.cards.forEach((c) => { if (c.pic) ctx.drawImage(c.pic, (c.s - shift) * dpr, PAD * dpr, c.w * dpr, card * dpr); });
      return;
    }
    const { gl, U, canvas } = G, { C, R, D } = wall();
    gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uView, W, H); gl.uniform1f(U.uC, C); gl.uniform1f(U.uR, R); gl.uniform1f(U.uD, D);
    gl.uniform1f(U.uH, card); gl.uniform1f(U.uMid, H / 2); gl.uniform1f(U.uEye, clamp(vh / 2 - mid, -vh, vh) * 0.72);
    r.cards.forEach((c) => {
      const s = c.s - shift;
      if (!c.tex || s + c.w < -W * 0.1 || (s - C) / R > 1.3) return;
      gl.bindTexture(gl.TEXTURE_2D, c.tex);
      gl.uniform1f(U.uS, s); gl.uniform1f(U.uW, c.w); gl.uniform1f(U.uPop, (c.pop || 0) * card * 0.16);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, (COLS + 1) * 2);
    });
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(canvas, 0, canvas.height - ch, cw, ch, 0, 0, cw, ch);
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    let moving = false, best = 1e9, on = active;
    const boxes = rows.map((r) => (r.near ? r.strip.getBoundingClientRect() : null));   // read first, draw after
    rows.forEach((r, i) => {
      const b = boxes[i]; if (!b) return;
      const mid = b.top + b.height / 2, seen = b.bottom - PAD > 0 && b.top + PAD < vh;
      if (Math.abs(mid - vh * 0.5) < best) { best = Math.abs(mid - vh * 0.5); on = i; }
      if (!seen || !r.ready) return;
      if (r.enter < 1) { r.enter = Math.min(1, r.enter + dt / 1.25); r.dirty = true; }
      // on its way up the screen a row drifts from right to left, until you take hold of it
      if (!r.held && !reducedMotion) { const k = clamp((vh * 0.56 - mid) / (vh * 0.56), 0, 1); r.to = Math.min(r.max, W * 0.5) * k; }
      if (!r.drag && Math.abs(r.vel) > 4) {
        r.to += r.vel * dt; r.vel *= Math.exp(-dt * 3.4);
        if (r.to < 0 || r.to > r.max) r.vel *= 0.6;
      }
      if (!r.drag) { const lim = clamp(r.to, 0, r.max); r.to += (lim - r.to) * (1 - Math.exp(-dt * 12)); }
      const d = r.to - r.off;
      if (Math.abs(d) > 0.1) { r.off += d * (1 - Math.exp(-dt * (r.drag ? 40 : 14))); r.dirty = true; }
      r.cards.forEach((c, k) => { const t = k === r.hover && !r.drag ? 1 : 0, v = c.pop || 0; if (Math.abs(t - v) > 0.004) { c.pop = v + (t - v) * (1 - Math.exp(-dt * 13)); r.dirty = true; } });
      if (r.dirty) moving = true;
      if (r.dirty || Math.abs((r.drawnAt ?? 1e9) - mid) > (lowPower ? 14 : 0.5)) draw(r, mid);
      if (Math.abs(r.vel) > 4 || r.drag) moving = true;
    });
    if (on !== active) {
      active = on;
      links.forEach((a, i) => (i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      watchers.forEach((f) => f(on));
    }
    if (moving && !document.hidden) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame((t) => { if (t - prev > 100) prev = t - 16; frame(t); }); }

  /* ---------------- drag a row, throw it, click a card */
  function cardAt(r, e) {
    const b = r.strip.getBoundingClientRect(), y = Math.abs(e.clientY - b.top - b.height / 2), s = G ? unplace(e.clientX - b.left) + r.off : e.clientX - b.left + r.off;
    return y > card / 2 + 14 ? -1 : r.cards.findIndex((c) => s >= c.s && s <= c.s + c.w);
  }
  rows.forEach((r) => {
    const el = r.strip;
    r.li.querySelector('button').addEventListener('click', () => onOpen?.(r.p.id));
    r.li.querySelector('button').addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); r.held = true; r.to = clamp(r.to + d * card * 1.2, 0, r.max); kick();
    });
    const hover = (k) => { if (k !== r.hover) { r.hover = k; el.classList.toggle('is-card', k >= 0); kick(); } };
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      r.held = true; r.vel = 0; r.drag = { x: e.clientX, x0: e.clientX, t: e.timeStamp, moved: 0, k: cardAt(r, e) };
      el.setPointerCapture(e.pointerId); kick();
    });
    el.addEventListener('pointermove', (e) => {
      const g = r.drag;
      if (!g) { if (e.pointerType === 'mouse') hover(cardAt(r, e)); return; }
      const dx = e.clientX - g.x, dt = Math.max(6, e.timeStamp - g.t);
      g.moved = Math.max(g.moved, Math.abs(e.clientX - g.x0)); if (g.moved > 5) el.classList.add('is-dragging');
      r.to -= dx * (r.to < 0 || r.to > r.max ? 0.35 : 1);       // it pulls back at either end
      r.vel = r.vel * 0.5 + (-dx / dt) * 1000 * 0.5; g.x = e.clientX; g.t = e.timeStamp; kick();
    });
    const up = (e) => {
      const g = r.drag; if (!g) return;
      r.drag = null; el.classList.remove('is-dragging');
      if (e.timeStamp - g.t > 90 || reducedMotion) r.vel = 0;
      r.vel = clamp(r.vel, -3200, 3200); kick();
      if (e.type === 'pointerup' && g.moved < 6 && g.k >= 0) onOpen?.(r.p.id);
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', () => hover(-1));
    el.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;      // only sideways; up and down stays the page's
      e.preventDefault(); r.held = true; r.vel = 0; r.to = clamp(r.to + e.deltaX, 0, r.max); kick();
    }, { passive: false });
  });

  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      const r = rows.find((x) => x.li === e.target);
      if (e.isIntersecting && !r.near) { r.near = true; fit(r); load(r); } else if (!e.isIntersecting && r.near) { r.near = false; if (!r.loading) drop(r); }
    }
    kick();
  }, { rootMargin: '90% 0px' });
  rows.forEach((r) => io.observe(r.li));
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { vh = innerHeight; kick(); });
  document.addEventListener('visibilitychange', kick);
  new ResizeObserver(measure).observe(listEl);
  measure();
  return { onActive(f) { watchers.add(f); if (active >= 0) f(active); } };
}
