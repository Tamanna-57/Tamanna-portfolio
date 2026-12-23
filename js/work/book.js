// The work book: a hardcover lying on the desk. Its cover swings open on the spine, its pages
// curl as they turn (a vertex shader bends each sheet around the spine), and the contents page
// jumps to any project. Everything here is drawn in code; page faces are canvases from pages.js.
import * as THREE from 'three';
import { paintPage, SPREADS, PAGE_W, PAGE_H, loadImage } from './pages.js';

export const PW = 3.0;          // one page, scene units (30 x 22.5 cm)
export const PH = 2.25;
const CT = 0.045;               // board thickness
const T = 0.2;                  // the page block
const CM = 0.09;                // how far the boards overhang the pages
const EPS = 0.0025;
const PIVOT = CT + T / 2 + EPS; // the hinge sits half a block up, so the closed cover lands on the pages
const SHEETS = SPREADS.length - 1;
let FLIP_S = 0.78;              // seconds for one page turn (shorter under reduced motion)

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/* ------------------------------------------------ the page shader: one sheet, bent around the spine */
const VERT = /* glsl */ `
uniform float uT;      // 0 = lying right, 1 = lying left
uniform float uCurl;   // how much the sheet bows while it turns
uniform float uSkew;   // the near corner leads: a peel
uniform float uLift;
uniform float uPW;
uniform float uPH;
varying vec2 vUv;
varying vec3 vPos;
varying float vX;
const float PI = 3.141592653589793;
void main() {
  vUv = uv;
  float s = position.x;
  float zn = 0.5 + position.z / uPH;
  float t = clamp(uT + uSkew * (zn - 0.5), 0.0, 1.0);
  float kw = uCurl * sin(PI * t);
  float k = kw / uPW;
  float a0 = PI * t - kw * 0.5;
  vec3 p = position;
  if (abs(k) < 1e-4) { p.x = s * cos(a0); p.y = s * sin(a0); }
  else { p.x = (sin(a0 + k * s) - sin(a0)) / k; p.y = (cos(a0) - cos(a0 + k * s)) / k; }
  p.y += uLift + 0.035 * sin(PI * t);
  vX = p.x;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const FRAG = /* glsl */ `
uniform sampler2D uFront;
uniform sampler2D uBack;
uniform vec3 uLight;
uniform float uShadow;   // a turning sheet's shadow on a resting page
uniform float uEdge;     // ... reaching this far from the spine
uniform float uPW;
varying vec2 vUv;
varying vec3 vPos;
varying float vX;
void main() {
  vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
  vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
  vec3 col = gl_FrontFacing ? texture(uFront, uv).rgb : texture(uBack, uv).rgb;
  float d = clamp(dot(n, normalize(uLight)), 0.0, 1.0);
  float shade = 0.8 + 0.24 * d;
  shade *= mix(0.82, 1.0, smoothstep(0.0, 0.2, vUv.x));          // the gutter
  shade *= mix(0.97, 1.0, smoothstep(0.0, 0.06, 1.0 - vUv.x));   // a hint of the page edge
  float ax = abs(vX);
  shade *= 1.0 - uShadow * (1.0 - smoothstep(uEdge - 0.6, uEdge + 0.25, ax)) * (0.55 + 0.45 * (1.0 - ax / uPW));
  gl_FragColor = vec4(col * shade, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function sheetGeometry() {
  const g = new THREE.PlaneGeometry(PW, PH, 36, 10);
  g.rotateX(-Math.PI / 2);
  g.translate(PW / 2, 0, 0);
  return g;
}

export function createBook({ anisotropy = 4, coarse = false, walkerImg = null, onChange = () => {}, onTexture = () => {} } = {}) {
  const group = new THREE.Group();
  group.name = 'work-book';
  const geo = sheetGeometry();
  const light = new THREE.Vector3(-0.45, 1, 0.4).normalize();

  /* ---------------- page faces: painted on demand, a few kept in memory */
  const scale = coarse ? 0.75 : 1;
  const cache = new Map(); // pageNo -> { tex, info, used }
  let clock = 0;
  const blank = (() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 4;
    const x = c.getContext('2d'); x.fillStyle = '#FBF7E6'; x.fillRect(0, 0, 4, 4);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  function page(no) {
    if (no < 0 || no >= SPREADS.length * 2) return { tex: blank, info: {} };
    let e = cache.get(no);
    if (!e) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(PAGE_W * scale); canvas.height = Math.round(PAGE_H * scale);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = anisotropy;
      e = { tex, info: {}, ready: false };
      cache.set(no, e);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FBF7E6'; ctx.fillRect(0, 0, canvas.width, canvas.height); // plain paper until the page is painted
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      paintPage(no, canvas, { walker: walkerImg, coarse }).then((info) => {
        e.info = info; e.ready = true; tex.needsUpdate = true; onTexture();
      });
      trim();
    }
    e.used = ++clock;
    return e;
  }
  function trim() {
    if (cache.size <= 10) return;
    const keep = new Set(neededPages());
    const old = [...cache.entries()].filter(([n]) => !keep.has(n)).sort((a, b) => a[1].used - b[1].used);
    while (cache.size > 10 && old.length) { const [n, e] = old.shift(); e.tex.dispose(); cache.delete(n); }
  }
  const L = (s) => s * 2;       // left page number of spread s
  const R = (s) => s * 2 + 1;   // right page number of spread s

  /* ---------------- materials */
  function pageMaterial() {
    return new THREE.ShaderMaterial({
      uniforms: {
        uT: { value: 0 }, uCurl: { value: 0 }, uSkew: { value: 0 }, uLift: { value: 0 },
        uPW: { value: PW }, uPH: { value: PH }, uFront: { value: blank }, uBack: { value: blank },
        uLight: { value: light }, uShadow: { value: 0 }, uEdge: { value: 0 },
      },
      vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
    });
  }
  const cloth = new THREE.MeshStandardMaterial({ color: 0x2e2924, roughness: 0.92, metalness: 0 });
  const endpaper = new THREE.MeshStandardMaterial({ color: 0xe6d9bb, roughness: 0.95 });
  const block = new THREE.MeshStandardMaterial({ color: 0xf1e8d2, roughness: 1 });
  const coverTex = makeCoverTexture(walkerImg, anisotropy);
  const coverFace = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.88 });

  /* ---------------- the book's parts */
  const BW = PW + CM, BH = PH + CM * 2;
  const board = new THREE.BoxGeometry(BW, CT, BH);
  // back board: under the right block
  const back = new THREE.Mesh(board, [cloth, cloth, endpaper, cloth, cloth, cloth]);
  back.position.set(BW / 2 - 0.02, CT / 2, 0);
  back.castShadow = true; back.receiveShadow = true;
  const rightBlock = new THREE.Mesh(new THREE.BoxGeometry(PW - 0.02, 1, PH - 0.02), block);
  rightBlock.castShadow = true; rightBlock.receiveShadow = true;
  const rightPage = new THREE.Mesh(geo, pageMaterial());
  rightPage.frustumCulled = false;
  group.add(back, rightBlock, rightPage);

  // the hinge: front board, left block and the left page turn together
  const flap = new THREE.Group();
  flap.position.set(0, PIVOT, 0);
  const front = new THREE.Mesh(board, [cloth, cloth, endpaper, coverFace, cloth, cloth]);
  front.position.set(-(BW / 2 - 0.02), CT / 2 - PIVOT, 0);
  front.castShadow = true; front.receiveShadow = true;
  const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(PW - 0.02, 1, PH - 0.02), block);
  leftBlock.castShadow = true; leftBlock.receiveShadow = true;
  const leftPage = new THREE.Mesh(geo, pageMaterial());
  leftPage.material.uniforms.uT.value = 1;
  leftPage.frustumCulled = false;
  flap.add(front, leftBlock, leftPage);
  group.add(flap);

  // the spine, seen while the book is closed or closing
  const spine = new THREE.Mesh(new THREE.BoxGeometry(CT, 2 * CT + T + 2 * EPS, BH), cloth);
  spine.position.set(-CT / 2 - 0.018, (2 * CT + T) / 2, 0);
  spine.castShadow = true;
  group.add(spine);

  // turning sheets: a small pool, enough for a quick riffle
  const pool = Array.from({ length: 4 }, () => {
    const m = new THREE.Mesh(geo, pageMaterial());
    m.frustumCulled = false; m.visible = false;
    group.add(m);
    return { mesh: m, busy: false };
  });

  /* ---------------- state */
  let spread = 0;          // the spread lying open
  let turned = 0;          // sheets on the left side (may run ahead of `spread` mid-riffle)
  let theta = -Math.PI;    // hinge angle: -PI closed, 0 open
  let thetaTo = -Math.PI;
  let flights = [];        // sheets in the air
  let queue = [];          // sheets waiting to start (a riffle)
  let peel = { t: 0, to: 0, dir: 0 };
  let drag = null;
  let photo = null;        // the live-site overlay

  function heights() {
    const f = SHEETS ? turned / SHEETS : 0;
    return { tl: Math.max(0.006, T * f), tr: Math.max(0.006, T * (1 - f)) };
  }
  function layout() {
    const { tl, tr } = heights();
    rightBlock.scale.y = tr; rightBlock.position.set(PW / 2, CT + tr / 2, 0);
    rightPage.material.uniforms.uLift.value = CT + tr + EPS;
    leftBlock.scale.y = tl; leftBlock.position.set(-PW / 2, CT + tl / 2 - PIVOT, 0);
    leftPage.material.uniforms.uLift.value = CT + tl + EPS - PIVOT;
  }
  function setFaces(leftNo, rightNo) {
    leftPage.material.uniforms.uBack.value = page(leftNo).tex;
    rightPage.material.uniforms.uFront.value = page(rightNo).tex;
  }
  function neededPages() {
    const s = spread;
    return [L(s), R(s), L(s + 1), R(s + 1), L(s - 1), R(s - 1)].filter((n) => n >= 0 && n < SPREADS.length * 2);
  }
  function warm() { neededPages().forEach(page); }

  /* ---------------- turning */
  function launch(sheet, forward, delay = 0, onLand = null) {
    queue.push({ sheet, forward, delay, onLand });
  }
  function startFlight(q) {
    const slot = pool.find((p) => !p.busy);
    if (!slot) return false;
    slot.busy = true;
    const u = slot.mesh.material.uniforms;
    u.uFront.value = page(R(q.sheet)).tex;      // the sheet's front is the right page of spread `sheet`
    u.uBack.value = page(L(q.sheet + 1)).tex;   // its back is the left page of the next spread
    u.uCurl.value = 1.05; u.uSkew.value = q.forward ? 0.1 : -0.1;
    u.uT.value = q.forward ? 0 : 1;
    slot.mesh.visible = true;
    flights.push({ slot, from: q.forward ? 0 : 1, to: q.forward ? 1 : 0, p: 0, q });
    return true;
  }
  function liftFor(t) {
    // a sheet leaves the top of one block and lands on the other
    const { tl, tr } = heights();
    return CT + EPS * 2 + tr + (tl - tr) * t;
  }

  let pending = null; // a turn asked for while the cover is still opening
  function goTo(target) {
    target = Math.max(0, Math.min(SPREADS.length - 1, target));
    if (thetaTo === 0 && theta < -0.01) { pending = target; return; }
    if (target === spread || theta < -0.01 || flights.length || queue.length || drag) return;
    const forward = target > spread;
    const n = Math.abs(target - spread);
    const from = spread;
    spread = target;
    // what lies under the riffle once it has passed
    if (forward) {
      rightPage.material.uniforms.uFront.value = page(R(target)).tex;
    } else {
      leftPage.material.uniforms.uBack.value = page(L(target)).tex;
    }
    const shown = Math.min(n, 4);
    for (let i = 0; i < shown; i++) {
      // sheets in the air: spread out across the jump, the last one exact
      const j = shown === 1 ? 0 : Math.round((i * (n - 1)) / (shown - 1));
      const sheet = forward ? from + j : from - 1 - j;
      const last = i === shown - 1;
      launch(sheet, forward, i * 0.11, () => {
        turned = forward ? from + j + 1 : from - 1 - j;
        if (last) turned = target;
        layout();
        if (forward) leftPage.material.uniforms.uBack.value = page(L(last ? target : sheet + 1)).tex;
        else rightPage.material.uniforms.uFront.value = page(R(last ? target : sheet)).tex;
      });
    }
    warm();
    onChange(state());
  }
  const next = () => goTo((pending ?? spread) + 1);
  const prev = () => goTo((pending ?? spread) - 1);

  /* ---------------- open and close */
  function open() { thetaTo = 0; warm(); onChange(state()); }
  function close() { thetaTo = -Math.PI; pending = null; clearPhoto(); onChange(state()); }
  const isOpen = () => thetaTo === 0;

  /* ---------------- the live-site photo: hover to scroll the captured site */
  const photoGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  function photoFor(s) {
    const sp = SPREADS[s];
    return sp && sp.kind === 'project' && sp.figure.type === 'site' ? sp.figure.tall : null;
  }
  function clearPhoto() {
    if (!photo) return;
    rightPage.remove(photo.mesh); photo.mesh.material.dispose(); photo.tex && photo.tex.dispose();
    photo = null;
  }
  function ensurePhoto() {
    const src = photoFor(spread);
    if (!src || coarse) { clearPhoto(); return null; }
    if (photo && photo.src === src) return photo;
    clearPhoto();
    const info = page(R(spread)).info.photo;
    if (!info) return null;
    const mat = new THREE.MeshBasicMaterial({ color: 0xeeeeee, transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(photoGeo, mat);
    mesh.scale.set((info.w / PAGE_W) * PW, 1, (info.h / PAGE_H) * PH);
    mesh.position.set((info.cx / PAGE_W) * PW, 0.002, -PH / 2 + (info.cy / PAGE_H) * PH);
    mesh.rotation.y = -info.rot;
    photo = { src, mesh, tex: null, scroll: 0, to: 0, alpha: 0, aim: 0, rep: 1 };
    loadImage(src).then((img) => {
      if (!img || !photo || photo.src !== src) return;
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter; tex.anisotropy = anisotropy;
      photo.rep = Math.min(1, (img.width * (info.h / info.w)) / img.height);
      tex.repeat.set(1, photo.rep); tex.offset.set(0, 1 - photo.rep);
      tex.needsUpdate = true;
      mat.map = tex; mat.needsUpdate = true; photo.tex = tex;
    });
    rightPage.add(mesh);
    return photo;
  }
  function overPhoto(lx, lz) {
    const info = page(R(spread)).info.photo;
    if (!info) return false;
    const px = (lx / PW) * PAGE_W, py = ((lz + PH / 2) / PH) * PAGE_H;
    const dx = px - info.cx, dy = py - info.cy;
    const c = Math.cos(-info.rot), s = Math.sin(-info.rot);
    const rx = dx * c - dy * s, ry = dx * s + dy * c;
    return Math.abs(rx) < info.w / 2 && Math.abs(ry) < info.h / 2;
  }

  /* ---------------- picking: rays meet the top of the book in its own space */
  const inv = new THREE.Matrix4();
  const lray = new THREE.Ray();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  function local(ray) {
    group.updateMatrixWorld();
    inv.copy(group.matrixWorld).invert();
    lray.copy(ray).applyMatrix4(inv);
    const { tl, tr } = heights();
    plane.constant = -(CT + (theta < -1.5 ? 2 * CT + T : Math.max(tl, tr)));
    return lray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null;
  }
  function region(ray) {
    const p = local(ray);
    if (!p || Math.abs(p.z) > PH / 2 + CM) return null;
    if (theta < -1.5) return p.x > -0.05 && p.x < BW + 0.05 ? { kind: 'cover', ...p } : null;
    if (theta < -0.01) return null;
    if (p.x >= 0 && p.x <= PW) return { kind: 'right', ...p };
    if (p.x < 0 && p.x >= -PW) {
      if (spread === 0) {
        const info = page(L(0)).info;
        const cx = ((p.x + PW) / PW) * PAGE_W, cy = ((p.z + PH / 2) / PH) * PAGE_H;
        const line = (info.hits || []).find((h) => cx >= h.x0 && cx <= h.x1 && cy >= h.y0 && cy <= h.y1);
        if (line) return { kind: 'line', spread: line.spread, ...p };
      }
      return { kind: 'left', ...p };
    }
    return null;
  }

  // hover: the corner you point at lifts a little; the photo scrolls the site
  function hover(ray) {
    if (drag) return 'grabbing';
    const r = ray ? region(ray) : null;
    let cursor = '';
    peel.to = 0;
    if (r && !flights.length && !queue.length) {
      if (r.kind === 'cover') cursor = 'pointer';
      if (r.kind === 'line') cursor = 'pointer';
      if (r.kind === 'right' && spread < SPREADS.length - 1) {
        cursor = 'pointer';
        if (r.x > PW * 0.74) { peel.to = 1; peel.dir = 1; cursor = 'grab'; }
      }
      if (r.kind === 'left' && spread > 0) {
        cursor = 'pointer';
        if (r.x < -PW * 0.74) { peel.to = 1; peel.dir = -1; cursor = 'grab'; }
      }
    }
    if (photo) photo.to = r && r.kind === 'right' && overPhoto(r.x, r.z) ? 1 : 0;
    return cursor;
  }

  // press: a drag turns the page under your hand; a tap turns it for you
  function down(ray, x, y) {
    const r = region(ray);
    if (!r) return false;
    drag = { r, x, y, t0: performance.now(), sheet: null, forward: r.kind === 'right', moved: false };
    return true;
  }
  function move(ray, x, y) {
    if (!drag) return;
    if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 7) return;
    const { r } = drag;
    if (!drag.moved) {
      drag.moved = true;
      const can = (r.kind === 'right' && spread < SPREADS.length - 1) || ((r.kind === 'left' || r.kind === 'line') && spread > 0);
      if (!can || flights.length || queue.length) { drag.dead = true; return; }
      drag.forward = r.kind === 'right';
      const sheet = drag.forward ? spread : spread - 1;
      const slot = pool.find((p) => !p.busy); if (!slot) { drag.dead = true; return; }
      slot.busy = true;
      const u = slot.mesh.material.uniforms;
      u.uFront.value = page(R(sheet)).tex; u.uBack.value = page(L(sheet + 1)).tex;
      u.uCurl.value = 1.05; u.uSkew.value = drag.forward ? 0.12 : -0.12;
      slot.mesh.visible = true;
      drag.slot = slot; drag.sheet = sheet;
      if (drag.forward) rightPage.material.uniforms.uFront.value = page(R(spread + 1)).tex;
      else leftPage.material.uniforms.uBack.value = page(L(spread - 1)).tex;
      peel.to = 0; peel.t = 0;
      if (photo) { photo.to = 0; photo.alpha = 0; }
    }
    if (drag.dead || !drag.slot) return;
    const p = local(ray);
    if (!p) return;
    const t = clamp01((PW - p.x) / (2 * PW));
    drag.t = drag.forward ? Math.max(0.02, t) : Math.min(0.98, t);
    drag.slot.mesh.material.uniforms.uT.value = drag.t;
    drag.slot.mesh.material.uniforms.uLift.value = liftFor(drag.t);
  }
  // a tap is handed back to the caller, which decides (phones read one page at a time)
  function act(r) {
    if (!r) return;
    if (r.kind === 'cover') open();
    else if (r.kind === 'line') goTo(r.spread);
    else if (r.kind === 'right') next();
    else if (r.kind === 'left') prev();
  }
  function up(ray, x, y, cancelled = false) {
    if (!drag) return null;
    const d = drag; drag = null;
    if (!d.moved) return cancelled ? null : { tap: d.r };
    if (d.dead || !d.slot) return null;
    const t = d.t ?? (d.forward ? 0 : 1);
    const quick = performance.now() - d.t0 < 260;
    const done = d.forward ? t > 0.3 || quick : t < 0.7 || quick;
    const to = d.forward ? (done ? 1 : 0) : (done ? 0 : 1);
    const target = done ? spread + (d.forward ? 1 : -1) : spread;
    const from = spread;
    flights.push({
      slot: d.slot, from: t, to, p: 0, dur: FLIP_S * 0.6 * Math.abs(to - t) + 0.12,
      q: {
        onLand() {
          if (done) {
            spread = target; turned = target; layout();
            setFaces(L(spread), R(spread));
            warm(); onChange(state());
          } else {
            setFaces(L(from), R(from));
          }
        },
      },
    });
  }

  /* ---------------- per-frame: returns true while anything still moves */
  function update(dt) {
    let busy = false;
    // the cover
    if (Math.abs(theta - thetaTo) > 1e-4) {
      const dir = Math.sign(thetaTo - theta);
      theta += dir * dt * (Math.PI / 0.95) * (0.35 + 0.65 * Math.sin(Math.min(Math.PI, Math.abs(theta) + 0.25)));
      if ((dir > 0 && theta > thetaTo) || (dir < 0 && theta < thetaTo)) theta = thetaTo;
      busy = true;
    }
    flap.rotation.z = theta;
    if (pending !== null && theta >= 0) { const t = pending; pending = null; goTo(t); busy = true; }
    const closed = -theta / Math.PI;
    group.position.x = group.userData.baseX - (PW / 2) * closed;
    spine.visible = closed > 0.35;
    rightPage.visible = closed < 0.999;
    // waiting sheets
    for (const q of queue) q.delay -= dt;
    while (queue.length && queue[0].delay <= 0) { if (!startFlight(queue[0])) break; queue.shift(); }
    if (queue.length) busy = true;
    // sheets in flight
    let shadow = 0, edge = 0;
    flights = flights.filter((f) => {
      f.p = Math.min(1, f.p + dt / (f.dur || FLIP_S));
      const t = f.from + (f.to - f.from) * ease(f.p);
      const u = f.slot.mesh.material.uniforms;
      u.uT.value = t; u.uLift.value = liftFor(t);
      shadow = Math.max(shadow, 0.3 * Math.sin(Math.PI * t)); edge = PW * Math.abs(Math.cos(Math.PI * t));
      if (f.p >= 1) {
        f.slot.mesh.visible = false; f.slot.busy = false;
        f.q.onLand && f.q.onLand();
        return false;
      }
      return true;
    });
    if (flights.length) busy = true;
    if (drag && drag.slot) {
      const t = drag.t ?? 0;
      shadow = Math.max(shadow, 0.3 * Math.sin(Math.PI * t)); edge = PW * Math.abs(Math.cos(Math.PI * t));
    }
    for (const m of [leftPage, rightPage]) { m.material.uniforms.uShadow.value = shadow; m.material.uniforms.uEdge.value = edge; }
    // the corner peel, using the first free sheet
    const peelSlot = pool[3];
    const can = !flights.length && !queue.length && !drag && theta > -0.01 && !peelSlot.busy;
    const goal = can ? peel.to : 0;
    peel.t += (goal - peel.t) * Math.min(1, dt * 10);
    if (Math.abs(goal - peel.t) > 0.002) busy = true;
    if (can && peel.t > 0.003) {
      const fwd = peel.dir > 0;
      const u = peelSlot.mesh.material.uniforms;
      const sheet = fwd ? spread : spread - 1;
      u.uFront.value = page(R(sheet)).tex; u.uBack.value = page(L(sheet + 1)).tex;
      u.uCurl.value = 0.9; u.uSkew.value = fwd ? 0.16 : -0.16;
      u.uT.value = fwd ? 0.05 * peel.t : 1 - 0.05 * peel.t;
      u.uLift.value = liftFor(fwd ? 0 : 1);
      peelSlot.mesh.visible = true;
      if (fwd) rightPage.material.uniforms.uFront.value = page(R(spread + 1)).tex;
      else leftPage.material.uniforms.uBack.value = page(L(spread - 1)).tex;
    } else if (!peelSlot.busy && peelSlot.mesh.visible) {
      peelSlot.mesh.visible = false;
      if (!flights.length && !queue.length && !drag) setFaces(L(spread), R(spread));
    }
    // the photo overlay
    const settled = theta > -0.01 && !flights.length && !queue.length && !drag && peel.t < 0.01;
    const ph = settled ? ensurePhoto() : photo;
    if (ph) {
      const want = settled && ph.to ? 1 : 0;
      ph.alpha += (want - ph.alpha) * Math.min(1, dt * 8);
      if (want) ph.scroll = Math.min(1, ph.scroll + dt * 0.075);
      else ph.scroll += (0 - ph.scroll) * Math.min(1, dt * 3);
      ph.mesh.position.y = rightPage.material.uniforms.uLift.value + 0.003; // the page is lifted in its shader, so match it
      ph.mesh.material.opacity = ph.tex ? ph.alpha : 0;
      ph.mesh.visible = ph.alpha > 0.01;
      if (ph.tex) ph.tex.offset.y = (1 - ph.rep) * (1 - ph.scroll);
      if (Math.abs(want - ph.alpha) > 0.005 || (want && ph.scroll < 1) || (!want && ph.scroll > 0.002)) busy = true;
      if (!settled && ph.alpha < 0.01) clearPhoto();
    }
    return busy;
  }

  function state() {
    return { open: isOpen(), spread, count: SPREADS.length, item: SPREADS[spread] };
  }

  layout();
  setFaces(L(0), R(0));
  group.userData.baseX = 0;

  return {
    group, update, open, close, next, prev, goTo, hover, down, move, up, act, state, warm, peek: region, flip: (s) => { FLIP_S = s; },
    get theta() { return theta; },
    get dragging() { return !!drag; },
    dispose() {
      cache.forEach((e) => e.tex.dispose()); clearPhoto(); coverTex.dispose(); geo.dispose(); board.dispose();
    },
  };
}

/* the cloth cover with its amber foil */
function makeCoverTexture(walkerImg, anisotropy) {
  const W = 1024, H = 784;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#2E2924'; x.fillRect(0, 0, W, H);
  // a faint cloth weave
  for (let y = 0; y < H; y += 3) { x.fillStyle = `rgba(255,240,210,${y % 6 ? 0.012 : 0.022})`; x.fillRect(0, y, W, 1); }
  for (let i = 0; i < W; i += 4) { x.fillStyle = 'rgba(0,0,0,0.03)'; x.fillRect(i, 0, 1, H); }
  const foil = '#E7AE4C';
  x.strokeStyle = foil; x.lineWidth = 3; x.strokeRect(54, 54, W - 108, H - 108);
  x.lineWidth = 1.5; x.strokeRect(68, 68, W - 136, H - 136);
  x.fillStyle = foil;
  x.font = '600 84px "General Sans", "Helvetica Neue", Arial, sans-serif';
  if ('letterSpacing' in x) x.letterSpacing = '-2px';
  x.fillText('The work book', 120, 250);
  x.font = '500 34px "General Sans", "Helvetica Neue", Arial, sans-serif';
  if ('letterSpacing' in x) x.letterSpacing = '0px';
  x.fillText('Tamanna Arora', 124, 306);
  x.font = '400 26px "General Sans", "Helvetica Neue", Arial, sans-serif';
  x.fillText('2024 to 2026', 124, 646);
  if (walkerImg) {
    // her silhouette, stamped in foil
    const s = document.createElement('canvas'); s.width = 230; s.height = 369;
    const sx = s.getContext('2d'); sx.drawImage(walkerImg, 0, 0, 230, 369);
    sx.globalCompositeOperation = 'source-in'; sx.fillStyle = foil; sx.fillRect(0, 0, 230, 369);
    x.globalAlpha = 0.95; x.drawImage(s, W - 330, H - 470, 200, 321); x.globalAlpha = 1;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anisotropy;
  t.center.set(0.5, 0.5); t.rotation = Math.PI; // the board's underside becomes the face once the cover closes over
  return t;
}
