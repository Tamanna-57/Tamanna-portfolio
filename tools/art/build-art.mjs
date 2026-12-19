#!/usr/bin/env node
// Generates the mascot rig, poses, walk frames, favicon and the three city strips.
// Run: node tools/art/build-art.mjs   (writes assets/art/*.svg and assets/art/walk-keys.json)
// The one pen (DESIGN.md): every line 1.5px, round caps and joins, near=ink, mid=muted, far=pencil.
import { writeFileSync, mkdirSync } from 'node:fs';

const C = {
  ink: '#1C1914', muted: '#6F685B', pencil: '#CFC6B3', paper: '#FBF7EC', sheet: '#FFFDF7',
  paper2: '#F4EEDF', paper3: '#ECE4D1', accent: '#F2A41C',
};
const OUT = new URL('../../assets/art/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const r1 = (n) => Math.round(n * 100) / 100;
const pen = (stroke = C.ink) => `fill="none" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"`;
const shape = (fill, stroke = C.ink) => `fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"`;

/* ------------------------------------------------------------------ mascot */
// Units: the character is about 104 units tall, standing on y = 0, facing right (+x).
const L = { thigh: 21, shin: 19, ankle: 2.6, upper: 13, fore: 12, hip: { x: 0, y: -44 }, shoulder: { x: 1, y: -77 }, neck: { x: 1.5, y: -82 } };

const parts = `
<g id="ta-head">
  <circle cx="0" cy="0" r="11.2" ${shape(C.sheet)}/>
  <path d="M-3.9 1.2c-1.5-.2-1.9 3.1-.1 3.4" ${pen()}/>
  <path d="M8.6-8.4A11.6 11.6 0 0 0-11-2.6c-1 4.2.1 8.4 3.6 11.4l2.4-1.4c-1.2-2.6-1.4-5.4.2-7.8 2.2-3.4 7.4-4 13.4-4.9Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
  <circle cx="3" cy="0.4" r="1.2" fill="${C.ink}"/>
  <circle cx="9" cy="0" r="1.05" fill="${C.ink}"/>
  <circle cx="2.9" cy="0.3" r="3.8" ${pen()}/>
  <circle cx="9.3" cy="0" r="3.1" ${pen()}/>
  <path d="M6.7 0.1c.5-.4 .8-.4 1.3-.1" ${pen()}/>
  <path d="M4.6-2.4a2.5 2.5 0 0 1 1.4 1.6" fill="none" stroke="${C.accent}" stroke-width="1.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
  <path d="M7.4 3.5c.6.5 1.2.5 1.6 0" ${pen()}/>
  <path d="M4.2 6.4c1.6 1.2 3.4 1.2 4.8-.2" ${pen()}/>
</g>
<g id="ta-head-smile">
  <use href="#ta-head"/>
  <path d="M4 6.2c1.6 2.2 4.2 2.2 5.4-.4" fill="${C.ink}" stroke="${C.ink}" stroke-width="1" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
</g>
<g id="ta-ponytail">
  <path d="M-1 0C-6.6 1.4-9.4 8-8 15.6c2.4-3.4 4.8-7.6 9.6-12.4Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
  <path d="M-2.4 1.6l3 1.6" fill="none" stroke="${C.sheet}" stroke-width="1.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
</g>
<g id="ta-shirt">
  <path d="M-1.6-4.8h4.6v5.4h-4.6z" ${shape(C.sheet)}/>
  <path d="M-6.2-3C-2.4-5.2 4.6-5.4 8.2-2.6l4.4 33.4c.4 2.6-1.4 4.6-3.8 4.6H-8.8c-2.6 0-4.2-2-3.8-4.6L-8.6 0c.2-1.4 1.2-2.4 2.4-3Z" ${shape(C.sheet)}/>
  <path d="M-1.8-3.6c1.4 2.6 3.6 2.8 5.4 0" ${pen()}/>
  <path d="M3.6 10.6h5.4" ${pen()}/>
</g>
<g id="ta-tote">
  <path d="M-11.6-22.6L-2.4-1.6M-4.4-22.4L1.6-1.8" ${pen()}/>
  <rect x="-16.4" y="-27.4" width="9" height="6.2" rx="1" ${shape(C.sheet)}/>
  <rect x="-18.6" y="-23.2" width="14.6" height="16.8" rx="2.6" ${shape(C.paper2)}/>
</g>
<g id="ta-thigh-near"><rect x="-4.3" y="-2" width="8.6" height="${L.thigh + 4}" rx="4.3" ${shape(C.paper3)}/></g>
<g id="ta-thigh-far"><rect x="-4.3" y="-2" width="8.6" height="${L.thigh + 4}" rx="4.3" ${shape(C.pencil)}/></g>
<g id="ta-shin-near"><rect x="-3.6" y="-2" width="7.2" height="${L.shin + 3}" rx="3.6" ${shape(C.paper3)}/></g>
<g id="ta-shin-far"><rect x="-3.6" y="-2" width="7.2" height="${L.shin + 3}" rx="3.6" ${shape(C.pencil)}/></g>
<g id="ta-shoe"><path d="M-3.6-1.4h8.8c2.6 0 3.8 2.4 3.2 4H-3.8c-.8 0-1.2-4 .2-4Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></g>
<g id="ta-sleeve"><path d="M-4.6-1.2C-2.2-3.8 2.8-3.8 4.8-1.2L3.6 11.6C1.6 13.2-1.6 13.2-3.4 11.6Z" ${shape(C.sheet)}/></g>
<g id="ta-sleeve-far"><path d="M-4.6-1.2C-2.2-3.8 2.8-3.8 4.8-1.2L3.6 11.6C1.6 13.2-1.6 13.2-3.4 11.6Z" ${shape(C.paper2)}/></g>
<g id="ta-fore"><rect x="-2.3" y="-1.5" width="4.6" height="${L.fore + 2}" rx="2.3" ${shape(C.sheet)}/><circle cx="0" cy="${L.fore + 0.6}" r="2.7" ${shape(C.sheet)}/></g>
<g id="ta-fore-far"><rect x="-2.3" y="-1.5" width="4.6" height="${L.fore + 2}" rx="2.3" ${shape(C.paper2)}/><circle cx="0" cy="${L.fore + 0.6}" r="2.7" ${shape(C.paper2)}/></g>
<g id="ta-chai">
  <path d="M-3-5.6h6.4l-.9 8.8h-4.6Z" ${shape(C.sheet)}/>
  <path d="M-2.7-2.6h5.8l-.6 5.8h-4.6Z" fill="${C.accent}"/>
  <path d="M-3-5.6h6.4l-.9 8.8h-4.6Z" ${pen()}/>
</g>
<g id="ta-steam"><path d="M-.8-9c-1.6-1.6 1.2-3 0-4.8M2-9.4c-1.4-1.4 1-2.6 0-4.2" ${pen(C.pencil)}/></g>
<g id="ta-hand-open"><path d="M-2.6 0c-.6-3 .4-6.2 1.6-6.4.8-.2 1 1.6 1 3.4.2-2.6.6-5 1.8-5 1 0 1 2.6.8 5 .6-2 1.4-3.6 2.4-3.4 1 .2.6 2.6.2 4.8L3 2.8C1.4 4.6-1.8 4-2.6 0Z" ${shape(C.sheet)}/></g>
`;

const DEG = Math.PI / 180;
// Forward kinematics for a leg. a = thigh forward angle, k = knee bend back, p = toe pitch up (degrees).
function leg(a, k, p) {
  const t = -a; // svg rotation of thigh (clockwise positive); forward swing is negative
  const knee = { x: L.hip.x - Math.sin(t * DEG) * L.thigh, y: L.hip.y + Math.cos(t * DEG) * L.thigh };
  const s = t + k;
  const ankle = { x: knee.x - Math.sin(s * DEG) * L.shin, y: knee.y + Math.cos(s * DEG) * L.shin };
  const f = a - k - p; // foot rotation relative to shin, keeps it level before pitch
  const abs = s + f; // absolute foot rotation (= -p)
  // lowest sole point: heel or toe of the shoe, after rotation
  const pts = [{ x: -3.6, y: 2.6 }, { x: 8.6, y: 2.6 }].map((q) => ({
    x: ankle.x + q.x * Math.cos(abs * DEG) - (q.y + L.ankle) * Math.sin(abs * DEG),
    y: ankle.y + q.x * Math.sin(abs * DEG) + (q.y + L.ankle) * Math.cos(abs * DEG),
  }));
  return { t, s, f, knee, ankle, sole: Math.max(...pts.map((q) => q.y)) };
}
function legMarkup(side, a, k, p) {
  const g = leg(a, k, p);
  const hp = `${L.hip.x} ${L.hip.y}`;
  return `<g transform="translate(${hp}) rotate(${r1(g.t)})">
      <g transform="translate(0 ${L.thigh}) rotate(${r1(k)})">
        <g transform="translate(0 ${L.shin + L.ankle}) rotate(${r1(g.f)})"><use href="#ta-shoe"/></g>
        <use href="#ta-shin-${side}"/>
      </g>
      <use href="#ta-thigh-${side}"/>
    </g>`;
}
function armMarkup(side, U, E, hand = '') {
  const sp = `${L.shoulder.x} ${L.shoulder.y}`;
  const sleeve = side === 'far' ? 'ta-sleeve-far' : 'ta-sleeve';
  const fore = side === 'far' ? 'ta-fore-far' : 'ta-fore';
  return `<g transform="translate(${sp}) rotate(${r1(-U)})">
      <g transform="translate(0 ${L.upper - 1}) rotate(${r1(-E)})"><use href="#${fore}"/>${hand ? `<g transform="translate(0 ${L.fore + 0.6})">${hand}</g>` : ''}</g>
      <use href="#${sleeve}"/>
    </g>`;
}
// One figure from a pose description.
function figure(p) {
  const near = leg(...p.near), far = leg(...p.far);
  const lift = p.lift ?? 0;
  const bodyY = r1(-Math.max(near.sole, far.sole) - lift);
  const shadowScale = r1(1 - Math.min(lift, 8) / 20);
  const chaiNear = p.chai === 'near' ? `<g transform="rotate(${r1(p.U[0] + p.E[0])})"><use href="#ta-chai"/>${p.steam ? '<use href="#ta-steam"/>' : ''}</g>` : '';
  const chaiFar = p.chai === 'far' ? `<g transform="rotate(${r1(p.U[1] + p.E[1])})"><use href="#ta-chai"/></g>` : '';
  const handNear = p.wave ? `<g transform="rotate(${r1(p.U[0] + p.E[0] - 12)})"><use href="#ta-hand-open"/></g>` : chaiNear;
  const head = `<g transform="translate(${L.neck.x} ${L.neck.y}) rotate(${p.headTilt ?? 0})${p.lookBack ? ' scale(-1 1)' : ''}">
        <g transform="translate(-6 -2) rotate(${p.tail ?? 4})"><use href="#ta-ponytail"/></g>
        <use href="#${p.smile ? 'ta-head-smile' : 'ta-head'}" transform="translate(1 -10)"/>
      </g>`;
  return `<ellipse cx="2" cy="0.6" rx="${r1(15 * shadowScale)}" ry="1.8" fill="${C.paper3}"/>
    <g transform="translate(0 ${bodyY}) rotate(${p.lean ?? 0} 0 -44)">
      ${armMarkup('far', p.U[1], p.E[1], chaiFar)}
      ${legMarkup('far', ...p.far)}
      <g transform="rotate(${p.toteSwing ?? 0} ${L.shoulder.x} ${L.shoulder.y})"><use href="#ta-tote" transform="translate(0 -46)"/></g>
      ${legMarkup('near', ...p.near)}
      <use href="#ta-shirt" transform="translate(0 -77)"/>
      ${head}
      ${armMarkup('near', p.U[0], p.E[0], handNear)}
    </g>`;
}

// Walk cycle: 8 keys (contact, down, passing, up, then the other side). [thigh, knee, toe]
const A = [[24, 3, 14], [14, 14, 0], [2, 5, 0], [-12, 6, -4], [-24, 16, -22], [-14, 44, -30], [8, 58, -10], [24, 24, 6]];
const walk = A.map((nearLeg, i) => {
  const farLeg = A[(i + 4) % 8];
  return {
    near: nearLeg, far: farLeg,
    U: [-0.25 * nearLeg[0] + 8, -0.55 * farLeg[0]],
    E: [70, 16 + Math.max(0, -0.55 * farLeg[0]) * 0.6],
    chai: 'near', tail: [6, 9, 4, -2, 6, 9, 4, -2][i], toteSwing: [-2, -3, 0, 2, -2, -3, 0, 2][i], lean: 3, headTilt: [0, 1, 0, -1, 0, 1, 0, -1][i],
  };
});
const poses = {
  'pose-idle': { near: [3, 2, 0], far: [-5, 4, 0], U: [10, 0], E: [96, 8], chai: 'near', steam: true, tail: 3, lean: 0 },
  'pose-wave': { near: [4, 2, 0], far: [-6, 5, 0], U: [100, 2], E: [62, 84], chai: 'far', wave: true, smile: true, tail: 7, lean: -4, headTilt: -5, lift: 0 },
  'pose-look': { near: [5, 2, 0], far: [-7, 6, 0], U: [12, -4], E: [88, 10], chai: 'near', lookBack: true, tail: -4, lean: -3, headTilt: 4 },
  'pose-walk': walk[0],
};

const VB = '-34 -116 76 122';
let sheet = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}" aria-hidden="true">
<!-- Tamanna's mascot: one rig (parts defined once), poses and an 8-key walk cycle. Generated by tools/art/build-art.mjs -->
<defs>${parts}</defs>
${Object.entries(poses).map(([id, p]) => `<g id="${id}" class="ta-pose"${id === 'pose-idle' ? '' : ' style="display:none"'}>${figure(p)}</g>`).join('\n')}
${walk.map((p, i) => `<g id="walk-${i + 1}" class="ta-walk" style="display:none">${figure(p)}</g>`).join('\n')}
</svg>
`;
writeFileSync(new URL('mascot.svg', OUT), sheet);
// poses.svg (taste-skill mascot deliverable): same rig, poses only
writeFileSync(new URL('poses.svg', OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB}" aria-hidden="true">
<defs>${parts}</defs>
${Object.entries(poses).map(([id, p]) => `<g id="${id}"${id === 'pose-idle' ? '' : ' style="display:none"'}>${figure(p)}</g>`).join('\n')}
</svg>
`);
writeFileSync(new URL('walk-keys.json', OUT), JSON.stringify({ note: 'Walk cycle keys [thigh forward, knee bend, toe pitch] in degrees; near leg. Far leg = key + 4. Step = 110ms.', keys: A, poses }, null, 1));

// favicon: head only, simplified (reads at 16 to 32px)
writeFileSync(new URL('favicon.svg', OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 28 28">
<circle cx="0" cy="0" r="13" fill="${C.paper}"/>
<g transform="translate(-1 1)">
  <circle cx="0" cy="0" r="10" fill="${C.sheet}" stroke="${C.ink}" stroke-width="1.8"/>
  <path d="M7.6-7.6A10.4 10.4 0 0 0-9.8-2.4c-.8 3.8.2 7.4 3.2 10.2l2.2-1.2c-1-2.4-1.2-4.8.2-7 2-3 6.6-3.6 12-4.4Z" fill="${C.ink}"/>
  <circle cx="2.6" cy="0.4" r="3.5" fill="none" stroke="${C.ink}" stroke-width="1.8"/>
  <circle cx="8.4" cy="0" r="2.8" fill="none" stroke="${C.ink}" stroke-width="1.8"/>
  <path d="M4.2-2.2a2.3 2.3 0 0 1 1.3 1.5" fill="none" stroke="${C.accent}" stroke-width="1.6" stroke-linecap="round"/>
</g>
</svg>
`);

/* ------------------------------------------------------------------ city */
// Three strips, 3600 x 240, ground at y = 200. near = ink (landmarks, street, ruler), mid = muted, far = pencil.
const W = 3600, G = 200;
const P = (d, stroke, fill = 'none') => `<path d="${d}" ${pen(stroke).replace('fill="none"', `fill="${fill}"`)}/>`;
const lit = (x, y, w = 8, h = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${C.accent}"/>`;
const tree = (x, h = 34, r = 13) => `M${x} ${G}V${G - h + r}M${x - r} ${G - h + r}a${r} ${r * 1.15} 0 1 1 ${2 * r} 0a${r} ${r * 1.15} 0 1 1 ${-2 * r} 0M${x} ${G - h + r + 6}l-5-5M${x} ${G - h + r + 2}l4-4`;
const windows = (x0, y0, cols, rows, w = 10, h = 12, gx = 18, gy = 22) => {
  let d = '';
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) d += `M${x0 + c * gx} ${y0 + r * gy}h${w}v${h}h${-w}z`;
  return d;
};
const block = (x, w, h) => `M${x} ${G}V${G - h}h${w}V${G}`;
const gable = (x, w, h, roof) => `M${x} ${G}V${G - h}l${w / 2} ${-roof}l${w / 2} ${roof}V${G}M${x - 4} ${G - h}h${w + 8}`;

// FAR: a quiet skyline in pencil
let far = '';
let fx = 0, seed = 7;
const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
while (fx < W) {
  const w = 60 + Math.round(rnd() * 90), h = 50 + Math.round(rnd() * 90);
  const kind = rnd();
  if (kind < 0.06) far += `M${fx} ${G}V${G - h + 20}a${w / 2} ${w / 3.4} 0 0 1 ${w} 0V${G}`; // dome
  else if (kind < 0.2) far += `M${fx + w / 2} ${G}V${G - h - 30}M${fx + w / 2 - 14} ${G - h - 30}h28v-18h-28z`; // water tank
  else far += block(fx, w, h) + (rnd() < 0.5 ? `M${fx + 10} ${G - h + 16}h${w - 20}` : '');
  fx += w + Math.round(rnd() * 40) - 8;
}
far += `M0 ${G}H${W}`;
const farSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 240" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
<!-- far layer (pencil). Generated by tools/art/build-art.mjs -->
<g id="city-far">${P(far, C.pencil, C.paper)}</g>
</svg>
`;

// MID: houses, flats, trees in muted
let mid = '';
let mx = 30;
const midLit = [];
seed = 21;
while (mx < W) {
  const kind = rnd();
  if (kind < 0.35) { const w = 70 + Math.round(rnd() * 30), h = 52 + Math.round(rnd() * 16); mid += gable(mx, w, h, 26) + `M${mx + w / 2 - 8} ${G}v-22h16v22` + windows(mx + 10, G - h + 14, 1, 1, 12, 12); if (rnd() < 0.3) midLit.push(lit(mx + 11.5, G - h + 15.5, 9, 9)); mx += w + 60; }
  else if (kind < 0.7) { const w = 64 + Math.round(rnd() * 26), rows = 3 + Math.round(rnd() * 3), h = rows * 24 + 20; mid += block(mx, w, h) + `M${mx - 4} ${G - h}h${w + 8}` + windows(mx + 12, G - h + 14, Math.floor((w - 16) / 22), rows, 10, 12, 22, 24); if (rnd() < 0.45) midLit.push(lit(mx + 13.5, G - h + 39.5, 7, 9)); mx += w + 64; }
  else { mid += tree(mx + 14, 40 + Math.round(rnd() * 14), 12); mx += 44; }
}
const midSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 240" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
<!-- mid layer (muted). Generated by tools/art/build-art.mjs -->
<g id="city-mid">${P(mid, C.muted, C.paper)}${midLit.join('')}</g>
</svg>
`;

// NEAR: the street, the ruler and the four landmarks, in ink. Landmark x positions are exported for the caption script.
const LM = { campus: 620, terravit: 1420, traffic: 2160, press: 2980 };
let near = '';
let nearLit = [];
// street: kerb, lane dashes drawn as one dashed path later
near += `M0 ${G}H${W}`;
// ruler ticks under the street (minor every 100, major at the landmarks with a year)
let ticks = '';
for (let x = 50; x < W; x += 100) ticks += `M${x} ${G + 6}v5`;
// lamps and trees along the street
const lamp = (x) => { nearLit.push(`<circle cx="${x + 13}" cy="${G - 68}" r="3.6" fill="${C.accent}"/>`); return `M${x} ${G}V${G - 72}q0-6 6-6h7M${x - 6} ${G}h12`; };
const bench = (x) => `M${x} ${G - 14}h34M${x + 3} ${G - 14}v14M${x + 31} ${G - 14}v14M${x} ${G - 22}h34`;
[120, 980, 1760, 2560, 3380].forEach((x) => (near += lamp(x)));
[280, 330, 1140, 1840, 2700, 3240].forEach((x) => (near += tree(x, 46, 14)));
near += bench(400) + bench(3460);

// 1. Bennett campus (2024): a portico block with columns and steps
{
  const x = LM.campus - 130, w = 260, h = 96;
  near += `M${x} ${G}V${G - h}h${w}V${G}`; // main block
  near += `M${x - 10} ${G - h}h${w + 20}M${x + 60} ${G - h}l70-34l70 34`; // cornice + pediment
  near += `M${x + 112} ${G - h - 14}a18 10 0 0 1 36 0`; // dome cap
  for (let i = 0; i < 5; i++) near += `M${x + 78 + i * 26} ${G - h + 6}V${G - 12}`; // columns
  near += `M${x + 68} ${G - 12}h124M${x + 60} ${G - 6}h140`; // steps
  near += windows(x + 16, G - h + 18, 2, 3, 12, 14, 22, 24) + windows(x + w - 50, G - h + 18, 2, 3, 12, 14, 22, 24);
  nearLit.push(lit(x + 39.5, G - h + 43.5, 9, 11));
  near += `M${LM.campus} ${G + 4}v12`;
}
// 2. TerraViT (2025): ground-station dish on a mount, a satellite above, a dashed link
let dashes = '';
{
  const x = LM.terravit;
  near += `M${x - 26} ${G}h52M${x} ${G}V${G - 56}M${x - 16} ${G}l16-24l16 24`; // mount
  near += `M${x - 40} ${G - 70}a46 30 -30 0 0 74 -40Z`.replace('Z', ''); // dish bowl
  near += `M${x - 38} ${G - 72}L${x + 34} ${G - 112}M${x - 2} ${G - 90}l22-26`; // rim chord + feed arm
  near += `M${x} ${G - 56}l-4-20`;
  const sx = x + 150, sy = 46;
  near += `M${sx - 10} ${sy - 8}h20v16h-20zM${sx - 10} ${sy}h-8M${sx + 10} ${sy}h8M${sx - 50} ${sy - 10}h32v20h-32zM${sx + 18} ${sy - 10}h32v20h-32z`; // satellite body + panels
  near += `M${sx - 50} ${sy}h32M${sx + 18} ${sy}h32M${sx} ${sy + 8}v8`;
  dashes += `M${x + 22} ${G - 118}L${sx - 4} ${sy + 18}`;
  nearLit.push(`<circle cx="${sx}" cy="${sy + 18}" r="3.4" fill="${C.accent}"/>`);
  near += `M${x} ${G + 4}v12`;
}
// 3. Traffic junction: signal (amber lit), a pole camera watching a car inside a detection box, a zebra crossing, a scooter
{
  const x = LM.traffic;
  near += `M${x - 120} ${G}V${G - 100}M${x - 132} ${G - 100}h24v58h-24z`; // signal pole + head
  near += `M${x - 120} ${G - 88}m-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M${x - 120} ${G - 54}m-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0`;
  nearLit.push(`<circle cx="${x - 120}" cy="${G - 71}" r="6.2" fill="${C.accent}"/>`);
  near += `M${x - 120} ${G - 71}m-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0`;
  near += `M${x + 130} ${G}V${G - 110}h-26M${x + 104} ${G - 118}h-22v14h22zM${x + 82} ${G - 111}l-8 3`; // camera pole + camera
  // car (side view) with a detection box
  const cx = x + 10;
  near += `M${cx - 50} ${G - 10}v-16q0-6 6-7l14-2l16-16h40l18 16l12 3q6 2 6 8v14h-10M${cx - 26} ${G - 10}h46M${cx + 52} ${G - 10}h-2`;
  near += `M${cx - 22} ${G - 10}m-10 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M${cx + 40} ${G - 10}m-10 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0`;
  near += `M${cx - 6} ${G - 39}v15M${cx + 24} ${G - 39}l14 15M${cx - 26} ${G - 25}l14-14`;
  const box = `M${cx - 60} ${G - 64}h126v58h-126z`;
  nearLit.push(`<path d="${box}" fill="none" stroke="${C.accent}" stroke-width="1.5" stroke-dasharray="6 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`);
  nearLit.push(`<rect x="${cx - 60}" y="${G - 76}" width="44" height="12" rx="2" fill="${C.accent}"/>`);
  // zebra crossing on the road below the kerb
  // scooter with a helmeted rider (helmet detection)
  const s = x - 230;
  near += `M${s - 18} ${G - 9}m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M${s + 30} ${G - 9}m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0`;
  near += `M${s - 18} ${G - 9}l10-14h30l8 14M${s + 30} ${G - 9}l-6-30h-8M${s} ${G - 23}l2-20l12 2`;
  near += `M${s - 8} ${G - 44}a10 10 0 0 1 20 0v2h-20z`; // helmet
}
// 4. Press shop (2026): saw-tooth roof shed, a C-frame press inside the door, a sensor with pings (lit)
{
  const x = LM.press - 150, w = 300, h = 92;
  near += `M${x} ${G}V${G - h}H${x + w}V${G}M${x} ${G - h}` + 'l37.5 -30v30'.repeat(8);
  near += `M${x + 90} ${G}V${G - 64}h120V${G}`; // big door
  const px = x + 150;
  near += `M${px - 34} ${G}V${G - 54}h22v-6h44v60M${px - 12} ${G - 54}v10h22v-10M${px - 6} ${G - 44}v10h10v-10M${px - 40} ${G}h80`; // press frame + ram
  near += `M${px + 28} ${G - 40}h14v12h-14z`; // sensor box
  near += `M${px + 46} ${G - 40}a10 10 0 0 1 0 12M${px + 52} ${G - 44}a16 16 0 0 1 0 20`;
  nearLit.push(`<circle cx="${px + 35}" cy="${G - 34}" r="3.2" fill="${C.accent}"/>`);
  near += windows(x + 18, G - h + 22, 2, 2, 14, 12, 26, 26) + windows(x + w - 58, G - h + 22, 2, 2, 14, 12, 26, 26);
  near += `M${x + w - 30} ${G - h - 30}v-40h16v40`; // chimney
  near += `M${LM.press} ${G + 4}v12`;
}
const years = [['2024', LM.campus], ['2025', LM.terravit], ['2026', LM.press]];
const nearSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 240" preserveAspectRatio="xMinYMax slice" role="img" aria-label="A line-drawn street in time order: Bennett University in 2024, a satellite dish for TerraViT in 2025, a traffic junction watched by cameras, and a press shop with live sensors in 2026.">
<!-- near layer (ink): street, ruler, landmarks. Generated by tools/art/build-art.mjs -->
<g id="city-near">
${P(near, C.ink, C.paper)}
<path d="${dashes}" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-dasharray="2 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
${P(ticks, C.muted)}
${nearLit.join('\n')}
<g fill="${C.muted}" font-family="Archivo, Arial, sans-serif" font-size="13" font-weight="560" font-stretch="112%" text-anchor="middle">${years.map(([y, x]) => `<text x="${x}" y="${G + 31}" data-year="${y}">${y}</text>`).join('')}</g>
</g>
</svg>
`;
writeFileSync(new URL('city-far.svg', OUT), farSvg);
writeFileSync(new URL('city-mid.svg', OUT), midSvg);
writeFileSync(new URL('city-near.svg', OUT), nearSvg);
writeFileSync(new URL('landmarks.json', OUT), JSON.stringify({ width: W, ground: G, landmarks: LM }, null, 1));
console.log('wrote mascot.svg, poses.svg, walk-keys.json, favicon.svg, city-far.svg, city-mid.svg, city-near.svg, landmarks.json');
