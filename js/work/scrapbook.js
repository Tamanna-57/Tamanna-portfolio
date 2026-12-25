// The scrapbook beside the shelf: a small ring-bound book of the projects, in 3D. It turns to the page
// of whichever project you are looking at, sways as you scroll, can be spun by hand, and a click
// opens the project on the page. It draws only while something moves.
import * as THREE from 'three';
import { PROJECTS } from './projects.js';

const PW = 1, PH = 1.28, SEG = 18, TW = 512, TH = Math.round(TW * PH);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const font = (px, w = 500) => `${w} ${px}px "General Sans", "Helvetica Neue", Arial, sans-serif`;
const picture = async (src) => { const im = new Image(); im.src = src; try { await im.decode(); return im; } catch { return null; } };

/* ---------------- the pages: her name for it on the left, the pictures taped in on the right */
function paper(g, tone) {
  g.fillStyle = tone; g.fillRect(0, 0, TW, TH);
  g.fillStyle = 'rgba(22,20,14,.035)'; for (let y = 10; y < TH; y += 14) g.fillRect(0, y, TW, 1.5);
}
function tape(g, x, y, a, color) { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = 0.86; g.fillStyle = color; g.fillRect(-52, -15, 104, 30); g.restore(); }
function photo(g, im, cx, cy, w, h, a) {
  g.save(); g.translate(cx, cy); g.rotate(a);
  g.shadowColor = 'rgba(22,20,14,.35)'; g.shadowBlur = 16; g.shadowOffsetY = 7; g.fillStyle = '#FFFEFA'; g.fillRect(-w / 2 - 11, -h / 2 - 11, w + 22, h + 22); g.shadowColor = 'transparent';
  if (im) { const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k; g.drawImage(im, (im.naturalWidth - sw) / 2, 0, sw, sh, -w / 2, -h / 2, w, h); }
  g.restore();
}
function leftPage(g, p, i) {
  paper(g, '#EFE7CD');
  const a = (i % 2 ? 1 : -1) * 0.022;
  g.save(); g.translate(TW / 2 - 14, TH * 0.47); g.rotate(a);
  g.shadowColor = 'rgba(22,20,14,.25)'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = p.panel; g.fillRect(-196, -220, 392, 440); g.shadowColor = 'transparent';
  g.fillStyle = p.on; g.letterSpacing = '-1.6px';
  let px = 58, lines;
  do { g.font = font(px); lines = []; let l = ''; for (const w of p.title.split(' ')) { const t = l ? `${l} ${w}` : w; if (l && g.measureText(t).width > 340) { lines.push(l); l = w; } else l = t; } lines.push(l); px -= 2; }
  while (px > 30 && (lines.length > 4 || lines.some((t) => g.measureText(t).width > 344)));
  lines.forEach((t, k) => g.fillText(t, -168, -150 + k * px * 1.12));
  g.letterSpacing = '0px'; g.font = font(26, 400); if (p.when !== 'Project') g.fillText(p.when, -167, 190);
  g.restore();
  tape(g, TW / 2 - 14, TH * 0.47 - 220, a - 0.05, '#F3B44A');
}
async function rightPage(g, p, i) {
  const [im, ph] = await Promise.all([picture(p.shots[0][0]), p.phone || p.shots[1] ? picture(p.phone || p.shots[1][0]) : null]);
  paper(g, '#F5EFDB');
  const s = i % 2 ? -1 : 1;
  if (ph) {
    photo(g, im, TW * 0.52, TH * 0.3, 390, 244, 0.035 * s);
    if (p.phone) photo(g, ph, TW * (0.52 + 0.14 * s), TH * 0.71, 134, 250, -0.06 * s); else photo(g, ph, TW * (0.52 + 0.05 * s), TH * 0.73, 310, 194, -0.05 * s);
    tape(g, TW * (0.52 + 0.1 * s), TH * 0.71 - (p.phone ? 136 : 96), 0.09 * s, '#F3B44A');
  } else photo(g, im, TW * 0.52, TH * 0.46, 390, 280, 0.03 * s);
  tape(g, TW * 0.52 - 120 * s, ph ? TH * 0.3 - 132 : TH * 0.46 - 150, -0.5 * s, '#C9DAD3');
}

export async function createScrapbook(host, { reducedMotion = false, lowPower = false, shelf, onOpen } = {}) {
  const canvas = host.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 30), book = new THREE.Group();
  scene.add(book, new THREE.HemisphereLight('#FFFFFF', '#DCCFB2', 1.95));
  const sun = new THREE.DirectionalLight('#FFF6E6', 1.25); sun.position.set(-2, 3, 4); scene.add(sun);

  /* the book lies in the xy plane, spine up the middle, facing +z */
  const box = (w, h, d, color, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color })); m.position.set(x, 0, z); book.add(m); return m; };
  for (const s of [-1, 1]) box(PW + 0.07, PH + 0.1, 0.035, '#2E2924', s * (PW / 2 + 0.045), -0.03);
  box(0.1, PH + 0.1, 0.03, '#C77E0A', 0, -0.036);
  const blocks = [-1, 1].map((s) => box(PW, PH, 1, '#E3D9BB', s * (PW / 2 + 0.03), 0));
  const ringGeo = new THREE.TorusGeometry(0.066, 0.0115, 8, 26), ringMat = new THREE.MeshLambertMaterial({ color: '#8B8577' });
  const rings = [-0.5, -0.4, -0.05, 0.05, 0.4, 0.5].map((y) => { const m = new THREE.Mesh(ringGeo, ringMat); m.rotation.x = Math.PI / 2; m.position.y = y; book.add(m); return m; });

  const page = (geo, side) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ side })); book.add(m); return m; };
  const flat = new THREE.PlaneGeometry(PW, PH), left = page(flat, THREE.FrontSide), right = page(flat, THREE.FrontSide);
  left.position.x = -PW / 2 - 0.03; right.position.x = PW / 2 + 0.03;
  // the leaf that turns: two faces on one curved sheet
  const leafGeo = new THREE.PlaneGeometry(PW, PH, SEG, 1), backGeo = leafGeo.clone();
  for (let i = 0, uv = backGeo.attributes.uv; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  backGeo.setAttribute('position', leafGeo.attributes.position); backGeo.setAttribute('normal', leafGeo.attributes.normal);
  const front = page(leafGeo, THREE.FrontSide), back = page(backGeo, THREE.BackSide);
  front.frustumCulled = back.frustumCulled = false;
  const thick = (i) => { const k = i / (PROJECTS.length - 1); return [0.02 + 0.07 * k, 0.09 - 0.07 * k]; };
  let deep = thick(0);
  function stack() {
    blocks.forEach((b, k) => { b.scale.z = deep[k]; b.position.z = deep[k] / 2 - 0.012; });
    left.position.z = deep[0] - 0.01; right.position.z = deep[1] - 0.01; rings.forEach((m) => { m.position.z = 0.035; });
  }
  function bend(t) {                                      // t: 0 flat on the right, 1 flat on the left
    const pos = leafGeo.attributes.position, lift = Math.sin(Math.PI * t), n = SEG + 1;
    let x = 0.03 * (1 - 2 * t), z = deep[1] * (1 - t) + deep[0] * t + 0.004;
    for (let i = 0; i < n; i++) {
      if (i) { const u = i / SEG, a = Math.PI * t - lift * 0.95 * (u - 0.35); x += Math.cos(a) * PW / SEG; z += Math.sin(a) * PW / SEG; }
      pos.setXYZ(i, x, PH / 2, z); pos.setXYZ(i + n, x, -PH / 2, z);
    }
    pos.needsUpdate = true; leafGeo.computeVertexNormals();
  }

  /* ---------------- page pictures, made when needed; the last few are kept */
  const cache = new Map();
  function tex(i) {
    let e = cache.get(i);
    if (e) { cache.delete(i); cache.set(i, e); return e.ready; }
    const make = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; return c; };
    e = {}; cache.set(i, e);
    e.ready = (async () => {
      await document.fonts.load(font(20)).catch(() => {});
      const l = make(), r = make(); leftPage(l.getContext('2d'), PROJECTS[i], i); await rightPage(r.getContext('2d'), PROJECTS[i], i);
      e.maps = [l, r].map((c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; renderer.initTexture(t); return t; });
      return e.maps;
    })();
    return e.ready;
  }
  function trim() {
    for (const [i, e] of cache) { if (cache.size <= 7) break; if (i !== now && i !== want && !turn && e.maps) { e.maps.forEach((t) => t.dispose()); cache.delete(i); } }
  }
  const put = (mesh, map) => { const first = !mesh.material.map; mesh.material.map = map; if (first) mesh.material.needsUpdate = true; };

  let now = 0, want = 0, turn = null, busy = false, raf = 0, last = 0, visible = true;
  let yaw = 0, spin = 0, sway = 0, drag = null, lastY = scrollY;
  async function next() {
    if (busy || want === now) return;
    busy = true; const to = want, [a, b] = await Promise.all([tex(now), tex(to)]);
    if (reducedMotion) { put(left, b[0]); put(right, b[1]); now = to; deep = thick(to); stack(); busy = false; trim(); draw(); next(); return; }
    const fwd = to > now;
    put(front, fwd ? a[1] : b[1]); put(back, fwd ? b[0] : a[0]);
    put(fwd ? right : left, fwd ? b[1] : b[0]);
    turn = { t: 0, fwd, to, maps: b, from: deep, goal: thick(to) }; front.visible = back.visible = true; kick();
  }
  function draw() {
    book.rotation.set(-0.62, 0, 0); book.rotateZ(-0.09 + sway * 0.05); book.rotateY(yaw + sway * 0.16);
    renderer.render(scene, cam);
  }
  function frame(ms) {
    raf = 0; const dt = Math.min(0.05, (ms - last) / 1000); last = ms; let moving = !!drag;
    if (turn) {
      moving = true; turn.t = Math.min(1, turn.t + dt / (want === turn.to ? 0.72 : 0.3));      // hurry if you are already further on
      const e = turn.t < 0.5 ? 2 * turn.t ** 2 : 1 - 2 * (1 - turn.t) ** 2;
      deep = turn.from.map((v, k) => v + (turn.goal[k] - v) * e); stack(); bend(turn.fwd ? e : 1 - e);
      if (turn.t === 1) { put(left, turn.maps[0]); put(right, turn.maps[1]); now = turn.to; turn = null; busy = false; front.visible = back.visible = false; trim(); next(); }
    }
    if (!drag) {
      yaw += spin * dt; spin *= Math.exp(-dt * 2.4);
      const home = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;                               // it always comes back to face you
      if (Math.abs(spin) < 2.5) yaw += (home - yaw) * (1 - Math.exp(-dt * 4.5));
      if (Math.abs(yaw - home) > 0.002 || Math.abs(spin) > 0.02) moving = true;
    }
    sway *= Math.exp(-dt * 3.2); if (Math.abs(sway) > 0.004) moving = true;
    draw();
    if (moving && visible && !document.hidden) kick();
  }
  function kick() { if (!raf && visible) raf = requestAnimationFrame((t) => { if (t - last > 100) last = t - 16; frame(t); }); }
  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowPower ? 1 : 2)); renderer.setSize(w, h, false);
    cam.aspect = w / h; const half = Math.tan((cam.fov / 2) * Math.PI / 180);
    cam.position.set(0, 0, Math.max(1.24 / (half * cam.aspect), 0.92 / half)); cam.updateProjectionMatrix(); kick();
  }

  const [l0, r0] = await tex(0); put(left, l0); put(right, r0); put(front, r0); put(back, l0);
  front.visible = back.visible = false; stack(); bend(0);
  new ResizeObserver(size).observe(host); size();

  const single = matchMedia('(max-width: 900px)');
  shelf.onActive((i) => { if (!single.matches) { want = i; next(); } });
  addEventListener('scroll', () => { const d = scrollY - lastY; lastY = scrollY; if (!reducedMotion && visible) { sway = clamp(sway + d * 0.004, -1.6, 1.6); kick(); } }, { passive: true });
  // on a phone it sits at the top instead, and leafs through by itself while you can see it
  let timer = 0;
  const leaf = () => { clearInterval(timer); if (single.matches && visible && !reducedMotion) timer = setInterval(() => { if (!document.hidden && !turn) { want = (now + 1) % PROJECTS.length; next(); } }, 2800); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); leaf(); }).observe(host);
  single.addEventListener('change', leaf);

  host.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, t: e.timeStamp, moved: 0 }; spin = 0; host.setPointerCapture(e.pointerId); });
  host.addEventListener('pointermove', (e) => {
    if (!drag) return; const dx = e.clientX - drag.x, dt = Math.max(6, e.timeStamp - drag.t);
    drag.moved += Math.abs(dx); if (drag.moved > 5) host.classList.add('is-dragging');
    yaw += dx * 0.011; spin = spin * 0.5 + (dx * 0.011 / dt) * 500; drag.x = e.clientX; drag.t = e.timeStamp; kick();
  });
  const up = (e) => { if (!drag) return; const g = drag; drag = null; host.classList.remove('is-dragging'); if (e.timeStamp - g.t > 90 || reducedMotion) spin = 0; spin = clamp(spin, -14, 14); if (g.moved < 6 && e.type === 'pointerup') onOpen?.(PROJECTS[now].id); kick(); };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
}
