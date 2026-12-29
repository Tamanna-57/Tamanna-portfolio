// The six cards that stand for a project on the Work wall: its real screens, and cards drawn in the
// project's own colour (name, numbers, what it is built with). Everything is painted on a canvas, on
// a card 300 units tall, so the wall can bend it. Baked to assets/cards by tools/cards/bake.mjs.
const INK = '#16140E', CREAM = '#FFFCF0';
export const WIDE = 1.56, SQ = 1;

const font = (px, w = 500) => `${w} ${px}px "General Sans", "Helvetica Neue", Arial, sans-serif`;
const images = new Map();
function loadImage(src) {
  if (!images.has(src)) images.set(src, (async () => { const im = new Image(); im.src = src; await im.decode(); return im; })().catch(() => { images.delete(src); return null; }));
  return images.get(src);
}
function wrap(g, text, max) {
  const lines = []; let line = '';
  for (const word of text.split(' ')) { const t = line ? `${line} ${word}` : word; if (line && g.measureText(t).width > max) { lines.push(line); line = word; } else line = t; }
  return [...lines, line];
}
// the largest size at which the text fits the box, wrapped
function fit(g, text, max, tall, from, lead = 1.02) {
  let px = from, lines;
  do { g.font = font(px); lines = wrap(g, text, max); if (lines.length * px * lead <= tall && lines.every((l) => g.measureText(l).width <= max)) break; px -= 2; } while (px > 16);
  return { px, lines };
}
const mixHex = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;
const fill = (g, w, c) => { g.fillStyle = c; g.fillRect(0, 0, w, 300); };
function cover(g, im, x, y, w, h) {
  const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k;
  g.drawImage(im, (im.naturalWidth - sw) / 2, 0, sw, sh, x, y, w, h);
}
// a floor of light behind an object, so the flat colour has some depth
function room(g, w, p) {
  const l = g.createLinearGradient(0, 0, w * 0.4, 300);
  l.addColorStop(0, mixHex(p.panel, '#FFFFFF', 0.14)); l.addColorStop(1, mixHex(p.panel, '#000000', 0.24));
  g.fillStyle = l; g.fillRect(0, 0, w, 300);
}

// the first card starts on the first frame of its film, so nothing jumps when the film begins
const screen = (i, film) => ({ srcs: (p) => [film ? `assets/reels/${p.id}.webp` : p.shots[i][0]], paint(g, w, p, [im]) { fill(g, w, p.panel); if (im) cover(g, im, 0, 0, w, 300); } });
// a drawn diagram keeps all of its edges
const plate = (i) => ({ srcs: (p) => [p.shots[i][0]], paint(g, w, p, [im]) {
  room(g, w, p); if (!im) return;
  const iw = w - 56, ih = iw * im.naturalHeight / im.naturalWidth, k = Math.min(1, 256 / ih);
  g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 40; g.shadowOffsetY = 16; g.drawImage(im, (w - iw * k) / 2, (300 - ih * k) / 2, iw * k, ih * k);
} });
// a laptop standing on the project's colour, running past the bottom of the card
const laptop = (i) => ({ srcs: (p) => [p.shots[i][0]], paint(g, w, p, [im]) {
  room(g, w, p);
  const lw = w * 0.8, lh = lw * 0.625;
  g.translate(w * 0.52, 178); g.rotate(-0.1);
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 60; g.shadowOffsetY = 26;
  g.fillStyle = '#1B1A18'; g.beginPath(); g.roundRect(-lw / 2 - 9, -lh / 2 - 9, lw + 18, lh + 20, 11); g.fill();
  g.shadowColor = 'transparent';
  if (im) { g.save(); g.beginPath(); g.roundRect(-lw / 2, -lh / 2, lw, lh, 3); g.clip(); cover(g, im, -lw / 2, -lh / 2, lw, lh); g.restore(); }
  g.fillStyle = '#B9B5AC'; g.beginPath(); g.roundRect(-lw / 2 - 40, lh / 2 + 11, lw + 80, 12, [1, 1, 9, 9]); g.fill();
  g.fillStyle = '#8F8B82'; g.fillRect(-34, lh / 2 + 11, 68, 4);
} });
const phone = { srcs: (p) => [p.phone], paint(g, w, p, [im]) {
  room(g, w, p);
  const pw = 132, ph = pw * 2.162;
  g.translate(w / 2, 172); g.rotate(0.13);
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 50; g.shadowOffsetY = 24;
  g.fillStyle = '#141310'; g.beginPath(); g.roundRect(-pw / 2 - 5, -ph / 2 - 5, pw + 10, ph + 10, 21); g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, 16); g.clip(); if (im) cover(g, im, -pw / 2, -ph / 2, pw, ph);
} };
const name = { paint(g, w, p) {
  fill(g, w, p.panel); g.fillStyle = p.on; g.letterSpacing = '-1.4px';
  const { px, lines } = fit(g, p.title, w - 48, 190, 54);
  lines.forEach((l, i) => g.fillText(l, 24, 24 + px * 0.86 + i * px * 1.02));
  g.letterSpacing = '0px'; g.font = font(13, 400);
  const role = wrap(g, p.role, w - 60); role.forEach((l, i) => g.fillText(l, 24, 276 - (role.length - 1 - i) * 18));
} };
const numbers = { paint(g, w, p) {
  fill(g, w, CREAM); g.fillStyle = INK;
  const [[v, l], ...rest] = p.numbers;
  g.letterSpacing = '-2.4px'; const { px } = fit(g, v, w - 40, 100, 88); g.fillText(v, 21, 24 + px * 0.8);
  g.letterSpacing = '0px'; g.font = font(15, 400); wrap(g, l, w - 48).forEach((t, i) => g.fillText(t, 24, 50 + px * 0.8 + i * 20));
  rest.forEach(([a, b], i) => {
    const y = 300 - 24 - (rest.length - 1 - i) * 62;
    g.fillStyle = 'rgba(22,20,14,.18)'; g.fillRect(24, y - 48, w - 48, 1);
    g.fillStyle = INK; g.letterSpacing = '-0.6px'; g.font = font(22); g.fillText(a, 24, y - 20);
    g.letterSpacing = '0px'; g.font = font(13, 400); g.fillText(b, 24, y);
  });
} };
const built = { paint(g, w, p) {
  const bg = mixHex(p.panel, '#0B0A07', 0.62), to = 300 - 24;
  fill(g, w, bg); g.fillStyle = CREAM; g.font = font(13, 400); g.fillText('Built with', 24, 36);
  const step = Math.min(36, 214 / p.stack.length); g.letterSpacing = '-0.6px';
  p.stack.forEach((t, i) => { let px = Math.min(27, step * 0.86); g.font = font(px); while (g.measureText(t).width > w - 44) g.font = font(px -= 1); g.fillText(t, 23, to - (p.stack.length - 1 - i) * step); });
} };
const words = (pick) => ({ paint(g, w, p) {
  fill(g, w, mixHex(p.panel, '#FFFFFF', 0.7)); g.fillStyle = INK; g.letterSpacing = '-0.6px';
  const { px, lines } = fit(g, pick(p), w - 48, 250, w > 320 ? 38 : 36, 1.12);
  lines.forEach((l, i) => g.fillText(l, 24, 24 + px * 0.84 + i * px * 1.12));
} });

/* wide, square, square; then square, square, wide. The strongest picture opens, a second one closes. */
export function cardsOf(p) {
  const isPlate = (i) => (p.plate || []).includes(i);
  const real = p.shots.map((_, i) => i).filter((i) => !isPlate(i));
  const first = real.length ? screen(real[0], p.reel) : plate(0);
  const last = real.length > 1 ? laptop(real[1]) : real.length ? laptop(real[0]) : words((q) => q.lede);
  const left = [];
  if (p.phone) left.push(phone);
  if (p.numbers) left.push(numbers);
  if (real.length > 2) left.push(screen(real[2]));
  left.push(words((q) => q.points[0]), words((q) => q.points[1] || q.lede));
  const [a, b] = left;
  return [first, name, a, b, built, last].map((c, i) => ({ ...c, ar: i === 0 || i === 5 ? WIDE : SQ }));
}

// paints one card; `tall` is its height in pixels
export async function paintCard(card, p, tall) {
  const ims = card.srcs ? await Promise.all(card.srcs(p).map(loadImage)) : [];
  const c = document.createElement('canvas'); c.height = tall; c.width = Math.round(tall * card.ar);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.scale(tall / 300, tall / 300); card.paint(g, 300 * card.ar, p, ims);
  return c;
}
export const fontsReady = () => Promise.all([document.fonts.load(font(20)), document.fonts.load(font(20, 400))]).catch(() => {});
