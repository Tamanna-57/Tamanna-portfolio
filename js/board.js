// The screen wall: an endless, slowly drifting grid of screens from sites Tamanna built,
// drawn in one full-screen three.js shader. The edges bend like a shallow bowl and frost over.
import * as THREE from 'three';

const CELL_W = 640, CELL_H = 480; // atlas cell, 4:3 (screens are 4:3; cards show the top of each at 3:2)

const vert = /* glsl */ `
out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const frag = /* glsl */ `
precision highp float;
in vec2 vUv;
layout(location = 0) out vec4 outColor;
uniform vec2 uRes;        // board size, CSS px
uniform vec2 uPan;        // how far the wall has travelled, CSS px
uniform vec2 uCard;       // card size, CSS px (3:2)
uniform float uGap;
uniform float uRadius;
uniform float uCount;     // screens in the atlas
uniform vec2 uCells;      // atlas columns, rows
uniform float uLod;       // atlas mip level that matches the card's on-screen size
uniform sampler2D uAtlas;
uniform vec3 uGround;     // the board colour between cards
uniform vec3 uEdge;       // a card's hairline
uniform vec3 uMat;        // the light mat each screen sits on

float roundedBox(vec2 p, vec2 hb, float r) {
  vec2 q = abs(p) - hb + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// what the wall shows at a point of the wall, in CSS px
vec3 wallAt(vec2 w, float extraLod) {
  vec2 pitch = uCard + uGap;
  vec2 cell = floor(w / pitch);
  vec2 local = w - cell * pitch - uCard * 0.5;
  float d = roundedBox(local, uCard * 0.5, uRadius);
  if (d > 1.0) return uGround;
  float pick = mod(cell.x * 3.0 + cell.y * 7.0, uCount);
  vec2 slot = vec2(mod(pick, uCells.x), floor(pick / uCells.x));
  // the screen sits inset on its mat: margins left, right and top, running off the bottom edge
  float side = uCard.x * 0.065, top = uCard.y * 0.1;
  vec2 tl = -uCard * 0.5 + vec2(side, top);
  float innerW = uCard.x - side * 2.0;
  vec2 sp = local - tl;                             // px from the screen's top-left corner
  vec2 innerHalf = vec2(innerW * 0.5, uCard.y);     // tall enough to run past the mat's bottom
  float ds = roundedBox(sp - innerHalf, innerHalf, 4.0);
  vec3 c = uMat;
  if (ds < 1.0) {
    vec2 st = vec2(sp.x / innerW, sp.y / (innerW * 0.75)); // keep the screen's 4:3 shape, held at the top
    st = clamp(st, vec2(0.003), vec2(0.997));
    vec2 uv = (slot + st) / uCells;
    uv.y = 1.0 - uv.y;                              // atlas rows run top to bottom
    vec3 shot = textureLod(uAtlas, uv, uLod + extraLod).rgb;
    shot = mix(shot, uEdge, smoothstep(-1.4, -0.2, ds) * 0.18);
    c = mix(shot, uMat, smoothstep(-0.7, 0.7, ds));
  }
  c = mix(c, uEdge, smoothstep(-1.4, -0.2, d) * 0.08);
  return mix(c, uGround, smoothstep(-0.8, 0.8, d));
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes;         // CSS px from the top left
  vec2 mid = uRes * 0.5;
  vec2 n = (p - mid) / mid;                         // -1..1
  vec2 an = abs(n);

  // a shallow bowl: towards the edges the wall is read from further in, so it swells and bends
  vec2 bend = smoothstep(0.45, 1.0, an); bend *= bend;
  vec2 q = mid + (p - mid) * (1.0 - 0.036 * (bend.x + bend.y));

  // frosted glass on the outer band of the board
  vec2 band = smoothstep(0.78, 1.0, an);
  float frost = max(band.x, band.y);
  vec2 out_ = sign(n) * band;
  q -= out_ * 12.0;
  vec2 w = q + uPan;

  vec3 col;
  if (frost < 0.003) {
    col = wallAt(w, 0.0);
  } else {
    float radius = frost * 12.0, soft = frost * 2.4;
    vec3 acc = wallAt(w, soft);
    for (int i = 0; i < 10; i++) {
      float a = float(i) * 2.39996323;              // golden-angle disc
      float rr = radius * sqrt((float(i) + 0.5) / 10.0);
      acc += wallAt(w + vec2(cos(a), sin(a)) * rr, soft);
    }
    col = acc / 11.0;
    vec2 split = normalize(out_ + 1e-5) * frost * frost * 4.0;
    col.r = mix(col.r, wallAt(w + split, soft).r, frost);
    col.b = mix(col.b, wallAt(w - split, soft).b, frost);
    col = mix(col, vec3(1.0), frost * 0.07);
  }
  outColor = vec4(col, 1.0);
}`;

const loadImage = (src) => new Promise((res) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });

export async function createBoard(canvas, screens, { reducedMotion, lowPower } = {}) {
  const imgs = (await Promise.all(screens.map((s) => loadImage(s.src)))).filter(Boolean);
  if (!imgs.length) return null;
  const cols = Math.ceil(Math.sqrt(imgs.length * 1.2)), rows = Math.ceil(imgs.length / cols);
  const atlas = document.createElement('canvas');
  atlas.width = cols * CELL_W; atlas.height = rows * CELL_H;
  const g = atlas.getContext('2d');
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, atlas.width, atlas.height);
  imgs.forEach((im, i) => {
    const s = Math.max(CELL_W / im.naturalWidth, CELL_H / im.naturalHeight);
    const sw = CELL_W / s, sh = CELL_H / s;
    g.drawImage(im, (im.naturalWidth - sw) / 2, 0, sw, sh, (i % cols) * CELL_W, Math.floor(i / cols) * CELL_H, CELL_W, CELL_H);
  });
  const tex = new THREE.CanvasTexture(atlas);
  tex.colorSpace = THREE.NoColorSpace;      // keep the screens' sRGB values as they are
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); // the edge blur samples many times; 1.5x keeps phones smooth
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const rgb = (hex) => new THREE.Vector3(...new THREE.Color().setStyle(hex, THREE.NoColorSpace).toArray());
  const uniforms = {
    uRes: { value: new THREE.Vector2(1, 1) }, uPan: { value: new THREE.Vector2(0, 0) },
    uCard: { value: new THREE.Vector2(300, 200) }, uGap: { value: 22 }, uRadius: { value: 9 },
    uCount: { value: imgs.length }, uCells: { value: new THREE.Vector2(cols, rows) }, uLod: { value: 0 },
    uAtlas: { value: tex }, uGround: { value: rgb('#E7E7E4') }, uEdge: { value: rgb('#16140E') }, uMat: { value: rgb('#F1EFEA') },
  };
  const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vert, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  function layout() {
    const r = canvas.parentElement.getBoundingClientRect();
    const W = Math.max(1, r.width), H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    const cardW = Math.min(340, Math.max(210, W * 0.235));
    uniforms.uRes.value.set(W, H);
    uniforms.uCard.value.set(cardW, cardW / 1.5);
    uniforms.uGap.value = Math.round(Math.max(14, cardW * 0.07));
    uniforms.uLod.value = Math.max(0, Math.log2(CELL_W / (cardW * renderer.getPixelRatio())));
  }
  layout();

  // motion: a slow drift; drag to push it, with momentum that settles back into the drift
  const drift = new THREE.Vector2(0, 24);   // straight up, bottom to top
  let lastScroll = window.scrollY;
  const vel = drift.clone();
  let dragging = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), vx: 0, vy: 0, moved: false };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging || dragging.id !== e.pointerId) return;
    const now = performance.now(), dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
    if (!dragging.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) { dragging = null; return; } // a vertical swipe is a page scroll
      dragging.moved = true; canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-dragging');
    }
    const dt = Math.max(0.008, (now - dragging.t) / 1000);
    uniforms.uPan.value.x -= dx; uniforms.uPan.value.y -= dy;
    dragging.vx = dragging.vx * 0.5 + (-dx / dt) * 0.5; dragging.vy = dragging.vy * 0.5 + (-dy / dt) * 0.5;
    dragging.x = e.clientX; dragging.y = e.clientY; dragging.t = now;
    if (still) renderer.render(scene, camera);
  });
  const release = (e) => {
    if (!dragging || dragging.id !== e.pointerId) return;
    if (dragging.moved && !still && !frozen && performance.now() - dragging.t < 90) vel.set(Math.max(-2600, Math.min(2600, dragging.vx)), Math.max(-2600, Math.min(2600, dragging.vy)));
    canvas.classList.remove('is-dragging');
    dragging = null;
  };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  // horizontal wheel or trackpad swipes move the wall; vertical ones stay with the page
  canvas.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); uniforms.uPan.value.x += e.deltaX;
    if (still || frozen) renderer.render(scene, camera);
  }, { passive: false });

  const timer = new THREE.Timer(); timer.connect(document);
  let visible = true;
  let slow = 0, tier = 0, frozen = false;
  function guard(raw) { // slow frames: go to 1x, then stop drifting, so the page keeps scrolling smoothly
    slow = raw > 1 / 28 ? slow + 1 : Math.max(0, slow - 2);
    if (slow < 75) return;
    slow = 0; tier += 1;
    if (tier === 1) { renderer.setPixelRatio(1); layout(); } else { frozen = true; stop(); }
  }
  function frame() {
    timer.update();
    const raw = timer.getDelta(); guard(raw);
    const dt = Math.min(raw, 0.05);
    if (!dragging) {
      vel.lerp(drift, 1 - Math.exp(-dt * 2.2));
      uniforms.uPan.value.addScaledVector(vel, dt);
      const sy = window.scrollY; uniforms.uPan.value.y += (sy - lastScroll) * 0.45; lastScroll = sy; // the page's scroll carries the wall upward
    }
    renderer.render(scene, camera);
  }
  const still = reducedMotion || lowPower;
  const start = () => { if (!still && !frozen && visible) { lastScroll = window.scrollY; renderer.setAnimationLoop(frame); } };
  const stop = () => renderer.setAnimationLoop(null);
  renderer.render(scene, camera);
  start();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); });
  io.observe(canvas);
  let raf;
  const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { layout(); renderer.render(scene, camera); }); });
  ro.observe(canvas.parentElement);
  return { dispose() { stop(); io.disconnect(); ro.disconnect(); tex.dispose(); mat.dispose(); renderer.dispose(); } };
}
