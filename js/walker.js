// Tamanna's walker: one SVG rig (a girl in round specs, low ponytail, kurta, tote, cutting chai).
// Joints are driven every frame from 8 walk keys with smooth interpolation, so the gait is
// continuous rather than flip-book. Poses (walk, idle, reach, wave, look) are sets of joint
// angles; when the pose changes the rig crossfades between them instead of snapping.
// Flat fills, no outlines, to sit in the soft 3D street.
const SVGNS = 'http://www.w3.org/2000/svg';
const C = {
  skin: '#C98E66', skin2: '#B57B55', hair: '#2A1F1A', kurta: '#6F9C95', kurta2: '#5C857F', kurtaD: '#4E726D',
  trews: '#3D3A40', trews2: '#2F2C32', shoe: '#F2EEE6', sole: '#CFC8BA', tote: '#D9C5A0', toteD: '#BFA880',
  laptop: '#C9CDD2', spec: '#2A1F1A', tea: '#E39A3B', glass: '#FBF5E8', amber: '#F3B44A', shadow: '#16140E',
};
const L = { thigh: 21, shin: 19, ankle: 2.6, upper: 13, fore: 12, hip: { x: 0, y: -44 }, shoulder: { x: 1, y: -77 }, neck: { x: 1.5, y: -82 } };
// [thigh forward, knee bend, toe pitch] per key: contact, down, passing, up, then the other side
const KEYS = [[24, 3, 14], [14, 14, 0], [2, 5, 0], [-12, 6, -4], [-24, 16, -22], [-14, 44, -30], [8, 58, -10], [24, 24, 6]];
const BOB = [1.2, 2.2, 0, -1.4, 1.2, 2.2, 0, -1.4];
const DEG = Math.PI / 180;

const parts = `
<g id="tw-head">
  <path d="M-3.6 2.4c-1.6-.4-2.4 2.8-.2 3.6" fill="${C.skin2}"/>
  <circle r="11.2" fill="${C.skin}"/>
  <path d="M8.6-8.4A11.6 11.6 0 0 0-11-2.6c-1 4.2.1 8.4 3.6 11.4l2.4-1.4c-1.2-2.6-1.4-5.4.2-7.8 2.2-3.4 7.4-4 13.4-4.9Z" fill="${C.hair}"/>
  <circle cx="3" cy=".6" r="1.25" fill="${C.hair}"/><circle cx="9" cy=".2" r="1.1" fill="${C.hair}"/>
  <circle cx="2.9" cy=".3" r="3.7" fill="${C.glass}" fill-opacity=".28" stroke="${C.spec}" stroke-width="1.3"/>
  <circle cx="9.3" r="3" fill="${C.glass}" fill-opacity=".28" stroke="${C.spec}" stroke-width="1.3"/>
  <path d="M6.6.1c.5-.4.9-.4 1.4-.1M-.8-.2l-4.6.6" fill="none" stroke="${C.spec}" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M4.6-2.4a2.5 2.5 0 0 1 1.4 1.6" fill="none" stroke="${C.amber}" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M7.6 3.6c.6.5 1.2.5 1.6 0" fill="none" stroke="${C.skin2}" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M4.4 6.4c1.5 1.1 3.2 1.1 4.6-.2" fill="none" stroke="#7A3F2C" stroke-width="1.2" stroke-linecap="round"/>
</g>
<g id="tw-tail"><path d="M-1 0C-6.6 1.4-9.4 8-8 15.6c2.4-3.4 4.8-7.6 9.6-12.4Z" fill="${C.hair}"/><path d="M-2.4 1.4l3 1.8" stroke="${C.amber}" stroke-width="1.6" stroke-linecap="round"/></g>
<g id="tw-kurta">
  <path d="M-1.6-4.8h4.6v5.4h-4.6z" fill="${C.skin2}"/>
  <path d="M-6.2-3C-2.4-5.2 4.6-5.4 8.2-2.6l4.4 33.4c.4 2.6-1.4 4.6-3.8 4.6H-8.8c-2.6 0-4.2-2-3.8-4.6L-8.6 0c.2-1.4 1.2-2.4 2.4-3Z" fill="${C.kurta}"/>
  <path d="M-1.8-3.6l2.6 6 2.8-6Z" fill="${C.kurtaD}"/>
  <path d="M-9.6 22.6h21.4l.4 3.2H-10Z" fill="${C.kurta2}" opacity=".7"/>
</g>
<g id="tw-tote">
  <path d="M-11.6-22.6L-2.4-1.6M-4.4-22.4L1.6-1.8" fill="none" stroke="${C.toteD}" stroke-width="1.6" stroke-linecap="round"/>
  <rect x="-16.4" y="-27.4" width="9" height="6.2" rx="1" fill="${C.laptop}"/>
  <rect x="-18.6" y="-23.2" width="14.6" height="16.8" rx="2.6" fill="${C.tote}"/>
  <rect x="-18.6" y="-23.2" width="14.6" height="3.4" rx="1.6" fill="${C.toteD}" opacity=".5"/>
</g>
<g id="tw-thigh-n"><rect x="-4.3" y="-2" width="8.6" height="${L.thigh + 4}" rx="4.3" fill="${C.trews}"/></g>
<g id="tw-thigh-f"><rect x="-4.3" y="-2" width="8.6" height="${L.thigh + 4}" rx="4.3" fill="${C.trews2}"/></g>
<g id="tw-shin-n"><rect x="-3.6" y="-2" width="7.2" height="${L.shin + 3}" rx="3.6" fill="${C.trews}"/></g>
<g id="tw-shin-f"><rect x="-3.6" y="-2" width="7.2" height="${L.shin + 3}" rx="3.6" fill="${C.trews2}"/></g>
<g id="tw-shoe"><path d="M-3.6-1.6h8.8c2.6 0 3.8 2.4 3.2 4.2H-3.8c-.8 0-1.2-4.2.2-4.2Z" fill="${C.shoe}"/><path d="M-3.9 1.4h12.6v1.2H-3.9Z" fill="${C.sole}"/></g>
<g id="tw-sleeve-n"><path d="M-4.6-1.2C-2.2-3.8 2.8-3.8 4.8-1.2L3.6 11.6C1.6 13.2-1.6 13.2-3.4 11.6Z" fill="${C.kurta}"/></g>
<g id="tw-sleeve-f"><path d="M-4.6-1.2C-2.2-3.8 2.8-3.8 4.8-1.2L3.6 11.6C1.6 13.2-1.6 13.2-3.4 11.6Z" fill="${C.kurta2}"/></g>
<g id="tw-fore-n"><rect x="-2.3" y="-1.5" width="4.6" height="${L.fore + 2}" rx="2.3" fill="${C.skin}"/><circle cy="${L.fore + 0.6}" r="2.7" fill="${C.skin}"/></g>
<g id="tw-fore-f"><rect x="-2.3" y="-1.5" width="4.6" height="${L.fore + 2}" rx="2.3" fill="${C.skin2}"/><circle cy="${L.fore + 0.6}" r="2.7" fill="${C.skin2}"/></g>
<g id="tw-chai"><path d="M-3-5.6h6.4l-.9 8.8h-4.6Z" fill="${C.glass}"/><path d="M-2.7-2.6h5.8l-.6 5.8h-4.6Z" fill="${C.tea}"/><path d="M-3-5.6h6.4" stroke="${C.toteD}" stroke-width=".8"/></g>
<g id="tw-hand-open"><path d="M-2.6 0c-.6-3 .4-6.2 1.6-6.4.8-.2 1 1.6 1 3.4.2-2.6.6-5 1.8-5 1 0 1 2.6.8 5 .6-2 1.4-3.6 2.4-3.4 1 .2.6 2.6.2 4.8L3 2.8C1.4 4.6-1.8 4-2.6 0Z" fill="${C.skin}"/></g>`;

function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}
const use = (href, parent, attrs = {}) => el('use', { href: `#${href}`, ...attrs }, parent);

// Forward kinematics: where the lowest sole point sits for a leg angle set.
function soleY(a, k, p) {
  const t = -a, s = t + k;
  const kx = L.hip.x - Math.sin(t * DEG) * L.thigh, ky = L.hip.y + Math.cos(t * DEG) * L.thigh;
  const ax = kx - Math.sin(s * DEG) * L.shin, ay = ky + Math.cos(s * DEG) * L.shin;
  const abs = -p;
  return Math.max(...[[-3.6, 2.6], [8.6, 2.6]].map(([qx, qy]) => ay + qx * Math.sin(abs * DEG) + (qy + L.ankle) * Math.cos(abs * DEG)));
}
const smooth = (t) => t * t * (3 - 2 * t);
function keyAt(phase) { // phase 0..1 over the stride
  const f = ((phase % 1) + 1) % 1 * 8, i = Math.floor(f), t = smooth(f - i), a = KEYS[i], b = KEYS[(i + 1) % 8];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, BOB[i] + (BOB[(i + 1) % 8] - BOB[i]) * t];
}

export function createWalker(host, { label = 'Tamanna walking' } = {}) {
  const svg = el('svg', { viewBox: '-34 -116 76 122', class: 'walker-svg', 'aria-hidden': 'true', focusable: 'false' });
  svg.innerHTML = `<defs>${parts}</defs>`;
  const shadow = el('ellipse', { cx: 2, cy: 0.8, rx: 15, ry: 2.2, fill: C.shadow, 'fill-opacity': 0.12 }, svg);
  const body = el('g', {}, svg);
  const mk = (side) => { // a leg: hip > thigh, knee > shin, ankle > shoe
    const hip = el('g', {}, body), knee = el('g', {}, hip), ankle = el('g', {}, knee);
    use('tw-shoe', ankle); use(`tw-shin-${side}`, knee); use(`tw-thigh-${side}`, hip);
    return { hip, knee, ankle };
  };
  const mkArm = (side) => {
    const sh = el('g', {}, body), el2 = el('g', {}, sh);
    use(`tw-fore-${side}`, el2);
    const hand = el('g', {}, el2); // after the forearm, so the chai sits in front of it
    use(`tw-sleeve-${side}`, sh);
    return { sh, el: el2, hand };
  };
  const armF = mkArm('f');
  const legF = mk('f');
  const tote = el('g', {}, body); use('tw-tote', tote, { transform: 'translate(0 -46)' });
  const legN = mk('n');
  use('tw-kurta', body, { transform: 'translate(0 -77)' });
  const head = el('g', {}, body), tail = el('g', {}, head); use('tw-tail', tail); use('tw-head', head, { transform: 'translate(1 -10)' });
  // eyelids, shown for a blink
  const lids = el('g', { style: 'display:none' }, head);
  el('ellipse', { cx: 4, cy: -9.5, rx: 1.75, ry: 1.6, fill: C.skin }, lids);
  el('ellipse', { cx: 10, cy: -9.85, rx: 1.6, ry: 1.5, fill: C.skin }, lids);
  el('path', { d: 'M2.4-9.3q1.6.9 3.2 0M8.5-9.6q1.5.8 3 0', fill: 'none', stroke: C.hair, 'stroke-width': 0.9, 'stroke-linecap': 'round' }, lids);
  const armN = mkArm('n');
  const chai = el('g', {}, armN.hand); use('tw-chai', chai);
  const wave = el('g', { style: 'display:none' }, armN.hand); use('tw-hand-open', wave);
  host.appendChild(svg);
  host.setAttribute('aria-label', label);

  const setLeg = (leg, a, k, p) => {
    leg.hip.setAttribute('transform', `translate(${L.hip.x} ${L.hip.y}) rotate(${(-a).toFixed(2)})`);
    leg.knee.setAttribute('transform', `translate(0 ${L.thigh}) rotate(${k.toFixed(2)})`);
    leg.ankle.setAttribute('transform', `translate(0 ${L.shin + L.ankle}) rotate(${(a - k - p).toFixed(2)})`);
  };
  const setArm = (arm, U, E, handRot) => {
    arm.sh.setAttribute('transform', `translate(${L.shoulder.x} ${L.shoulder.y}) rotate(${(-U).toFixed(2)})`);
    arm.el.setAttribute('transform', `translate(0 ${L.upper - 1}) rotate(${(-E).toFixed(2)})`);
    arm.hand.setAttribute('transform', `translate(0 ${L.fore + 0.6}) rotate(${handRot.toFixed(2)})`);
  };

  /* ---------------- poses: every pose is the same set of numbers, so any two can be mixed */
  const TAU = Math.PI * 2;
  // n, f: near and far leg [thigh, knee, toe]. U, E: shoulder and elbow [near, far]. h: extra hand turn [near, far]
  function solve(pose, phase, t, holding) {
    if (pose === 'walk') {
      const kn = keyAt(phase), kf = keyAt(phase + 0.5);
      const n = kn.slice(0, 3), f = kf.slice(0, 3);
      const sw = Math.sin(phase * TAU * 2);
      return {
        n, f, bob: kn[3], dy: 0, lean: 3, tilt: sw * 1.1, tail: 4 + Math.sin(phase * TAU * 2 - 0.8) * 5, tote: sw * -2.4,
        U: [holding ? -0.25 * n[0] + 8 : -0.55 * n[0], -0.55 * f[0]],
        E: [holding ? 70 : 14 + Math.max(0, -0.55 * n[0]) * 0.6, 16 + Math.max(0, -0.55 * f[0]) * 0.6],
        h: [0, 0],
      };
    }
    const breath = Math.sin(t * TAU / 3.4);
    const base = {
      n: [3, 2, 0], f: [-5, 4, 0], bob: 0, dy: breath * 0.45, lean: breath * 0.5, tilt: Math.sin(t * TAU / 5.6) * 1.2,
      tail: 3 + Math.sin(t * TAU / 2.7) * 2.2, tote: 0,
      U: holding ? [10, 2 + breath] : [3 + breath, 2 + breath], E: holding ? [96, 8] : [9, 7], h: [0, 0],
    };
    if (pose === 'look') return { ...base, tilt: 7 + Math.sin(t * TAU / 5.6) * 1.5, lean: 2 + breath * 0.5 };
    if (pose === 'reach') {
      // setting the chai down on the desk: lean in, arm straight out and down, eyes on the cup
      return { ...base, n: [10, 12, 0], f: [-7, 9, 0], lean: 8, tilt: 9, U: [52, 4], E: [10, 8], dy: 0 };
    }
    if (pose === 'wave') {
      const w = t * TAU * 1.25;       // one easy wave takes about 0.8 s
      return {
        ...base, lean: -2 + Math.sin(w * 2) * 0.2, tilt: -3 + Math.sin(w - 0.9) * 0.8, dy: Math.sin(w * 2) * 0.12,
        tail: 3 + Math.sin(w - 1.4) * 1.6,
        // elbow out in front at chest height, forearm up and forward, so the hand waves clear of her face
        U: [96 + Math.sin(w + 0.5) * 2, -2], E: [46 + Math.sin(w) * 15, 7], h: [Math.sin(w - 0.7) * 8, 0],
      };
    }
    return base; // idle
  }
  const lerp = (a, b, k) => a + (b - a) * k;
  function mix(a, b, k) {
    const o = {};
    for (const key in b) o[key] = Array.isArray(b[key]) ? b[key].map((v, i) => lerp(a[key][i], v, k)) : lerp(a[key], b[key], k);
    return o;
  }
  const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  /* ---------------- blinking, on its own clock */
  let nextBlink = performance.now() + 1800 + Math.random() * 2500, blinkUntil = 0;
  function blink(now) {
    if (now > nextBlink) { blinkUntil = now + 120; nextBlink = now + (Math.random() < 0.18 ? 260 : 2400 + Math.random() * 3200); }
    lids.style.display = now < blinkUntil ? '' : 'none';
  }

  let clock = 0, cur = null, from = null, lastPose = null, k = 1, dur = 0.3;
  // phase: stride position 0..1. pose: 'walk' | 'idle' | 'look' | 'reach' | 'wave'.
  // holding: false once the chai is put down. dt: seconds since the last draw, which turns on
  // the crossfade between poses and the pose clock. t: a fixed pose time (for stills).
  function draw(phase, pose = 'walk', { holding = true, dt, t } = {}) {
    if (dt != null) clock += dt;
    const target = solve(pose, phase, t ?? clock, holding);
    if (dt != null && cur && pose !== lastPose) {
      from = cur; k = 0;
      dur = pose === 'wave' ? 0.42 : lastPose === 'wave' ? 0.45 : pose === 'reach' || lastPose === 'reach' ? 0.38 : 0.3;
    }
    lastPose = pose;
    if (dt != null && k < 1 && from) { k = Math.min(1, k + dt / dur); cur = mix(from, target, easeIO(k)); }
    else cur = target;
    const P = cur;
    const lift = -Math.max(soleY(...P.n), soleY(...P.f)) - P.dy;
    body.setAttribute('transform', `translate(0 ${lift.toFixed(2)}) rotate(${P.lean.toFixed(2)} 0 -44)`);
    setLeg(legF, ...P.f); setLeg(legN, ...P.n);
    tote.setAttribute('transform', `rotate(${P.tote.toFixed(2)} ${L.shoulder.x} ${L.shoulder.y})`);
    head.setAttribute('transform', `translate(${L.neck.x} ${L.neck.y}) rotate(${P.tilt.toFixed(2)})`);
    tail.setAttribute('transform', `translate(-6 -2) rotate(${P.tail.toFixed(2)})`);
    setArm(armF, P.U[1], P.E[1], P.U[1] + P.E[1] + P.h[1]);
    const waving = pose === 'wave' || P.U[0] > 60; // the open hand until the arm is down again
    chai.style.display = waving || !holding ? 'none' : '';
    wave.style.display = waving ? '' : 'none';
    setArm(armN, P.U[0], P.E[0], P.U[0] + P.E[0] + P.h[0]);
    shadow.setAttribute('rx', (15 - Math.max(0, -P.bob) * 0.6 - P.dy * 0.3).toFixed(2));
    blink(performance.now());
  }
  draw(0, 'idle');
  return { draw, svg };
}
