// The Work wall: two rows of three cards for every project, on one long wall.
// The wall glides after the page's scroll, and how far it trails behind is what moves it: while you
// scroll, the lower half bends towards you and its cards spread apart; as you slow down they close up
// and lie flat again. Up or down makes no difference. A project that leaves over the top shrinks back
// into the dark. Nothing here is a timed animation, so it can be interrupted at any moment.
// One WebGL canvas stays in the window and draws baked pictures (assets/cards, see tools/cards); the
// page underneath has a plain, real button over each project. The page's own scroll is never touched.
import { PROJECTS } from './projects.js';

const WIDE = 1.56, SQ = 1;                 // the two card shapes; the baked pictures have the same ones
const GLIDE = 6.4, GLIDE_TOUCH = 13;       // how quickly the wall catches up with the page, per second
const BEND = 0.2, SPREAD = 0.25;           // at full speed: growth at the foot of the window, room between cards
const FULL = 0.34;                         // trailing by this much of the window counts as full speed
const OPEN = 9, CLOSE = 3.5;               // it opens quickly and closes slowly, per second
const KEEP = 4;                            // projects kept ready on either side of the one you are on

const VERT = `#version 300 es
in vec2 a; out vec2 vUv;
uniform vec2 uView; uniform vec4 uBox; uniform vec3 uBack; uniform float uBend;
void main() {
  vec2 p = uBox.xy + a * uBox.zw, mid = uView * 0.5;
  p = uBack.xy + (p - uBack.xy) * uBack.z;                     // leaving: drawn back towards its own foot
  vec2 d = p - mid;
  float t = max(d.y, 0.0) / mid.y, k = d.x / uView.x;          // flat above the middle, most bent at the foot
  float grow = (1.0 + uBend * t * t * (1.0 + k * k)) / (1.0 + uBend * 0.375);   // on average nothing grows
  p = mid + d * grow;
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
  vUv = a;
}`;
const FRAG = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uTex; uniform vec4 uBox; uniform vec3 uTint; uniform float uLight, uIn, uRound;
void main() {
  vec2 h = uBox.zw * 0.5, q = abs(vUv * uBox.zw - h) - h + uRound;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRound, e = max(fwidth(d), 0.001);
  float alpha = clamp(-d / e, 0.0, 1.0) * uLight;              // smooth edges without multisampling
  o = vec4(mix(uTint, texture(uTex, vUv).rgb, uIn) * alpha, alpha);
}`;
const NX = 8, NY = 14;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function makeGL(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('wall', gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  const v = [];
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) v.push((x + i) / NX, (y + j) / NY);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  const U = {}; for (const n of ['uView', 'uBox', 'uBack', 'uBend', 'uTint', 'uLight', 'uIn', 'uRound']) U[n] = gl.getUniformLocation(prog, n);
  const blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  return { gl, U, blank, aniso: gl.getExtension('EXT_texture_filter_anisotropic') };
}

export function createWall(root, { reducedMotion = false, lowPower = false, onOpen } = {}) {
  const listEl = root.querySelector('[data-list]'), stage = root.querySelector('[data-stage]'), canvas = stage.querySelector('canvas');
  const pill = root.querySelector('[data-pill]'), nameEl = pill.querySelector('[data-now]'), menu = pill.querySelector('[data-menu]');
  const pick = pill.querySelector('[data-pick]'), openBtn = pill.querySelector('[data-open]'), tag = root.querySelector('[data-tag]');
  const touch = matchMedia('(pointer: coarse)').matches, small = Math.min(screen.width, innerWidth) < 700;
  const file = (p, k) => `assets/cards/${p.id}-${k}${small ? '-s' : ''}.webp`;

  const G = makeGL(canvas);
  root.classList.add(G ? 'is-gl' : 'is-flat');
  listEl.innerHTML = PROJECTS.map((p, i) => `<li class="wl" id="at-${p.id}">${G ? '' : [0, 1, 2, 3, 4, 5].map((k) => `<img src="${file(p, k)}" alt="" loading="lazy" width="${k % 5 ? 640 : 998}" height="640">`).join('')}<button type="button" data-i="${i}" aria-label="${esc(p.title)}. ${esc(p.role)}. Open the project"></button></li>`).join('');
  menu.innerHTML = PROJECTS.map((p) => `<li><a href="#at-${p.id}"><i style="background:${p.panel}"></i>${esc(p.title)}</a></li>`).join('');
  const links = [...menu.querySelectorAll('a')];
  const items = PROJECTS.map((p, i) => ({ p, i, li: listEl.children[i], tint: rgb(p.panel), top: 0, cards: Array.from({ length: 6 }, (_, k) => ({ k, box: null, tex: null, state: 0, seen: 0 })) }));

  let W = 1, vh = 1, H = 1, lastRow = 0, rootTop = 0, rootEnd = 0;   // all measured once, never while scrolling
  let scale = lowPower ? 0.75 : Math.min(devicePixelRatio || 1, 2), y = scrollY, speed = 0, raf = 0, prev = 0, active = -1, shown = true;

  /* ---------------- where every card lies when the wall is flat */
  function measure() {
    W = root.clientWidth; vh = stage.clientHeight || innerHeight;
    const narrow = W < 700, m = W * (narrow ? 0.045 : 0.034), gap = Math.max(6, W * (narrow ? 0.018 : 0.0095)), inner = W - 2 * m, rows = [];
    if (narrow) {                                          // wide / two / two / wide
      const sq = (inner - gap) / 2, wide = inner / WIDE;
      rows[0] = [m, 0, inner, wide]; H = wide + gap;
      for (const r of [1, 3]) { rows[r] = [m, H, sq, sq]; rows[r + 1] = [m + sq + gap, H, sq, sq]; H += sq + gap; }
      rows[5] = [m, H, inner, wide]; lastRow = H; H += wide;
    } else {                                               // wide, square, square / square, square, wide
      const h = (inner - 2 * gap) / (WIDE + 2 * SQ), w = h * WIDE; let x = m;
      [w, h, h].forEach((cw, k) => { rows[k] = [x, 0, cw, h]; x += cw + gap; }); x = m;
      [h, h, w].forEach((cw, k) => { rows[k + 3] = [x, h + gap, cw, h]; x += cw + gap; });
      lastRow = h + gap; H = 2 * h + gap;
    }
    root.style.setProperty('--wall-h', `${H.toFixed(1)}px`);
    const b = root.getBoundingClientRect(); rootTop = b.top + scrollY; rootEnd = b.bottom + scrollY;
    items.forEach((it) => { it.top = it.li.getBoundingClientRect().top + scrollY; it.cards.forEach((c) => { c.box = rows[c.k]; }); });
    size(); kick();
  }
  function size() {
    if (!G) return;
    const w = Math.round(W * scale), h = Math.round(vh * scale);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }

  /* ---------------- pictures: fetched and decoded off the main thread, handed to the GPU one a frame */
  const ready = [];
  let loading = 0;
  function want() {
    if (!G) return;
    const near = items.map((it) => Math.abs(it.i - Math.max(0, active)));
    items.forEach((it) => { if (near[it.i] > KEEP + 1) it.cards.forEach((c) => { if (c.tex) { G.gl.deleteTexture(c.tex); c.tex = null; c.state = 0; c.seen = 0; } }); });
    const next = items.filter((it) => near[it.i] <= KEEP).sort((a, b) => near[a.i] - near[b.i]).flatMap((it) => it.cards.filter((c) => c.state === 0).map((c) => [it, c]));
    while (loading < 4 && next.length) {
      const [it, c] = next.shift(); c.state = 1; loading++;
      fetch(file(it.p, c.k)).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => createImageBitmap(b))
        .then((pic) => { ready.push([it, c, pic]); kick(); }, () => { c.state = 3; })          // its colour stands in
        .finally(() => { loading--; want(); });
    }
  }
  function upload() {
    const job = ready.shift(); if (!job) return;
    const [it, c, pic] = job;
    if (Math.abs(it.i - active) > KEEP + 1) { c.state = 0; pic.close(); return; }
    const { gl, aniso } = G; c.tex = gl.createTexture(); c.state = 2; gl.bindTexture(gl.TEXTURE_2D, c.tex);
    gl.texStorage2D(gl.TEXTURE_2D, 5, gl.RGBA8, pic.width, pic.height);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D); pic.close();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso && !lowPower) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }

  /* ---------------- drawing */
  function draw(dt) {
    const { gl, U, blank } = G, half = vh / 2; let busy = false;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uView, W, vh); gl.uniform1f(U.uBend, BEND * speed); gl.uniform1f(U.uRound, W < 700 ? 5 : 7);
    for (const it of items) {
      const top = it.top - y;
      if (top > vh * 1.15 || top + H < -20) continue;
      // it starts to leave when its last row reaches the middle of the window
      const from = half - lastRow, gone = reducedMotion ? 0 : clamp((from - top) / Math.max(1, from + H), 0, 1);
      gl.uniform3f(U.uBack, W / 2, top + H, 1 - 0.1 * gone * gone); gl.uniform1f(U.uLight, 1 - gone); gl.uniform3fv(U.uTint, it.tint);
      for (const c of it.cards) {
        const [bx, by, bw, bh] = c.box, cy = top + by + bh / 2 - half, apart = SPREAD * speed * clamp(cy / half, 0, 1);
        const x = bx + (bx + bw / 2 - W / 2) * apart, yy = top + by + cy * apart;
        if (yy > vh * 1.02 || yy + bh < 0) continue;
        if (c.tex && c.seen < 1) { c.seen = Math.min(1, c.seen + dt / 0.3); busy = true; }
        gl.bindTexture(gl.TEXTURE_2D, c.tex || blank);
        gl.uniform4f(U.uBox, x, yy, bw, bh); gl.uniform1f(U.uIn, c.seen * (2 - c.seen));
        gl.drawArrays(gl.TRIANGLES, 0, NX * NY * 6);
      }
    }
    return busy;
  }

  // if this machine cannot keep up, draw fewer pixels rather than fewer frames
  let slow = 0, counted = 0;
  function watch(ms) {
    if (ms > 100) return;
    slow += ms; if (++counted < 24) return;
    const avg = slow / counted; slow = counted = 0;
    if (avg > 21 && scale > 0.5) { scale = Math.max(0.5, scale * 0.8); size(); }
  }

  function frame(now) {
    raf = 0;
    const ms = now - prev, dt = clamp(ms / 1000, 0.001, 0.066); prev = now;
    const at = scrollY, here = at + vh > rootTop && at < rootEnd;
    if (here !== shown) { shown = here; stage.style.visibility = here ? '' : 'hidden'; }
    if (!here || reducedMotion) { y = at; speed = 0; } else {
      if (Math.abs(at - y) > vh * 1.4) y = at - Math.sign(at - y) * vh * 1.4;      // a long jump lands with a short glide
      y = ease(y, at, touch ? GLIDE_TOUCH : GLIDE, dt);
      if (Math.abs(at - y) < 0.2) y = at;
      y = Math.min(y, Math.max(at + 48, items[0].top));                            // never over the headline
      const to = clamp(Math.abs(at - y) / (vh * FULL * (touch ? 0.5 : 1)), 0, 1);
      speed = ease(speed, to, to > speed ? OPEN : CLOSE, dt); if (speed < 0.001 && !to) speed = 0;
    }
    if (G && ready.length) upload();
    const busy = (G && here ? draw(dt) : false) || ready.length > 0, moving = y !== at || speed > 0;
    if (moving) watch(ms); else slow = counted = 0;

    const on = clamp(Math.round((y + vh * 0.52 - H / 2 - items[0].top) / (items[1].top - items[0].top)), 0, items.length - 1);
    const inWall = items[0].top - y < vh * 0.3 && items.at(-1).top + H - y > vh * 0.2;
    if (pill.classList.contains('is-on') !== inWall) { pill.classList.toggle('is-on', inWall); pill.inert = !inWall; if (!inWall) shut(); }
    if (on !== active) { setActive(on); want(); }
    if (px >= 0) follow(dt);
    if ((busy || moving) && !document.hidden) kick();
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

  /* ---------------- open a project; a small label with what it is made of trails the mouse */
  listEl.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) onOpen?.(PROJECTS[+b.dataset.i].id); });
  let tagged = -1, px = -1, py = -1, tx = 0, ty = 0;
  const line = tag.firstElementChild;
  function follow(dt) {
    const i = items.findIndex((it) => py >= it.top - y && py <= it.top - y + H);
    if (i !== tagged) {
      if (tagged < 0) { tx = px; ty = py; }
      tagged = i; tag.classList.toggle('is-on', i >= 0);
      if (i >= 0) { const p = PROJECTS[i], t = `${[p.role, ...p.stack].map(esc).join(' <i></i> ')} <i></i> `; line.innerHTML = `<span>${t}</span><span>${t}</span>`; line.style.setProperty('--run', `${(t.length * 0.075).toFixed(1)}s`); }
    }
    tx = ease(tx, px, 18, dt); ty = ease(ty, py, 18, dt);
    tag.style.transform = `translate3d(${Math.min(tx + 14, W - 200).toFixed(1)}px, ${Math.min(ty + 14, vh - 44).toFixed(1)}px, 0)`;
    if (Math.abs(tx - px) + Math.abs(ty - py) > 0.5) kick();
  }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    listEl.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; kick(); });
    const away = () => { tagged = px = -1; tag.classList.remove('is-on'); };
    root.addEventListener('pointerleave', away); pill.addEventListener('pointerenter', away);
  }

  // a lost context comes back empty: start the page's wall again rather than leave it dark
  canvas.addEventListener('webglcontextlost', () => { if (!document.hidden) location.reload(); else document.addEventListener('visibilitychange', () => location.reload(), { once: true }); });
  measure();
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  document.addEventListener('visibilitychange', kick);
}
