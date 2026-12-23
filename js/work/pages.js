// The work book's pages: what each spread says, and how one page is painted.
// Every fact here comes from Tamanna's resume, her repositories' READMEs or her live sites.

export const PAGE_W = 1024;
export const PAGE_H = 768;

const C = {
  paper: '#FBF7E6', rule: 'rgba(22,20,14,0.045)', ink: '#16140E', ink2: '#57534A', ink3: '#8B8577',
  amber: '#F3B44A', amber2: '#C77E0A', amberLt: '#F9CB80', white: '#FFFEFA', line: 'rgba(22,20,14,0.16)',
  fill: '#F1EAD5', fill2: '#E9E1C8', sage: '#8DB38A',
};
const SANS = '"General Sans", "Helvetica Neue", Helvetica, Arial, sans-serif';

export const CHAPTERS = { web: 'Websites', ai: 'AI and ML', floor: 'Factory floor and hardware' };

export const SPREADS = [
  { kind: 'opening' },
  {
    kind: 'project', ch: 'web', title: 'Khandelwal Busar Group', when: '2026',
    role: 'Website for a family of steel companies',
    lede: 'One site for the group that rolls, galvanises, presses and welds steel for India\u2019s automotive, power and telecom makers.',
    points: ['The group\u2019s story told as you scroll, year by year', 'Each company in the group, with what it makes', 'Scroll-driven motion built with GSAP'],
    stack: 'Vite, GSAP',
    figure: { type: 'site', tall: 'assets/book/kbg-tall.webp', caption: 'khandelwal-busar-group.vercel.app' },
    links: [['Visit the site', 'https://khandelwal-busar-group.vercel.app']],
  },
  {
    kind: 'project', ch: 'web', title: 'KBI Wires', when: 'Feb to Apr 2026',
    role: 'Website revamp, at Lehar Technologies',
    lede: 'A new website for the galvanised wire business of KBI\u2019s plant in Alwar: steel tape, wire and strip for cable armour.',
    points: ['A 3D intro of the wire line, with a way to skip it', 'On desktop, scrolling moves the page sideways through seven sections', 'A thin wire under the header draws itself as you go'],
    stack: 'Vite, Three.js, GSAP',
    figure: { type: 'site', tall: 'assets/book/kbiwires-tall.webp', caption: 'kbi-wires.vercel.app' },
    links: [['Visit the site', 'https://kbi-wires.vercel.app']],
  },
  {
    kind: 'project', ch: 'web', title: 'Metal Coatings (India) Ltd', when: 'May 2026 to now',
    role: 'Company website, as an SDE intern',
    lede: 'The company site rebuilt with an interactive Three.js model, and an editor the office uses without calling a developer.',
    points: ['Edit mode: click any text to type, change images, reorder lists', 'Investor filings uploaded, replaced and archived by date', 'Reads the annual report PDF and updates the figures after a check'],
    stack: 'Next.js, TypeScript, Tailwind, Three.js, Google Cloud Storage',
    figure: { type: 'site', tall: 'assets/book/mcil-tall.webp', caption: 'mcil-website.vercel.app' },
    links: [['Visit the site', 'https://mcil-website.vercel.app']],
  },
  {
    kind: 'project', ch: 'web', title: 'More sites', when: '2024 to 2026',
    role: 'Seven more, all live',
    lede: 'From a home bakery to a video-call app: smaller sites and web apps I built and put online.',
    points: ['VectorShift, Bakes by Mom and Neuvia', 'Velcoris Industries and Zoomeet', 'Smriti and SoftMatch'],
    stack: 'React, Next.js, Tailwind, Vercel',
    figure: {
      type: 'grid', items: [
        ['VectorShift', 'assets/screens/vectorshift-1.webp'], ['Bakes by Mom', 'assets/screens/bakes-1.webp'],
        ['Neuvia', 'assets/screens/neuvia-1.webp'], ['Velcoris Industries', 'assets/screens/velcoris-1.webp'],
        ['Zoomeet', 'assets/screens/zoomeet-1.webp'], ['Smriti', 'assets/screens/smriti-1.webp'],
        ['SoftMatch', 'assets/screens/softmatch-1.webp'],
      ],
    },
    links: [['Bakes by Mom', 'https://bakesbymom-msbw.vercel.app/'], ['Zoomeet', 'https://zoom-clone-six-wine.vercel.app/']],
  },
  {
    kind: 'project', ch: 'ai', title: 'Traffic Violation AI', when: 'Project',
    role: 'Four YOLO detectors and a classifier, one dashboard',
    lede: 'Upload a photo or a video and every model runs on it: an annotated result, a summary per class and a CSV of every detection.',
    numbers: [['99.8%', 'precision, parking model'], ['285', 'frames per second'], ['92.1%', 'mAP@50, driver monitoring']],
    points: ['An 8-class violation detector on 6,724 annotated images'],
    stack: 'PyTorch, YOLO, PaddleOCR, Gradio',
    figure: { type: 'table' },
    links: [['Code on GitHub', 'https://github.com/Tamanna-57/traffic-violation-ai']],
  },
  {
    kind: 'project', ch: 'ai', title: 'Prakriva', when: 'Project',
    role: 'Ayurvedic diet and maternal health platform',
    lede: 'Patients log meals, feedback and vitals. Doctors build diet charts with Gemini, filtered by each patient\u2019s pantry and allergies.',
    numbers: [['8', 'pregnancy risks scored'], ['0.823', 'ROC-AUC, gestational diabetes'], ['780K+', 'recipes to draw from']],
    points: ['Every record behind Postgres row-level security'],
    stack: 'React, TypeScript, Flask, Supabase, XGBoost, Gemini',
    figure: { type: 'prakriva' },
    links: [],
  },
  {
    kind: 'project', ch: 'ai', title: 'TerraViT', when: '2025',
    role: 'AI climate intelligence system',
    lede: 'Climate monitoring with Vision Transformers on satellite imagery, to find environmental change and explain it.',
    numbers: [['3rd', 'Project Showcase 2.0, Global AI Summit 2025']],
    points: [],
    stack: 'PyTorch, FastAPI, Next.js',
    figure: { type: 'award' },
    links: [],
  },
  {
    kind: 'project', ch: 'floor', title: 'MES and live press data', when: 'May 2026 to now',
    role: 'Backend and IoT, at Metal Coatings (India) Ltd',
    lede: 'Ten-plus connected portals for the plant, and a live pipeline from the presses to the people who run them.',
    numbers: [['10+', 'MES portals'], ['14+', 'presses streaming over MQTT'], ['30s to 6s', 'dashboard load']],
    points: ['eWayBill and GABA invoicing, biometric attendance, 5 QR fault stations'],
    stack: 'MQTT, REST APIs, Google Cloud: VMs, Firestore, Firebase',
    figure: { type: 'mes' },
    links: [],
  },
  {
    kind: 'project', ch: 'floor', title: 'GWS ERP and customer portal', when: 'Feb to Apr 2026',
    role: 'For KBI\u2019s Alwar plant, at Lehar Technologies',
    lede: 'An ERP that tracks operations on the galvanised wire line, and a portal where customers follow their own stock and production.',
    numbers: [['20+', 'customers on the portal, Havells among them']],
    points: ['GWS stands for galvanised wire steel', 'Customers check inventory and production themselves'],
    stack: '',
    figure: { type: 'gws' },
    links: [],
  },
  {
    kind: 'project', ch: 'floor', title: 'Luma', when: 'Project',
    role: 'Smart blind stick',
    lede: 'An ESP32 stick that feels for obstacles and puddles, shares its location and warns with a quiet buzz first.',
    numbers: [['2 to 300 cm', 'obstacle range'], ['under 1s', 'alert response']],
    points: ['Emergency button with buzzer and vibration feedback'],
    stack: 'ESP32, ultrasonic and rain sensors, GPS, vibration motor',
    figure: { type: 'luma' },
    links: [],
  },
  { kind: 'end' },
];

/* ------------------------------------------------ painting helpers */
let fontsReady = null;
export function loadFonts() {
  if (!fontsReady) {
    fontsReady = Promise.all(['400', '500', '600'].map((w) => document.fonts.load(`${w} 40px "General Sans"`)))
      .catch(() => null);
  }
  return fontsReady;
}

const images = new Map();
export function loadImage(src) {
  if (!images.has(src)) {
    images.set(src, new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    }));
  }
  return images.get(src);
}

function font(ctx, size, weight = 400, track = 0) {
  ctx.font = `${weight} ${size}px ${SANS}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${track}px`;
}
function wrap(ctx, text, width) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > width && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
function lines(ctx, list, x, y, lh) { list.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return y + list.length * lh; }
function box(ctx, x, y, w, h, stroke = C.line, fill = null, lw = 2) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw);
}
function arrow(ctx, x1, y1, x2, y2, color = C.ink3) {
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 11 * Math.cos(a - 0.45), y2 - 11 * Math.sin(a - 0.45));
  ctx.lineTo(x2 - 11 * Math.cos(a + 0.45), y2 - 11 * Math.sin(a + 0.45));
  ctx.closePath(); ctx.fill();
}

/* the paper itself: warm stock, faint ruling, the page number at the outer corner */
function paper(ctx, side, no) {
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  ctx.fillStyle = C.rule;
  for (let y = 64; y < PAGE_H - 40; y += 32) ctx.fillRect(0, y, PAGE_W, 1);
  if (no != null) {
    font(ctx, 20, 500); ctx.fillStyle = C.ink3; ctx.textBaseline = 'alphabetic';
    ctx.textAlign = side === 'left' ? 'left' : 'right';
    ctx.fillText(String(no), side === 'left' ? 72 : PAGE_W - 72, PAGE_H - 40);
    ctx.textAlign = 'left';
  }
}
// text column: the gutter (inner) side gets the wider margin
const col = (side) => (side === 'left' ? { x: 76, w: PAGE_W - 76 - 96 } : { x: 96, w: PAGE_W - 96 - 76 });

/* ------------------------------------------------ the pages */
function contents(ctx) {
  paper(ctx, 'left', null);
  const { x, w } = col('left');
  const hits = [];
  font(ctx, 54, 600, -1); ctx.fillStyle = C.ink; ctx.fillText('Contents', x, 128);
  font(ctx, 22, 400); ctx.fillStyle = C.ink3; ctx.fillText('Things I built and shipped, 2024 to 2026', x, 166);
  let y = 226;
  for (const [ch, name] of Object.entries(CHAPTERS)) {
    font(ctx, 21, 500, 0.2); ctx.fillStyle = C.amber2; ctx.fillText(name, x, y); y += 40;
    SPREADS.forEach((sp, i) => {
      if (sp.ch !== ch) return;
      const no = String(i * 2);
      font(ctx, 25, 500); ctx.fillStyle = C.ink;
      ctx.fillText(sp.title, x, y);
      const tw = ctx.measureText(sp.title).width;
      font(ctx, 22, 500); ctx.textAlign = 'right'; ctx.fillStyle = C.ink2; ctx.fillText(no, x + w, y); ctx.textAlign = 'left';
      const nw = ctx.measureText(no).width;
      ctx.fillStyle = 'rgba(22,20,14,0.28)';
      for (let d = x + tw + 14; d < x + w - nw - 12; d += 9) ctx.fillRect(d, y - 6, 2, 2);
      hits.push({ spread: i, x0: x - 8, x1: x + w + 8, y0: y - 30, y1: y + 10 });
      y += 38;
    });
    y += 16;
  }
  return { hits };
}

function intro(ctx, walkerImg) {
  paper(ctx, 'right', 1);
  const { x, w } = col('right');
  font(ctx, 64, 600, -1.5); ctx.fillStyle = C.ink; ctx.fillText('The work book', x, 150);
  font(ctx, 24, 500); ctx.fillStyle = C.amber2; ctx.fillText('Tamanna Arora', x, 194);
  font(ctx, 28, 400); ctx.fillStyle = C.ink2;
  let y = lines(ctx, wrap(ctx, 'Everything I\u2019ve built between 2024 and 2026: websites for real companies, models I trained and measured, and software for a factory floor.', w - 210), x, 262, 42);
  font(ctx, 22, 400); ctx.fillStyle = C.ink3;
  lines(ctx, wrap(ctx, 'Pick a line on the contents page, or turn the pages: click a page, drag its corner or use the arrow keys.', w - 260), x, y + 34, 34);
  if (walkerImg) ctx.drawImage(walkerImg, PAGE_W - 300, PAGE_H - 392, 230, 369);
}

function project(ctx, sp, no) {
  paper(ctx, 'left', no);
  const { x, w } = col('left');
  font(ctx, 21, 500, 0.2); ctx.fillStyle = C.amber2; ctx.fillText(CHAPTERS[sp.ch], x, 96);
  font(ctx, 21, 500); ctx.fillStyle = C.ink3; ctx.textAlign = 'right'; ctx.fillText(sp.when, x + w, 96); ctx.textAlign = 'left';
  let size = 60;
  font(ctx, size, 600, -1.4);
  while (ctx.measureText(sp.title).width > w && size > 44) { size -= 2; font(ctx, size, 600, -1.2); }
  ctx.fillStyle = C.ink; ctx.fillText(sp.title, x, 170);
  font(ctx, 25, 500); ctx.fillStyle = C.ink2; ctx.fillText(sp.role, x, 214);
  font(ctx, 29, 400); ctx.fillStyle = C.ink2;
  let y = lines(ctx, wrap(ctx, sp.lede, w - 20).slice(0, 4), x, 276, 42);
  if (sp.numbers && sp.numbers.length) {
    y += 14;
    ctx.fillStyle = C.line; ctx.fillRect(x, y, w, 2);
    const cw = w / 3;
    let bottom = y;
    sp.numbers.forEach(([v, l], i) => {
      const cx = x + i * cw;
      const span = sp.numbers.length === 1 ? w : cw - 24;
      font(ctx, 46, 600, -1.2); ctx.fillStyle = C.ink; ctx.fillText(v, cx, y + 62);
      font(ctx, 21, 400); ctx.fillStyle = C.ink3;
      bottom = Math.max(bottom, lines(ctx, wrap(ctx, l, span).slice(0, 2), cx, y + 96, 28));
    });
    y = bottom + 10;
  }
  if (sp.points && sp.points.length) {
    y += 22;
    font(ctx, 25, 400);
    for (const p of sp.points) {
      const ls = wrap(ctx, p, w - 30);
      if (y + ls.length * 35 > PAGE_H - 112) break;
      ctx.fillStyle = C.amber; ctx.fillRect(x, y - 16, 9, 9);
      ctx.fillStyle = C.ink; y = lines(ctx, ls, x + 26, y, 35) + 8;
    }
  }
  if (sp.stack) {
    font(ctx, 20, 500); ctx.fillStyle = C.ink3;
    const s = wrap(ctx, `Built with ${sp.stack}`, w);
    lines(ctx, s.slice(-2), x, PAGE_H - 84 - (Math.min(s.length, 2) - 1) * 27, 27);
  }
}

/* a photograph of the live site, taped in: returns where the photo sits, for the hover scroll */
const PHOTO = { cx: 512, cy: 352, w: 760, h: 470, rot: -0.019, border: 16 };
function sitePhoto(ctx, sp, img, no, hoverable) {
  paper(ctx, 'right', no);
  const P = PHOTO;
  ctx.save();
  ctx.translate(P.cx, P.cy); ctx.rotate(P.rot);
  ctx.shadowColor = 'rgba(40,30,12,0.18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.fillStyle = C.white; ctx.fillRect(-P.w / 2 - P.border, -P.h / 2 - P.border, P.w + P.border * 2, P.h + P.border * 2);
  ctx.shadowColor = 'transparent';
  if (img) {
    const sh = img.width * (P.h / P.w);
    ctx.drawImage(img, 0, 0, img.width, Math.min(sh, img.height), -P.w / 2, -P.h / 2, P.w, P.h);
  } else { ctx.fillStyle = C.fill; ctx.fillRect(-P.w / 2, -P.h / 2, P.w, P.h); }
  // two strips of amber tape
  for (const [tx, r] of [[-P.w / 2 + 30, -0.62], [P.w / 2 - 30, 0.56]]) {
    ctx.save(); ctx.translate(tx, -P.h / 2 - 6); ctx.rotate(r);
    ctx.fillStyle = 'rgba(249,203,128,0.82)'; ctx.fillRect(-62, -17, 124, 34);
    ctx.fillStyle = 'rgba(199,126,10,0.10)'; ctx.fillRect(-62, -17, 124, 3);
    ctx.restore();
  }
  ctx.restore();
  font(ctx, 22, 500); ctx.fillStyle = C.ink2; ctx.fillText(sp.figure.caption, 96, 664);
  if (hoverable) { font(ctx, 20, 400); ctx.fillStyle = C.ink3; ctx.textAlign = 'right'; ctx.fillText('Hover the photo to scroll the site', PAGE_W - 76, 664); ctx.textAlign = 'left'; }
  return { ...P };
}

function grid(ctx, sp, imgs, no) {
  paper(ctx, 'right', no);
  font(ctx, 30, 600, -0.6); ctx.fillStyle = C.ink; ctx.fillText('Also live on the web', 96, 118);
  const tw = 186, th = 140, gap = 22, x0 = 96, y0 = 168;
  sp.figure.items.forEach(([name], i) => {
    const r = Math.floor(i / 4), c = i % 4;
    const x = x0 + c * (tw + gap), y = y0 + r * (th + 92);
    ctx.save(); ctx.translate(x + tw / 2, y + th / 2); ctx.rotate(((i * 37) % 7 - 3) * 0.004);
    ctx.shadowColor = 'rgba(40,30,12,0.14)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.fillStyle = C.white; ctx.fillRect(-tw / 2 - 8, -th / 2 - 8, tw + 16, th + 16);
    ctx.shadowColor = 'transparent';
    if (imgs[i]) ctx.drawImage(imgs[i], -tw / 2, -th / 2, tw, th); else { ctx.fillStyle = C.fill; ctx.fillRect(-tw / 2, -th / 2, tw, th); }
    ctx.restore();
    font(ctx, 19, 500); ctx.fillStyle = C.ink2; ctx.fillText(name, x, y + th + 40);
  });
}

function table(ctx, no) {
  paper(ctx, 'right', no);
  const x = 96, w = PAGE_W - 96 - 76;
  font(ctx, 30, 600, -0.6); ctx.fillStyle = C.ink; ctx.fillText('What runs in the dashboard', x, 118);
  const rows = [
    ['Helmet violations', 'YOLOv11m', 'helmet, no helmet, plate'],
    ['Driver monitoring', 'YOLOv8n', 'eyes, phone, seatbelt'],
    ['Illegal parking', 'YOLOv11m', 'cars, bikes, buses, trucks'],
    ['Signals and signs', 'YOLOv8m', 'red light, stop line, wrong side'],
    ['Vehicle type', 'Keras CNN', '15 vehicle classes'],
    ['Number plates', 'PaddleOCR', 'reads the plate text'],
  ];
  const cx = [x, x + 300, x + 486];
  let y = 172;
  font(ctx, 19, 500); ctx.fillStyle = C.ink3;
  ['Model', 'Built on', 'Finds'].forEach((h, i) => ctx.fillText(h, cx[i], y));
  y += 18; ctx.fillStyle = C.line; ctx.fillRect(x, y, w, 2);
  for (const r of rows) {
    y += 44;
    font(ctx, 23, 500); ctx.fillStyle = C.ink; ctx.fillText(r[0], cx[0], y);
    font(ctx, 21, 500); ctx.fillStyle = C.amber2; ctx.fillText(r[1], cx[1], y);
    font(ctx, 21, 400); ctx.fillStyle = C.ink2; ctx.fillText(r[2], cx[2], y);
    y += 20; ctx.fillStyle = 'rgba(22,20,14,0.08)'; ctx.fillRect(x, y, w, 1);
  }
  box(ctx, x, 598, w, 70, C.line, C.fill);
  font(ctx, 21, 500); ctx.fillStyle = C.ink2;
  ctx.fillText('In: a photo or a video.  Out: annotated frames and a CSV.', x + 22, 641);
}

function node(ctx, x, y, w, h, title, body, accent = false) {
  box(ctx, x, y, w, h, accent ? C.amber2 : C.line, accent ? '#FBEBCB' : C.white);
  font(ctx, 23, 600, -0.3); ctx.fillStyle = C.ink; ctx.fillText(title, x + 18, y + 38);
  font(ctx, 19, 400); ctx.fillStyle = C.ink2;
  lines(ctx, wrap(ctx, body, w - 36), x + 18, y + 68, 26);
}

function prakriva(ctx, no) {
  paper(ctx, 'right', no);
  font(ctx, 30, 600, -0.6); ctx.fillStyle = C.ink; ctx.fillText('Two portals, one record', 96, 118);
  node(ctx, 96, 160, 330, 150, 'Patients', 'Log meals, feedback and vitals every day.');
  node(ctx, 598, 160, 330, 150, 'Doctors', 'Generate and edit diet charts with Gemini.');
  arrow(ctx, 432, 236, 590, 236, C.ink3);
  arrow(ctx, 590, 254, 432, 254, C.ink3);
  node(ctx, 96, 352, 832, 128, 'Maternal screening', 'Eight pregnancy risks scored by XGBoost, logistic regression and a neural network.', true);
  node(ctx, 96, 512, 400, 140, 'Recipes', '780K+ from RecipeDB and FlavorDB, filtered by pantry and allergies.');
  node(ctx, 528, 512, 400, 140, 'Security', 'Every record behind Postgres row-level security.');
}

function award(ctx, no) {
  paper(ctx, 'right', no);
  const cx = 512, cy = 300;
  ctx.fillStyle = C.amber2;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx + s * 34, cy + 70); ctx.lineTo(cx + s * 96, cy + 250); ctx.lineTo(cx + s * 60, cy + 226); ctx.lineTo(cx + s * 40, cy + 262); ctx.lineTo(cx + s * 4, cy + 86); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(cx, cy, 130, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(22,20,14,0.22)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 108, 0, Math.PI * 2); ctx.stroke();
  font(ctx, 96, 600, -3); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText('3rd', cx, cy + 34);
  font(ctx, 26, 600, -0.4); ctx.fillText('Project Showcase 2.0', cx, 610);
  font(ctx, 22, 400); ctx.fillStyle = C.ink2; ctx.fillText('Global AI Summit 2025', cx, 646);
  ctx.textAlign = 'left';
}

function mes(ctx, no) {
  paper(ctx, 'right', no);
  font(ctx, 30, 600, -0.6); ctx.fillStyle = C.ink; ctx.fillText('From the press to the screen', 96, 118);
  // fourteen presses
  for (let i = 0; i < 14; i++) {
    const r = Math.floor(i / 7), c = i % 7, x = 96 + c * 48, y = 160 + r * 48;
    ctx.fillStyle = C.fill; ctx.fillRect(x, y, 40, 40);
    ctx.fillStyle = C.sage; ctx.fillRect(x + 28, y + 6, 7, 7);
    font(ctx, 13, 500); ctx.fillStyle = C.ink2; ctx.fillText(`P${String(i + 1).padStart(2, '0')}`, x + 5, y + 33);
  }
  font(ctx, 19, 400); ctx.fillStyle = C.ink2; ctx.fillText('Temperature, vibration, stroke count', 96, 290);
  arrow(ctx, 440, 206, 560, 206, C.amber2);
  font(ctx, 19, 600); ctx.fillStyle = C.amber2; ctx.fillText('MQTT', 476, 194);
  node(ctx, 568, 150, 360, 128, 'Google Cloud', 'VMs, Firestore and Firebase run the whole backend.', true);
  arrow(ctx, 748, 284, 748, 340, C.ink3);
  node(ctx, 568, 346, 360, 128, 'Live monitoring', 'Every press on one screen, with remote machine control.');
  node(ctx, 96, 346, 440, 128, 'Press analytics', 'Dashboard load cut from 30 seconds to under 6.');
  node(ctx, 96, 506, 832, 146, 'Also on the plant\u2019s portals', 'Invoicing through eWayBill and GABA, biometric attendance, and fault reports from 5 QR stations on the floor.');
}

function gws(ctx, no) {
  paper(ctx, 'right', no);
  font(ctx, 30, 600, -0.6); ctx.fillStyle = C.ink; ctx.fillText('One plant, two portals', 96, 118);
  node(ctx, 96, 160, 360, 120, 'KBI, Alwar', 'Khandelwal Busbar Industries\u2019 plant.');
  arrow(ctx, 462, 220, 560, 220, C.ink3);
  node(ctx, 568, 160, 360, 160, 'GWS ERP', 'Tracks operations across the Alwar plant.', true);
  node(ctx, 96, 380, 360, 140, '20+ customers', 'Havells among them.');
  arrow(ctx, 462, 450, 560, 450, C.ink3);
  node(ctx, 568, 380, 360, 160, 'Customer portal', 'Each customer follows their own inventory and production.', true);
  font(ctx, 21, 400); ctx.fillStyle = C.ink2;
  lines(ctx, wrap(ctx, 'Built for Khandelwal Busbar Industries during my internship at Lehar Technologies, alongside the KBI Wires website.', 830), 96, 604, 31);
}

function luma(ctx, no) {
  paper(ctx, 'right', no);
  font(ctx, 30, 600, -0.6); ctx.fillStyle = C.ink; ctx.fillText('What the stick carries', 96, 118);
  // the stick, leaning a little
  const top = [470, 170], bot = [560, 680];
  ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(...bot); ctx.stroke();
  ctx.strokeStyle = C.amber; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(top[0] - 4, top[1] - 6); ctx.lineTo(top[0] + 14, top[1] + 90); ctx.stroke();
  ctx.lineCap = 'butt';
  const at = (t) => [top[0] + (bot[0] - top[0]) * t, top[1] + (bot[1] - top[1]) * t];
  const parts = [
    [0.06, 'left', 'Push button', 'sends an emergency alert'],
    [0.2, 'right', 'Buzzer and vibration', 'silent haptic warning first'],
    [0.42, 'left', 'ESP32', 'reads every sensor'],
    [0.56, 'right', 'GPS', 'live location'],
    [0.78, 'left', 'Ultrasonic', 'obstacles from 2 to 300 cm'],
    [0.93, 'right', 'Rain sensor', 'puddles underfoot'],
  ];
  for (const [t, side, name, what] of parts) {
    const [px, py] = at(t);
    const lx = side === 'left' ? 120 : 640;
    ctx.fillStyle = C.amber2; ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(22,20,14,0.3)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(side === 'left' ? lx + 250 : lx - 12, py); ctx.stroke();
    font(ctx, 22, 600, -0.2); ctx.fillStyle = C.ink; ctx.fillText(name, lx, py - 6);
    font(ctx, 18, 400); ctx.fillStyle = C.ink2; ctx.fillText(what, lx, py + 20);
  }
}

function endLeft(ctx, no) {
  paper(ctx, 'left', no);
  const { x, w } = col('left');
  font(ctx, 54, 600, -1.4); ctx.fillStyle = C.ink; ctx.fillText('That\u2019s the book so far.', x, 170);
  font(ctx, 27, 400); ctx.fillStyle = C.ink2;
  lines(ctx, wrap(ctx, 'Every page is something I built between 2024 and 2026: for companies, for clients and for competitions.', w - 60), x, 240, 40);
  font(ctx, 22, 500); ctx.fillStyle = C.amber2; ctx.fillText('B.Tech CSE (AI/ML), Bennett University, 2024 to 2028', x, 470);
  font(ctx, 22, 400); ctx.fillStyle = C.ink2; ctx.fillText('SDE intern at Metal Coatings (India) Ltd, May 2026 to now', x, 506);
}
function endRight(ctx, no) {
  paper(ctx, 'right', no);
  const { x } = col('right');
  font(ctx, 24, 500); ctx.fillStyle = C.amber2; ctx.fillText('Next chapter', x, 150);
  font(ctx, 72, 600, -2); ctx.fillStyle = C.ink; ctx.fillText('Your team?', x, 236);
  font(ctx, 27, 400); ctx.fillStyle = C.ink2;
  lines(ctx, wrap(ctx, 'I\u2019m open to internships and projects. Write to me and I\u2019ll reply.', 700), x, 306, 40);
  font(ctx, 30, 600, -0.5); ctx.fillStyle = C.ink; ctx.fillText('tamannaarora9313@gmail.com', x, 452);
  ctx.fillStyle = C.amber; ctx.fillRect(x, 466, ctx.measureText('tamannaarora9313@gmail.com').width, 4);
  font(ctx, 24, 500); ctx.fillStyle = C.ink2; ctx.fillText('github.com/Tamanna-57', x, 520);
}

/* paint page `pageNo` (0 = contents, 1 = intro, then 2 per spread) into a canvas */
export async function paintPage(pageNo, canvas, extras = {}) {
  await loadFonts();
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  const spreadIndex = Math.floor(pageNo / 2);
  const side = pageNo % 2 === 0 ? 'left' : 'right';
  const sp = SPREADS[spreadIndex];
  const out = { pageNo, side, spread: spreadIndex };
  if (!sp) { paper(ctx, side, null); return out; }
  if (sp.kind === 'opening') {
    if (side === 'left') Object.assign(out, contents(ctx));
    else intro(ctx, extras.walker);
    return out;
  }
  if (sp.kind === 'end') { side === 'left' ? endLeft(ctx, pageNo) : endRight(ctx, pageNo); return out; }
  if (side === 'left') { project(ctx, sp, pageNo); return out; }
  const f = sp.figure;
  if (f.type === 'site') out.photo = sitePhoto(ctx, sp, await loadImage(f.tall), pageNo, !extras.coarse);
  else if (f.type === 'grid') grid(ctx, sp, await Promise.all(f.items.map(([, src]) => loadImage(src))), pageNo);
  else if (f.type === 'table') table(ctx, pageNo);
  else if (f.type === 'prakriva') prakriva(ctx, pageNo);
  else if (f.type === 'award') award(ctx, pageNo);
  else if (f.type === 'mes') mes(ctx, pageNo);
  else if (f.type === 'gws') gws(ctx, pageNo);
  else if (f.type === 'luma') luma(ctx, pageNo);
  return out;
}
export const PAGE_COUNT = SPREADS.length * 2;
