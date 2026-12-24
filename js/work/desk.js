// Her desk: where the street walk ends. She walks in from the left, sets her chai down and waves;
// the camera rises over the desk to the work book, which opens onto its contents page.
// The whole stage renders only when something changes: scroll, the pointer, or a page in motion.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createWalker } from '../walker.js';
import { createBook, PW } from './book.js';
import { loadFonts, SPREADS, CHAPTERS } from './pages.js';

const BOOK = new THREE.Vector3(0.6, 7.61, -1.5);  // where the spine lies on the desk
const GIRL_H = 15.2;                               // she is about 152 cm: not tall
const STRIDE = 68 * (GIRL_H / 104);                // one walk cycle, in scene units
const WALK = { from: -24, to: -5.7, z: 2.8 };

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------ the room, modelled in code */
function paint(g, hex, shadeTop = 1) {
  g = g.index ? g.toNonIndexed() : g;
  const c = new THREE.Color(hex);
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  const pos = g.attributes.position;
  let minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < n; i++) { minY = Math.min(minY, pos.getY(i)); maxY = Math.max(maxY, pos.getY(i)); }
  for (let i = 0; i < n; i++) {
    const k = shadeTop === 1 ? 1 : lerp(shadeTop, 1, (pos.getY(i) - minY) / Math.max(1e-6, maxY - minY));
    col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}
const tmp = new THREE.Object3D();
function place(g, x, y, z, rx = 0, ry = 0, rz = 0) {
  tmp.position.set(x, y, z); tmp.rotation.set(rx, ry, rz); tmp.updateMatrix();
  return g.applyMatrix4(tmp.matrix);
}
const box = (w, h, d, hex, x, y, z, ry = 0, rz = 0, shade = 1) => place(paint(new THREE.BoxGeometry(w, h, d), hex, shade), x, y, z, 0, ry, rz);
const cyl = (rt, rb, h, seg, hex, x, y, z, rx = 0, ry = 0, rz = 0) => place(paint(new THREE.CylinderGeometry(rt, rb, h, seg), hex), x, y, z, rx, ry, rz);

function buildRoom() {
  const P = [];
  // floor: planks running across, a shade apart
  for (let i = 0; i < 12; i++) P.push(box(90, 0.2, 2.2, i % 2 ? '#E3D1B0' : '#DDCAA7', 0, -0.1, -5.9 + i * 2.2 + 1.1));
  // back wall, skirting
  P.push(box(90, 50, 0.4, '#F4ECD6', 0, 25, -6.2));
  P.push(box(90, 0.9, 0.3, '#E8DBBC', 0, 0.45, -5.9));
  // the window, with the street she just walked through outside it
  const wx = 8, wy = 17.6, ww = 9.6, wh = 8.4;
  const sky = paint(new THREE.BoxGeometry(ww, wh, 0.1), '#DCE9EE');
  { const pos = sky.attributes.position, col = sky.attributes.color, a = new THREE.Color('#EEF1E6'), b = new THREE.Color('#CFE1EA');
    for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) + wh / 2) / wh; const c = a.clone().lerp(b, t); col.setXYZ(i, c.r, c.g, c.b); } }
  P.push(place(sky, wx, wy, -5.98));
  const sk = [[-4.1, 2.6, '#D7CCB6'], [-3.2, 4.2, '#CDBFA6'], [-2.0, 3.1, '#E0D5C0'], [-0.9, 5.3, '#C9BCA3'], [0.3, 2.4, '#DCD0BA'], [1.3, 3.8, '#CFC2AA'], [2.5, 2.9, '#D9CEB8'], [3.6, 4.6, '#C7B99F']];
  for (const [dx, h, c] of sk) P.push(box(1.15, h, 0.05, c, wx + dx, wy - wh / 2 + h / 2, -5.92));
  for (const [dx, h] of [[-0.9, 5.3], [3.6, 4.6]]) for (let r = 0; r < 3; r++) P.push(box(0.22, 0.22, 0.02, '#F3D59A', wx + dx - 0.25 + (r % 2) * 0.5, wy - wh / 2 + h - 0.8 - r * 1.0, -5.89));
  const fr = '#FBF7EE';
  P.push(box(ww + 0.7, 0.35, 0.3, fr, wx, wy + wh / 2 + 0.17, -5.85), box(ww + 0.7, 0.35, 0.3, fr, wx, wy - wh / 2 - 0.17, -5.85));
  P.push(box(0.35, wh, 0.3, fr, wx - ww / 2 - 0.17, wy, -5.85), box(0.35, wh, 0.3, fr, wx + ww / 2 + 0.17, wy, -5.85));
  P.push(box(0.22, wh, 0.2, fr, wx, wy, -5.86), box(ww, 0.22, 0.2, fr, wx, wy + 0.6, -5.86));
  P.push(box(ww + 1.4, 0.35, 0.9, '#F1E8D3', wx, wy - wh / 2 - 0.5, -5.55));
  // a memory board: cork, pinned cards
  const cy0 = 11.2, dy = cy0 - 13.6;
  P.push(box(7.4, 4.8, 0.25, '#C59D6B', -11.5, cy0, -5.95), box(6.9, 4.3, 0.12, '#D9BC8F', -11.5, cy0, -5.8));
  const cards = [[-13.6, 14.5 + dy, 1.5, 1.1, '#FFFEFA', 0.06], [-11.9, 14.8 + dy, 1.3, 1.3, '#F9CB80', -0.05], [-10.1, 14.4 + dy, 1.6, 1.0, '#E6EDDF', 0.04], [-12.9, 12.6 + dy, 1.4, 1.0, '#E2E8EF', -0.03], [-10.9, 12.5 + dy, 1.8, 1.2, '#FFFEFA', 0.05], [-9.3, 12.9 + dy, 0.9, 0.9, '#FBEBCB', -0.08]];
  for (const [x, y, w, h, c, r] of cards) { P.push(box(w, h, 0.04, c, x, y, -5.72, 0, r)); P.push(cyl(0.09, 0.09, 0.12, 8, '#C77E0A', x, y + h / 2 - 0.18, -5.66, Math.PI / 2)); }
  // the desk: oak top, legs, a drawer unit
  const oak = '#C9A47E', oakD = '#B48B62', oakM = '#BF976D';
  P.push(box(15, 0.42, 7, oak, 0, 7.39, -1.7), box(15, 0.42, 0.06, oakD, 0, 7.39, 1.83));
  for (const [x, z] of [[-7.05, 1.4], [-7.05, -4.8], [7.05, 1.4], [7.05, -4.8]]) P.push(box(0.45, 7.18, 0.45, oakD, x, 3.59, z, 0, 0, 0.86));
  P.push(box(14.2, 0.9, 0.3, oakM, 0, 6.73, 1.5));
  P.push(box(3.9, 4.6, 6.2, oakM, 4.6, 4.88, -1.7, 0, 0, 0.9));
  for (let i = 0; i < 3; i++) { P.push(box(3.6, 1.35, 0.06, '#C99D70', 4.6, 6.3 - i * 1.5, 1.42)); P.push(box(0.9, 0.12, 0.12, '#2E2924', 4.6, 6.35 - i * 1.5, 1.48)); }
  // the chair, pulled out to the right
  const ch = '#C49668';
  P.push(box(4, 0.45, 4, '#E9DBBA', 10.6, 4.7, -0.6), box(4.1, 0.25, 4.1, ch, 10.6, 4.38, -0.6));
  for (const [x, z] of [[9.0, 1.0], [9.0, -2.2], [12.2, 1.0], [12.2, -2.2]]) P.push(box(0.35, 4.3, 0.35, ch, x, 2.15, z));
  P.push(box(0.35, 5.2, 4, ch, 12.6, 7.4, -0.6), box(0.2, 2.2, 3.6, '#E9DBBA', 12.4, 8.2, -0.6));
  // a pot plant at the back of the desk
  P.push(cyl(0.78, 0.62, 1.35, 14, '#EFE4CC', 2.3, 8.28, -4.5), cyl(0.8, 0.8, 0.16, 14, '#2E2924', 2.3, 8.55, -4.5));
  const leaf = (x, y, z, rx, rz, s, c) => P.push(place(paint(new THREE.IcosahedronGeometry(0.42 * s, 0).scale(0.55, 1.9, 0.3), c), x, y, z, rx, 0, rz));
  leaf(2.3, 10.1, -4.5, 0, 0, 1.1, '#7FA06E'); leaf(1.8, 9.8, -4.4, 0.2, 0.5, 1, '#8FB07F'); leaf(2.8, 9.8, -4.6, -0.2, -0.55, 1, '#86A877');
  leaf(2.1, 9.6, -4.0, 0.6, 0.25, 0.9, '#9BBA8A'); leaf(2.6, 9.7, -5.0, -0.6, -0.2, 0.9, '#7FA06E');
  // the lamp: base, two arms, an amber shade over the book
  const ink = '#2E2924';
  P.push(cyl(0.75, 0.85, 0.24, 18, ink, 5.6, 7.72, -4.0));
  const arm = (a, b) => {
    const v = new THREE.Vector3().subVectors(b, a); const len = v.length();
    const g = paint(new THREE.CylinderGeometry(0.09, 0.09, len, 8), ink);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    P.push(g);
  };
  const j0 = new THREE.Vector3(5.6, 7.8, -4.0), j1 = new THREE.Vector3(5.0, 12.2, -4.6), j2 = new THREE.Vector3(3.3, 12.4, -2.6);
  arm(j0, j1); arm(j1, j2);
  P.push(place(paint(new THREE.SphereGeometry(0.2, 8, 6), ink), j1.x, j1.y, j1.z));
  const shade = paint(new THREE.ConeGeometry(1.05, 1.5, 20, 1, true), '#F3B44A');
  shade.applyMatrix4(new THREE.Matrix4().makeRotationZ(-0.42)); shade.translate(j2.x - 0.3, j2.y - 0.66, j2.z);
  P.push(shade);
  // a pencil and two sticky notes
  const pencil = paint(new THREE.CylinderGeometry(0.075, 0.075, 2.3, 6), '#F3B44A');
  pencil.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI / 2)); pencil.applyMatrix4(new THREE.Matrix4().makeRotationY(0.5)); pencil.translate(5.3, 7.68, 0.9);
  const tip = paint(new THREE.ConeGeometry(0.075, 0.32, 6), '#E8D2A6');
  tip.applyMatrix4(new THREE.Matrix4().makeRotationZ(-Math.PI / 2)); tip.translate(1.31, 0, 0); tip.applyMatrix4(new THREE.Matrix4().makeRotationY(0.5)); tip.translate(5.3, 7.68, 0.9);
  P.push(pencil, tip);
  P.push(box(0.95, 0.02, 0.95, '#F9CB80', 5.4, 7.61, -1.1, 0.32), box(0.95, 0.02, 0.95, '#FBEBCB', 5.55, 7.63, -0.95, 0.12));
  return mergeGeometries(P);
}

function buildChai() {
  // cutting chai in a glass
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.33, 0.95, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xf1ebdf, roughness: 0.35, side: THREE.DoubleSide }));
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.33, 0.7, 16), new THREE.MeshStandardMaterial({ color: 0xd9995a, roughness: 0.6 }));
  tea.position.y = -0.11;
  glass.castShadow = true;
  g.add(glass, tea);
  return g;
}

/* her figure, waving, painted into an image for the book's intro page and its foil cover */
function walkerImage() {
  return new Promise((resolve) => {
    const host = document.createElement('div');
    const w = createWalker(host);
    w.draw(0.32, 'wave');
    w.svg.setAttribute('width', '230'); w.svg.setAttribute('height', '369');
    const xml = new XMLSerializer().serializeToString(w.svg);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  });
}

/* ------------------------------------------------ the stage */
export async function createDesk(root, { reducedMotion = false, lowPower = false } = {}) {
  const stage = root.querySelector('.desk-stage');
  const canvas = stage.querySelector('canvas');
  const host = stage.querySelector('[data-desk-walker]');
  const ui = {
    open: root.querySelector('[data-open]'), close: root.querySelector('[data-close]'),
    contents: root.querySelector('[data-contents]'), prev: root.querySelector('[data-prev]'), next: root.querySelector('[data-next]'),
    folio: root.querySelector('[data-folio]'), links: root.querySelector('[data-links]'),
  };
  const coarse = matchMedia('(pointer: coarse)').matches;

  // without a GPU (software rendering, or data saver) the stage draws smaller and less often, so the page still scrolls freely
  // ?capture is for frame-exact recordings only: it keeps the drawing buffer between frames
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]capture\b/.test(location.search) });
  renderer.setPixelRatio(lowPower ? 0.6 : Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0xf4ecd6);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.5, 300);
  scene.add(new THREE.HemisphereLight(0xfff8ec, 0xd8c8aa, 2.25));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.1);
  sun.position.set(14, 30, 8); sun.target.position.set(0, 7, -1.5);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 5, far: 60 });
  scene.add(sun, sun.target);
  const lamp = new THREE.PointLight(0xffc56e, 7, 12, 2);
  lamp.position.set(2.9, 11.4, -2.4);
  scene.add(lamp);

  const room = new THREE.Mesh(buildRoom(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, flatShading: true }));
  room.receiveShadow = true; room.castShadow = true;
  room.matrixAutoUpdate = false; room.updateMatrix();
  scene.add(room);

  const chai = buildChai();
  chai.position.set(WALK.to + 2.75, 8.08, 1.25); // where her hand sets it down
  chai.visible = false;
  scene.add(chai);

  await loadFonts();
  const walkerImg = await walkerImage();
  let stateCache = null;
  const book = createBook({
    anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()), coarse, walkerImg,
    onChange: (s) => { stateCache = s; syncUi(s); request(); },
    onTexture: () => request(),
  });
  if (reducedMotion) book.flip(0.2);
  book.group.position.copy(BOOK);
  book.group.userData.baseX = BOOK.x;
  book.group.rotation.y = -0.05;
  scene.add(book.group);

  const walker = createWalker(host, { label: 'Tamanna walking to her desk' });

  /* ---------------- camera framing */
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  function fit(center, w, h, elev, azim) {
    const dist = Math.max(h / (2 * tanH), w / (camera.aspect * 2 * tanH));
    const e = THREE.MathUtils.degToRad(elev), a = THREE.MathUtils.degToRad(azim);
    return {
      target: center.clone(),
      pos: center.clone().add(new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(dist)),
    };
  }
  let narrow = false;
  let focus = 'left'; // on narrow screens the open book is read one page at a time
  let views = {};
  function frameViews() {
    narrow = camera.aspect < 0.82;
    views.side = narrow ? fit(new THREE.Vector3(-3, 15.5, -2), 21, 36, 5, 0) : fit(new THREE.Vector3(-1, 12, -2), 40, 27, 5, 0);
    views.sideIn = narrow ? fit(new THREE.Vector3(-2.5, 14.5, -2), 19, 32, 8, 0) : fit(new THREE.Vector3(-0.5, 11.2, -2), 35, 23.5, 8, 0);
    views.closed = narrow ? fit(new THREE.Vector3(BOOK.x + 0.1, 7.7, BOOK.z - 2.4), 7.2, 13, 54, -8) : fit(new THREE.Vector3(BOOK.x - 1.3, 7.7, BOOK.z + 0.3), 13.5, 8.2, 54, -8);
    const px = narrow ? (focus === 'left' ? BOOK.x - PW / 2 : BOOK.x + PW / 2) : BOOK.x;
    views.open = fit(new THREE.Vector3(px, 7.75, BOOK.z + 0.06), narrow ? PW + 0.4 : 2 * PW + 0.55, narrow ? 3.1 : 3.0, 72, -3);
  }

  /* ---------------- scroll: how far into the scene you are */
  const track = root.querySelector('.desk-track');
  let p = reducedMotion ? 1 : 0;
  function readScroll() {
    if (reducedMotion) return 1;
    const r = track.getBoundingClientRect();
    const span = r.height - innerHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
  }

  /* ---------------- per-frame */
  let pS = p;                 // the scroll position the scene follows, eased so wheel steps glide
  let openK = 0;              // 0 = looking at the closed book, 1 = reading
  let lean = new THREE.Vector2(), leanTo = new THREE.Vector2();
  let last = performance.now();
  const camPos = new THREE.Vector3(), camTarget = new THREE.Vector3();
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  let shadowsDirty = true;
  // story beats, as fractions of the pinned scroll
  const BEAT = { walkFrom: 0.04, walkTo: 0.45, fadeFrom: 0.6, fadeTo: 0.7, riseFrom: 0.62, riseTo: 0.82, ready: 0.8 };
  // after her one wave the camera moves on to the book by itself; scrolling back into the walk undoes it
  let autoK = 0, autoTo = 0;

  function placeCamera() {
    // scroll path: side view while she walks in; then up over the desk to the book, by scroll or after her wave
    const k1 = smooth(0.0, BEAT.walkTo + 0.1, pS);
    const k2 = Math.max(smooth(BEAT.riseFrom, BEAT.riseTo, pS), ease(autoK));
    camPos.lerpVectors(views.side.pos, views.sideIn.pos, k1); camTarget.lerpVectors(views.side.target, views.sideIn.target, k1);
    camPos.lerp(views.closed.pos, k2); camTarget.lerp(views.closed.target, k2);
    const o = ease(openK);
    camPos.lerp(views.open.pos, o); camTarget.lerp(views.open.target, o);
    // the view leans a touch toward the pointer once you are at the desk
    const lk = Math.max(k2, o) * (coarse ? 0 : 1);
    v1.set(lean.x * 0.55, lean.y * 0.35, 0).multiplyScalar(lk * (1 - o * 0.55));
    camera.position.copy(camPos).add(v1);
    v2.set(lean.x * 0.18, lean.y * 0.1, 0).multiplyScalar(lk);
    camera.lookAt(v2.add(camTarget));
    camera.updateMatrixWorld();
  }
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

  /* ---------------- her: walks at her own pace toward where the scroll points, then a small routine */
  const girl = { x: WALK.from, v: 0, dir: 1, face: 1, phase: 0, holding: true, placed: false, seq: -1, drop: 0 };
  // after she arrives: [ends at, pose] on her own clock; the chai leaves her hand at RELEASE,
  // she waves once, and the camera moves on to the book at MOVE_ON
  const WAVE = [1.15, 2.35];
  const ROUTINE = [[0.2, 'idle'], [0.95, 'reach'], [WAVE[0], 'idle'], [WAVE[1], 'wave'], [Infinity, 'look']];
  const RELEASE = 0.72, MOVE_ON = 2.6;
  function setChai(on) {
    chai.visible = on;
    girl.drop = on && !reducedMotion ? 1 : 0;
    shadowsDirty = true; dirty = true;
  }
  const proj = new THREE.Vector3();
  function girlStep(dt) {
    const target = lerp(WALK.from, WALK.to, Math.min(1, Math.max(0, (pS - BEAT.walkFrom) / (BEAT.walkTo - BEAT.walkFrom))));
    const dx = target - girl.x;
    // accelerate toward a speed that closes the gap: a stroll, or a brisk walk if you scrolled far ahead
    const vmax = Math.abs(dx) > 7 ? 16 : 9.5;
    const want = Math.abs(dx) < 0.01 ? 0 : Math.sign(dx) * Math.min(vmax, Math.abs(dx) * 3);
    girl.v += (want - girl.v) * Math.min(1, dt * 6);
    let nx = girl.x + girl.v * dt;
    if ((target - nx) * dx < 0) { nx = target; girl.v = 0; } // never overshoot the mark
    girl.phase += Math.abs(nx - girl.x) / STRIDE;               // feet follow the ground covered: no sliding
    girl.x = nx;
    if (Math.abs(girl.v) > 0.4) girl.dir = Math.sign(girl.v);
    girl.face += (girl.dir - girl.face) * Math.min(1, dt * 14);  // she turns round, rather than flipping
    const walking = Math.abs(girl.v) > 0.35;
    const arrived = !walking && Math.abs(girl.x - WALK.to) < 0.05;
    // offstage again: she takes her chai with her
    if (girl.placed && girl.x < WALK.from + 2.5) { girl.placed = false; girl.holding = true; setChai(false); }
    let pose = 'idle';
    if (walking) { pose = 'walk'; if (girl.seq >= 0 && girl.holding) girl.seq = -1; }
    else if (arrived) {
      if (!girl.placed && girl.seq < 0) girl.seq = 0;
      if (girl.seq >= 0) {
        girl.seq += dt;
        if (girl.holding && girl.seq > RELEASE) { girl.holding = false; girl.placed = true; setChai(true); }
        pose = ROUTINE.find(([endT]) => girl.seq < endT)[1];
        if (girl.seq > MOVE_ON) autoTo = 1;
      } else { pose = 'look'; if (girl.placed) autoTo = 1; }
    }
    if (pS < BEAT.walkTo - 0.04) autoTo = 0;
    // once the camera has moved on, the chai is on the desk however fast you scrolled
    if (pS > BEAT.riseFrom + 0.02 && !girl.placed) { girl.placed = true; girl.holding = false; setChai(true); }
    if (girl.drop > 0) { girl.drop = Math.max(0, girl.drop - dt / 0.22); chai.position.y = 8.08 + 0.35 * girl.drop * girl.drop; shadowsDirty = true; dirty = true; }
    walker.draw(girl.phase, pose, { holding: girl.holding, dt, t: pose === 'wave' ? girl.seq - WAVE[0] : undefined });

    const fade = (1 - Math.max(smooth(BEAT.fadeFrom, BEAT.fadeTo, pS), smooth(0.02, 0.35, autoK))) * (1 - ease(openK));
    if (fade <= 0.001 || reducedMotion) { if (host.style.opacity !== '0') host.style.opacity = '0'; return girl.drop > 0; }
    // size and place her from two projected points: her feet and the top of her head
    proj.set(girl.x, 0, WALK.z).project(camera);
    const fx = (proj.x + 1) / 2 * W, fy = (1 - proj.y) / 2 * H;
    proj.set(girl.x, GIRL_H, WALK.z).project(camera);
    const hy = (1 - proj.y) / 2 * H;
    const hPx = ((fy - hy) / 104) * 122, wPx = hPx * (76 / 122);
    const sx = Math.sign(girl.face || 1) * Math.max(0.08, Math.abs(girl.face));
    host.style.width = `${wPx.toFixed(1)}px`; host.style.height = `${hPx.toFixed(1)}px`;
    host.style.transform = `translate3d(${(fx - wPx * (34 / 76)).toFixed(1)}px, ${(fy - hPx * (116 / 122)).toFixed(1)}px, 0) scaleX(${sx.toFixed(3)})`;
    host.style.opacity = fade.toFixed(3);
    return true; // she breathes and blinks while she is on screen
  }

  /* ---------------- one loop: she moves every frame; the 3D scene redraws only when it changes */
  let raf = 0, visible = false, W = 1, H = 1, dirty = true, lastRender = 0;
  const camMem = new Float32Array(16);
  function request(markDirty = true) { if (markDirty) dirty = true; if (!raf && visible) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    let busy = false;
    const ds = p - pS;
    if (Math.abs(ds) > 2e-4) { pS += ds * (1 - Math.exp(-dt * 7)); busy = true; } else pS = p;
    const target = book.state().open ? 1 : 0;
    if (Math.abs(openK - target) > 1e-4) {
      openK = Math.min(1, Math.max(0, openK + Math.sign(target - openK) * dt / (reducedMotion ? 0.25 : 1.1)));
      busy = true;
    }
    lean.lerp(leanTo, Math.min(1, dt * 6));
    if (lean.distanceTo(leanTo) > 0.002) busy = true;
    if (Math.abs(autoK - autoTo) > 1e-4) {
      autoK = Math.min(1, Math.max(0, autoK + Math.sign(autoTo - autoK) * dt / (reducedMotion ? 0.2 : 1.7)));
      busy = true;
    }
    if (book.update(dt)) { busy = true; dirty = true; }
    if (book.theta > -Math.PI + 1e-3 && book.theta < -1e-3) shadowsDirty = true;
    placeCamera();
    const e = camera.matrixWorld.elements;
    for (let i = 0; i < 16; i++) if (Math.abs(e[i] - camMem[i]) > 1e-6) { dirty = true; camMem.set(e); break; }
    if (girlStep(dt)) busy = true;
    stage.classList.toggle('is-ready', p > BEAT.ready || autoK > 0.9 || target === 1);
    stage.classList.toggle('is-open', target === 1);
    stage.classList.toggle('is-early', p < 0.06 && target === 0);
    // without a GPU the scene redraws at most ten times a second; her figure still moves every frame
    if (dirty && (!lowPower || now - lastRender > 100)) {
      if (shadowsDirty && renderer.shadowMap.enabled) { renderer.shadowMap.needsUpdate = true; shadowsDirty = false; }
      renderer.render(scene, camera);
      lastRender = now; dirty = false;
    }
    if (busy || dirty) request(false);
  }
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / Math.max(1, H); camera.updateProjectionMatrix();
    frameViews();
    shadowsDirty = true;
    request();
  }
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible) { last = performance.now(); request(); }
  }).observe(stage);
  addEventListener('scroll', () => {
    const np = readScroll();
    if (np !== p) {
      p = np;
      if (p < BEAT.walkTo - 0.04 && book.state().open) book.close(); // scrolling back into the walk closes the book
      request(false);
    }
  }, { passive: true });

  /* ---------------- pointer: hover, lean, press, drag */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function toRay(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.ray;
  }
  const atDesk = () => p > BEAT.ready - 0.06 || autoK > 0.8 || book.state().open;
  canvas.addEventListener('pointermove', (e) => {
    const r = toRay(e);
    if (e.pointerType === 'mouse') leanTo.set(ndc.x, ndc.y);
    if (!atDesk()) { canvas.style.cursor = ''; return; }
    if (book.dragging) book.move(r, e.clientX, e.clientY);
    canvas.style.cursor = book.hover(r) || '';
    request();
  });
  canvas.addEventListener('pointerleave', () => { leanTo.set(0, 0); book.hover(null); canvas.style.cursor = ''; request(); });
  canvas.addEventListener('pointerdown', (e) => {
    if (!atDesk() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (book.down(toRay(e), e.clientX, e.clientY)) { canvas.setPointerCapture(e.pointerId); request(); }
  });
  canvas.addEventListener('pointerup', (e) => {
    const res = book.up(toRay(e), e.clientX, e.clientY);
    if (res && res.tap) tap(res.tap, e);
    request();
  });
  canvas.addEventListener('pointercancel', (e) => { book.up(toRay(e), e.clientX, e.clientY, true); request(); });

  function tap(r, e) {
    const s = book.state();
    if (!s.open) { if (r.kind === 'cover') book.open(); return; }
    if (narrow) {
      // phones read one page at a time: a tap on the right of the screen moves on
      const right = e.clientX > stage.getBoundingClientRect().left + W / 2;
      if (r.kind === 'line') { book.act(r); return; }
      turnNarrow(right ? 1 : -1);
      return;
    }
    book.act(r);
  }
  function turnNarrow(dir) {
    const s = book.state();
    if (dir > 0) { if (focus === 'left') setFocus('right'); else if (s.spread < s.count - 1) book.next(); }
    else { if (focus === 'right') setFocus('left'); else if (s.spread > 0) { book.prev(); } }
  }
  function setFocus(f) { focus = f; frameViews(); request(); }

  /* ---------------- buttons and keys */
  ui.open.addEventListener('click', () => { book.open(); request(); });
  ui.close.addEventListener('click', () => { book.close(); request(); });
  ui.contents.addEventListener('click', () => { book.goTo(0); if (narrow) setFocus('left'); request(); });
  ui.next.addEventListener('click', () => { narrow ? turnNarrow(1) : book.next(); request(); });
  ui.prev.addEventListener('click', () => { narrow ? turnNarrow(-1) : book.prev(); request(); });
  let inView = false;
  new IntersectionObserver(([e]) => { inView = e.intersectionRatio > 0.55; }, { threshold: [0, 0.55, 1] }).observe(stage);
  addEventListener('keydown', (e) => {
    if (!inView || !book.state().open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (/input|textarea|select/i.test(document.activeElement?.tagName || '')) return;
    if (e.key === 'ArrowRight') { narrow ? turnNarrow(1) : book.next(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { narrow ? turnNarrow(-1) : book.prev(); e.preventDefault(); }
    else if (e.key === 'Escape') { book.close(); ui.open.focus(); }
    else if (e.key === 'Home') { book.goTo(0); }
    request();
  });

  function syncUi(s) {
    const item = s.item;
    if (narrow && s.open) { focus = 'left'; frameViews(); }
    if (!item || item.kind === 'opening') ui.folio.textContent = 'The first pages';
    else if (item.kind === 'end') ui.folio.textContent = 'The last page';
    else ui.folio.textContent = `${item.title}, ${CHAPTERS[item.ch]}`;
    ui.prev.disabled = s.spread === 0;
    ui.next.disabled = s.spread === s.count - 1;
    ui.links.replaceChildren(...(item && item.links ? item.links : item && item.kind === 'end' ? [['Email me', 'mailto:tamannaarora9313@gmail.com']] : []).map(([label, href]) => {
      const a = document.createElement('a');
      a.className = 'book-link'; a.href = href; a.textContent = label;
      if (href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
      return a;
    }));
    if (s.open && document.activeElement === ui.open) ui.close.focus();
  }
  syncUi(book.state());

  frameViews();
  resize();
  p = readScroll();
  pS = p; // arriving mid-scene: start where the page already is
  try { await renderer.compileAsync(scene, camera); } catch { /* compiles on first frame instead */ }
  root.classList.add('is-on');
  request();
  return { book, renderer, scene, camera };
}
