// The journey street: a soft low-poly town in three.js that loops behind the walker.
// Each journey stop is a building with a name sign; the caption names the stop she is passing.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ---------------------------------------------------------------- palette (from the reference's street) */
const P = {
  butter: '#F2E3B6', butterR: '#E3CE9C', blush: '#E9CFC5', blushR: '#DDBCAE', sage: '#CBD5BE', sageR: '#B7C6A6',
  sky: '#C9D6DC', skyR: '#B3C5CE', cream: '#EFE9D2', creamR: '#E0D8BA', slate: '#6E675C', slateR: '#57534A', stone: '#D8CCB4',
  win: '#FDFAF0', sill: '#D9CDB2', door: '#D9A886', doorD: '#B98B6B', glass: '#DCE8EC',
  leaf: '#AFC79D', leaf2: '#C4D3AE', trunk: '#A08A6F', pole: '#6E675C', bulb: '#F2D98F', amber: '#F3B44A',
  red: '#E39A8E', green: '#A8C2A0', awnA: '#E9AFA0', awnB: '#A8C2A0', awnC: '#EFD08E', wheel: '#57534A', steel: '#C9CDD2',
};

/* ---------------------------------------------------------------- geometry helpers (all non-indexed, vertex-coloured) */
function paint(g, hex) {
  g = g.index ? g.toNonIndexed() : g;
  g.clearGroups();
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const box = (w, h, d, x, y, z, hex) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); return paint(g, hex); };
const cyl = (rt, rb, h, seg, x, y, z, hex) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y + h / 2, z); return paint(g, hex); };
const ball = (r, x, y, z, hex, detail = 1) => { const g = new THREE.IcosahedronGeometry(r, detail); g.translate(x, y, z); return paint(g, hex); };
function prism(pts, depth, x, y, z, hex) { // a 2D outline in x/y, pushed back along z, centred on z
  const s = new THREE.Shape(pts.map(([px, py]) => new THREE.Vector2(px, py)));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 });
  g.translate(x, y, z - depth / 2);
  return paint(g, hex);
}
function windows(out, x0, y0, cols, rows, gx, gy, w, h, zf) {
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    out.push(box(w, h, 1.4, x0 + c * gx, y0 + r * gy, zf + 0.3, P.win));
    out.push(box(w + 1.6, 1.2, 2.2, x0 + c * gx, y0 + r * gy - 1.1, zf + 0.5, P.sill));
  }
}
const door = (out, x, zf, w = 9, h = 15) => { out.push(box(w + 2, h + 1.5, 1.2, x, 0, zf + 0.2, P.doorD)); out.push(box(w, h, 1.6, x, 0, zf + 0.3, P.door)); };

/* ---------------------------------------------------------------- buildings and props; front faces sit on z = 0 */
function house(out, x, w, h, f, r, d = 40) {
  out.push(box(w, h, d, x, 0, -d / 2, f));
  out.push(prism([[-w / 2 - 4, 0], [w / 2 + 4, 0], [0, w * 0.42]], d + 6, x, h, -d / 2, r));
  windows(out, x - w / 4, h * 0.45, 2, 1, w / 2, 0, 8, 9, 0);
  door(out, x + w * 0.02, 0, 8, 14);
}
function block(out, x, w, h, f, r, floors, d = 46) {
  out.push(box(w, h, d, x, 0, -d / 2, f));
  out.push(box(w + 4, 4, d + 4, x, h, -d / 2, r));
  const cols = Math.max(2, Math.round(w / 22));
  windows(out, x - w / 2 + w / (cols * 2), 22, cols, floors, w / cols, (h - 30) / Math.max(1, floors - 1) || 18, 9, 10, 0);
  door(out, x, 0);
}
function tree(out, x, z, s = 1) {
  out.push(cyl(1.6 * s, 2 * s, 14 * s, 6, x, 0, z, P.trunk));
  out.push(ball(9 * s, x, 21 * s, z, P.leaf));
  out.push(ball(6.5 * s, x + 5 * s, 16 * s, z + 2, P.leaf2));
}
function lamp(out, x, z) {
  out.push(cyl(1, 1.3, 46, 6, x, 0, z, P.pole));
  out.push(box(9, 1.4, 1.4, x + 3.5, 45, z, P.pole));
  out.push(ball(2.6, x + 7.5, 42.5, z, P.bulb));
}
function trafficLight(out, x, z) {
  out.push(cyl(1, 1.2, 40, 6, x, 0, z, P.pole));
  out.push(box(6, 16, 5, x, 32, z, P.slate));
  out.push(ball(1.7, x, 44.2, z + 2.6, P.red, 0)); out.push(ball(1.7, x, 40, z + 2.6, P.amber, 0)); out.push(ball(1.7, x, 35.8, z + 2.6, P.green, 0));
}
function bench(out, x, z) { out.push(box(20, 1.6, 6, x, 6, z, P.door)); out.push(box(20, 6, 1.4, x, 8, z - 3, P.door)); out.push(box(1.6, 6, 5, x - 8, 0, z, P.pole)); out.push(box(1.6, 6, 5, x + 8, 0, z, P.pole)); }
function car(out, x, z, hex) {
  out.push(box(36, 8, 15, x, 3, z, hex)); out.push(box(20, 7, 13, x - 2, 11, z, hex)); out.push(box(17, 5.5, 13.4, x - 2, 12, z, P.glass));
  for (const dx of [-11, 11]) for (const dz of [-7, 7]) { const g = new THREE.CylinderGeometry(4, 4, 2.4, 10); g.rotateX(Math.PI / 2); g.translate(x + dx, 4, z + dz); out.push(paint(g, P.wheel)); }
}
function balloon(out, x, y) {
  out.push(ball(9, x, y, -30, P.awnA, 2)); out.push(ball(4.5, x, y + 6, -25, P.butter, 1));
  out.push(box(4, 3.4, 4, x, y - 15, -30, P.door));
  out.push(box(0.5, 6, 0.5, x - 1.6, y - 12, -30, P.pole)); out.push(box(0.5, 6, 0.5, x + 1.6, y - 12, -30, P.pole));
}
function planter(out, x, z) { out.push(box(10, 6, 6, x, 0, z, P.stone)); out.push(ball(3, x - 2.5, 8, z, P.awnA, 0)); out.push(ball(3, x + 2.5, 8.5, z, P.awnC, 0)); }

/* the journey stops */
const BUILD = {
  school(out, x) { // two storeys, a pediment, a clock and a flag
    const w = 150, h = 58, d = 46;
    out.push(box(w, h, d, x, 0, -d / 2, P.butter)); out.push(box(w + 4, 4, d + 4, x, h, -d / 2, P.butterR));
    out.push(prism([[-34, 0], [34, 0], [0, 20]], 8, x, h + 4, 2, P.butterR));
    out.push(cyl(5, 5, 1.6, 16, x, h + 7, 4.5, P.win));
    windows(out, x - 58, 14, 3, 2, 18, 22, 10, 12, 0); windows(out, x + 22, 14, 3, 2, 18, 22, 10, 12, 0);
    door(out, x, 0, 14, 20);
    out.push(cyl(0.8, 0.8, 34, 6, x + w / 2 - 10, h + 4, -10, P.pole)); out.push(box(12, 7, 0.8, x + w / 2 - 3.6, h + 30, -10, P.awnA));
    return { w, sign: [x, 38] };
  },
  bennett(out, x) { // the university: columns, pediment, a dome, steps
    const w = 190, h = 72, d = 56;
    out.push(box(w, h, d, x, 0, -d / 2, P.cream)); out.push(box(w + 6, 5, d + 6, x, h, -d / 2, P.creamR));
    out.push(prism([[-60, 0], [60, 0], [0, 24]], 10, x, h + 5, 1, P.creamR));
    const dome = new THREE.SphereGeometry(18, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); dome.translate(x, h + 5, -d / 2); out.push(paint(dome, P.skyR));
    for (let i = 0; i < 6; i++) out.push(cyl(2.6, 2.6, h - 6, 10, x - 45 + i * 18, 6, 6, P.win));
    out.push(box(110, 3, 16, x, 0, 6, P.stone)); out.push(box(100, 3, 12, x, 3, 4, P.creamR));
    windows(out, x - 82, 18, 2, 2, 16, 26, 9, 12, 0); windows(out, x + 66, 18, 2, 2, 16, 26, 9, 12, 0);
    return { w, sign: [x, h - 10, 10] };
  },
  acm(out, x) { // a glassy research block
    const w = 84, h = 96, d = 46;
    out.push(box(w, h, d, x, 0, -d / 2, P.sage)); out.push(box(w + 4, 4, d + 4, x, h, -d / 2, P.sageR));
    for (let r = 0; r < 3; r++) out.push(box(w - 18, 16, 1.4, x, 26 + r * 22, 0.3, P.glass));
    for (let r = 0; r < 3; r++) out.push(box(w - 14, 1.6, 2.4, x, 25 + r * 22, 0.6, P.sill));
    door(out, x, 0, 12, 17);
    return { w, sign: [x, 21] };
  },
  uphoria(out, x) { // the fest: a striped tent with bunting
    const w = 120, d = 50;
    for (let i = 0; i < 8; i++) { const g = new THREE.CylinderGeometry(0, 56, 44, 8, 1, true, i * Math.PI / 4, Math.PI / 4); g.translate(x, 22 + 30, -d / 2); out.push(paint(g, i % 2 ? P.blush : P.win)); }
    out.push(cyl(56, 56, 30, 16, x, 0, -d / 2, P.blushR));
    out.push(box(30, 24, 4, x, 0, 30 - d / 2, P.door));
    out.push(cyl(0.8, 0.8, 16, 6, x, 74, -d / 2, P.pole)); out.push(box(9, 6, 0.8, x + 4.5, 84, -d / 2, P.amber));
    for (let i = 0; i < 9; i++) out.push(prism([[-3, 0], [3, 0], [0, -6]], 0.8, x - 48 + i * 12, 40 - Math.sin(i / 8 * Math.PI) * 6, 33, [P.awnA, P.awnC, P.awnB][i % 3]));
    return { w, sign: [x, 17, 34] };
  },
  summit(out, x) { // a hall with a satellite dish; a satellite above
    const w = 150, h = 60, d = 50;
    out.push(box(w, h, d, x, 0, -d / 2, P.sky)); out.push(box(w + 4, 4, d + 4, x, h, -d / 2, P.skyR));
    windows(out, x - 56, 18, 5, 2, 28, 22, 14, 11, 0); door(out, x, 0, 16, 18);
    const dish = new THREE.SphereGeometry(14, 16, 6, 0, Math.PI * 2, 0, Math.PI * 0.38); dish.rotateZ(-0.7); dish.translate(x + 40, h + 20, -16); out.push(paint(dish, P.win));
    out.push(cyl(1.4, 2, 16, 6, x + 40, h + 4, -16, P.pole));
    const sx = x - 20, sy = h + 70;
    out.push(box(10, 8, 8, sx, sy, -10, P.butter)); out.push(box(22, 6, 1, sx - 17, sy + 1, -10, P.skyR)); out.push(box(22, 6, 1, sx + 17, sy + 1, -10, P.skyR));
    return { w, sign: [x, 46] };
  },
  lehar(out, x) { // the press shop: saw-tooth roof, a press through the door, a live sensor
    const w = 170, h = 50, d = 54;
    out.push(box(w, h, d, x, 0, -d / 2, P.cream));
    const teeth = 5, tw = w / teeth;
    for (let i = 0; i < teeth; i++) out.push(prism([[0, 0], [tw, 0], [tw, 20]], d, x - w / 2 + i * tw, h, -d / 2, i % 2 ? P.sageR : P.sage));
    for (let i = 0; i < teeth; i++) out.push(box(1.2, 16, d - 2, x - w / 2 + (i + 1) * tw - 0.8, h + 2, -d / 2, P.glass));
    out.push(cyl(5, 6, 44, 10, x + w / 2 - 18, h, -d + 10, P.stone));
    out.push(box(60, 32, 1.2, x - 20, 0, 0.3, P.slate));
    out.push(box(26, 24, 2, x - 24, 0, 1, P.steel)); out.push(box(10, 10, 2, x - 24, 24, 1.2, P.slateR));
    out.push(ball(2.4, x - 4, 28, 2, P.amber, 0));
    windows(out, x + 34, 18, 2, 1, 22, 0, 14, 12, 0);
    return { w, sign: [x + 46, 40] };
  },
  hack(out, x) { // a hackathon hall: banner, big windows, a trophy on the roof
    const w = 130, h = 54, d = 46;
    out.push(box(w, h, d, x, 0, -d / 2, P.blush)); out.push(box(w + 4, 4, d + 4, x, h, -d / 2, P.blushR));
    out.push(box(w - 30, 12, 1.4, x, h - 20, 0.4, P.slate));
    for (let i = 0; i < 4; i++) out.push(box(18, 18, 1.4, x - 42 + i * 28, 10, 0.3, P.glass));
    out.push(box(12, 8, 6, x + 36, h + 4, -14, P.stone)); out.push(cyl(2, 2, 8, 8, x + 36, h + 12, -14, P.amber));
    out.push(cyl(6, 3, 8, 10, x + 36, h + 20, -14, P.amber));
    for (let i = 0; i < 7; i++) out.push(prism([[-3, 0], [3, 0], [0, -6]], 0.8, x - 54 + i * 18, h + 2, 24, [P.awnC, P.awnB, P.awnA][i % 3]));
    return { w, sign: [x, h - 14, 2.2] };
  },
  mcil(out, x) { // the coating mill: a tall dark shed, tanks, steel coils
    const w = 150, h = 74, d = 54;
    out.push(box(w, h, d, x, 0, -d / 2, P.slate)); out.push(box(w + 4, 5, d + 4, x, h, -d / 2, P.slateR));
    out.push(prism([[-w / 2 - 2, 0], [w / 2 + 2, 0], [w / 4, 18], [-w / 4, 18]], d, x, h + 5, -d / 2, P.slateR));
    out.push(cyl(4.5, 5.5, 52, 10, x + 44, h, -30, P.stone));
    for (let c = 0; c < 4; c++) out.push(box(14, 18, 1.4, x - 48 + c * 32, 34, 0.3, P.bulb));
    out.push(box(28, 26, 1.6, x, 0, 0.4, P.doorD));
    for (const dx of [-90, -76]) { const g = new THREE.CylinderGeometry(7, 7, 10, 16); g.rotateX(Math.PI / 2); g.translate(x + dx, 7, 14); out.push(paint(g, P.steel)); }
    out.push(cyl(9, 9, 26, 14, x + w / 2 + 16, 0, -20, P.cream));
    return { w, sign: [x - 30, 21] };
  },
};

/* Journey, in time order. Facts from Tamanna's latest resume (Tamanna__Copy__8.pdf). */
export const STOPS = [
  { key: 'school', sign: 'School', name: 'SDVM Panipat, SGMS Delhi', role: 'CBSE: Class X 95%, Class XII 80%' },
  { key: 'bennett', sign: 'Bennett University', name: 'Bennett University', role: 'B.Tech CSE (AI/ML), 2024 to 2028, GPA 8.54' },
  { key: 'acm', sign: 'ACM', name: 'ACM Research Chapter', role: 'General Secretary, 2025 to 2026' },
  { key: 'uphoria', sign: 'Uphoria', name: 'Uphoria fest', role: 'Media Head, 2025 to 2026' },
  { key: 'summit', sign: 'AI Summit', name: 'Global AI Summit 2025', role: 'TerraViT, 3rd place' },
  { key: 'lehar', sign: 'Lehar Technologies', name: 'Lehar Technologies', role: 'SDE Intern for KBI Alwar, Feb to Apr 2026' },
  { key: 'hack', sign: 'Hackathons', name: 'HackSynergy ’26 and HACKNIGHT', role: '2nd place at IPEC Ghaziabad, Top 3 at Masters’ Union' },
  { key: 'mcil', sign: 'Metal Coatings', name: 'Metal Coatings (India) Ltd', role: 'SDE Intern, May 2026 to present' },
];

function fillers(out, x, kind, seed) {
  const f = [P.butter, P.blush, P.sage, P.sky, P.cream], r = [P.butterR, P.blushR, P.sageR, P.skyR, P.creamR];
  const i = seed % 5;
  if (kind === 'house') { house(out, x, 46 + (seed % 3) * 6, 34 + (seed % 2) * 8, f[i], r[i]); return 60 + (seed % 3) * 6; }
  if (kind === 'block') { block(out, x, 52, 70 + (seed % 3) * 14, f[(i + 2) % 5], r[(i + 2) % 5], 3 + (seed % 2)); return 64; }
  return 0;
}

/* layout pass: build stop geometry centred on cx */
function buildTileCentred() {
  const out = [], stops = [];
  let x = 20;
  STOPS.forEach((s, i) => {
    tree(out, x, 16, 1); x += 22;
    const fw = fillers(out, x + 28, i % 2 ? 'block' : 'house', i * 7 + 3); x += fw + 2;
    const fw2 = fillers(out, x + 28, i % 2 ? 'house' : 'block', i * 5 + 1); x += fw2 + 6;
    if (i % 3 === 0) lamp(out, x, 24); else if (i % 3 === 1) trafficLight(out, x, 24); else planter(out, x, 20);
    tree(out, x + 12, 14, 0.8); x += 22;
    const probe = []; const { w } = BUILD[s.key](probe, 0); probe.forEach((g) => g.dispose()); // measure the stop's width
    const cx = x + w / 2;
    const b = BUILD[s.key](out, cx);
    stops.push({ ...s, cx, w, signAt: b.sign });
    x = cx + w / 2 + 14;
    tree(out, x, 18, 0.9); x += 18;
    if (i % 2 === 0) bench(out, x + 4, 22); else car(out, x + 10, 32, [P.sky, P.blush, P.butter][i % 3]);
    const fw3 = fillers(out, x + 34, i % 3 ? 'house' : 'block', i * 11 + 4); x += fw3 + 14;
    if (i === 2 || i === 5) balloon(out, x - 40, 128 + (i % 2) * 10);
  });
  return { out, stops, length: x + 20 };
}

/* ---------------------------------------------------------------- signs: dark plates, amber edge when active */
function signTexture(text, active) {
  const scale = 4, fs = 13 * scale, padX = 9 * scale, h = 22 * scale;
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = `600 ${fs}px "General Sans", "Helvetica Neue", Arial, sans-serif`;
  const w = Math.ceil(g.measureText(text).width + padX * 2);
  c.width = w; c.height = h;
  g.font = `600 ${fs}px "General Sans", "Helvetica Neue", Arial, sans-serif`;
  const r = 4 * scale;
  g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, r);
  g.fillStyle = '#2E2924'; g.fill();
  g.lineWidth = active ? 3 * scale : 1.2 * scale; g.strokeStyle = active ? P.amber : 'rgba(255,248,236,.35)'; g.stroke();
  g.fillStyle = '#FFF8EC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + scale);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { t, aspect: w / h };
}

/* ---------------------------------------------------------------- the scene */
export async function createStreet(canvas, { onStop, onFrame, onFreeze, reducedMotion, lowPower } = {}) {
  if (document.fonts) await Promise.race([document.fonts.load('600 40px "General Sans"'), new Promise((r) => setTimeout(r, 1500))]);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(11, 1, 200, 3000);

  scene.add(new THREE.HemisphereLight(0xfffbf1, 0xe2d1ac, 1.85));
  const sun = new THREE.DirectionalLight(0xfff0d4, 2.1);
  sun.position.set(-260, 420, 520); sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 1024);
  Object.assign(sun.shadow.camera, { left: -900, right: 900, top: 260, bottom: -260, near: 100, far: 1600 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6; sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  // ground: a pale pavement in front, the plot line behind
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8000, 520), new THREE.MeshLambertMaterial({ color: 0xf3ead6 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -60); ground.receiveShadow = true; scene.add(ground);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(8000, 46), new THREE.MeshLambertMaterial({ color: 0xf8f1e2 }));
  walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.2, 26); walk.receiveShadow = true; scene.add(walk);
  const kerb = new THREE.Mesh(new THREE.BoxGeometry(8000, 1.4, 2.4), new THREE.MeshLambertMaterial({ color: 0xe3d7bc }));
  kerb.position.set(0, 0.7, 49); scene.add(kerb);

  const { out, stops, length } = buildTileCentred();
  const geom = mergeGeometries(out, false);
  out.forEach((g) => g.dispose());
  geom.computeBoundingSphere();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const tiles = [0, 1, 2].map(() => { const m = new THREE.Mesh(geom, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; });

  // signs, one set per tile copy
  const signMat = stops.map((s) => { const a = signTexture(s.sign, false), b = signTexture(s.sign, true); return { idle: a, on: b }; });
  const signs = tiles.map((tile) => stops.map((s, i) => {
    const { idle } = signMat[i];
    const h = 13, w = h * idle.aspect;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: idle.t, transparent: true, toneMapped: false }));
    m.position.set(s.signAt[0], s.signAt[1], s.signAt[2] ?? 2.2);
    tile.add(m);
    return m;
  }));

  let W = 1, H = 1, walkerX = 0, pxPerUnit = 1, offset = 0, active = -1, visible = true;
  const walkerFrac = () => (W < 700 ? 0.3 : 0.22);
  function layout() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = Math.max(1, rect.width); H = Math.max(1, rect.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // frame the street by its height: about 175 units tall at the building line
    const visH = 152, dist = (visH / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const el = THREE.MathUtils.degToRad(11);
    camera.position.set(0, 60 + Math.sin(el) * dist, Math.cos(el) * dist);
    camera.lookAt(0, 60, 0);
    camera.updateProjectionMatrix();
    // world x under the walker (on the pavement plane, z = 34) and pixels per world unit there
    const ndcX = walkerFrac() * 2 - 1;
    const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(ndcX, -0.6), camera);
    const t = (34 - ray.ray.origin.z) / ray.ray.direction.z;
    walkerX = ray.ray.origin.x + ray.ray.direction.x * t;
    const a = new THREE.Vector3(0, 0, 34).project(camera), b = new THREE.Vector3(100, 0, 34).project(camera);
    pxPerUnit = ((b.x - a.x) / 2) * W / 100;
    const foot = new THREE.Vector3(walkerX, 0, 34).project(camera);
    return { walkerLeft: (foot.x + 1) / 2 * W, groundY: (1 - foot.y) / 2 * H, pxPerUnit };
  }

  // three copies (one behind, one here, one ahead), so a wrap never leaves a gap on either side
  function placeTiles() {
    tiles.forEach((t, i) => { t.position.x = offset + (i - 1) * length; });
  }
  function pickStop() {
    let best = -1, bestD = Infinity;
    stops.forEach((s, i) => {
      for (const base of [offset - length, offset, offset + length]) {
        const d = Math.abs(s.cx + base - walkerX);
        if (d < s.w / 2 + 16 && d < bestD) { bestD = d; best = i; }
      }
    });
    if (best !== -1 && best !== active) {
      active = best;
      signs.forEach((set) => set.forEach((m, i) => { m.material.map = i === active ? signMat[i].on.t : signMat[i].idle.t; const asp = i === active ? signMat[i].on.aspect : signMat[i].idle.aspect; m.scale.x = asp / signMat[i].idle.aspect; }));
      onStop && onStop(stops[active], active);
    }
  }

  // start with the school a little ahead of her
  const geomInfo = layout();
  offset = walkerX - stops[0].cx + 40;
  placeTiles(); pickStop();
  const SPEED_PX = 58; // pavement speed in CSS px per second; her stride matches it
  const timer = new THREE.Timer(); timer.connect(document);
  let phase = 0;
  // frame guard: if frames run slow, drop resolution and shadows; if still slow, stop moving
  let slow = 0, tier = 0;
  function guard(raw) {
    slow = raw > 1 / 28 ? slow + 1 : Math.max(0, slow - 2);
    if (slow < 75) return;
    slow = 0; tier += 1;
    if (tier === 1) { renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); layout(); }
    else {
      frozen = true; stop();
      if (trip) { offset -= (1 - trip.e) * trip.d; trip = null; while (offset < -length) offset += length; placeTiles(); pickStop(); renderer.render(scene, camera); }
      onFreeze && onFreeze();
    }
  }
  let frozen = false, holding = false, pace = 1, trip = null;
  function frame() {
    timer.update();
    const raw = timer.getDelta(); guard(raw);
    if (frozen) return;
    const dt = Math.min(raw, 0.05);
    let du;
    if (trip) { // on her way to the stop you picked: the street hurries past, then settles
      trip.t = Math.min(1, trip.t + Math.min(raw, 0.4) / trip.dur);
      const e = 1 - Math.pow(1 - trip.t, 3), e0 = trip.e; trip.e = e;
      du = (e - e0) * trip.d;
    } else {
      pace += ((holding ? 0 : 1) - pace) * Math.min(1, dt * 8);
      du = (SPEED_PX / pxPerUnit) * dt * pace;
    }
    offset -= du; while (offset < -length) offset += length;
    placeTiles();
    if (!trip) pickStop();
    else if (trip.t === 1) { trip = null; pace = 0; pickStop(); }
    onFrame && onFrame(dt, dt ? (du * pxPerUnit) / dt / SPEED_PX : 0); // how fast she goes, 1 = a stroll
    renderer.render(scene, camera);
  }
  const canRun = () => !reducedMotion && !lowPower && !frozen;
  function start() { if (!reducedMotion && !lowPower && !frozen && visible) renderer.setAnimationLoop(frame); }
  function stop() { renderer.setAnimationLoop(null); }
  renderer.render(scene, camera);
  start();

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }, { threshold: 0 });
  io.observe(canvas);
  let rt, onLayout = null;
  const ro = new ResizeObserver(() => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => { const g = layout(); onLayout && onLayout(g); renderer.render(scene, camera); }); });
  ro.observe(canvas.parentElement);
  return {
    stops,
    geometry: geomInfo,
    setOnLayout(fn) { onLayout = fn; fn(layout()); },
    canRun,
    hold(on) { holding = on; },
    // walk to a stop, always onwards; without animation the street simply shows it
    goTo(i) {
      if (trip ? trip.i === i : i === active) return; // she is already there
      const d = (((stops[i].cx + offset - walkerX - stops[i].w * 0.42) % length) + length) % length;
      if (canRun()) { trip = { i, t: 0, e: 0, d, dur: 0.7 + (d / length) * 1.5 }; return; }
      offset -= d; while (offset < -length) offset += length;
      placeTiles(); pickStop(); renderer.render(scene, camera);
    },
    renderOnce() { renderer.render(scene, camera); },
    advance(px) { offset -= px / pxPerUnit; while (offset < -length) offset += length; placeTiles(); pickStop(); renderer.render(scene, camera); },
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
    dispose() { stop(); io.disconnect(); ro.disconnect(); renderer.dispose(); },
  };
}
