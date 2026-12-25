// The ring at the top of the Work page: screens of the projects on a curved band that turns from
// right to left. The band bends toward you at both ends, where it smears and splits into colour.
// One full-screen WebGL2 pass; every screen is a layer of one texture array.
const vert = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const frag = `#version 300 es
precision highp float; precision highp sampler2DArray;
uniform sampler2DArray uTex; uniform vec2 uRes; uniform float uOff, uBend, uCount, uTexW; uniform vec3 uPage;
out vec4 o;
const float CARD = 1.64;                          // width : height of a card
vec3 band(float x, float py, float soft) {        // x: -1..1 across the band
  float ax = min(abs(x), 1.25);
  float s = 1.0 + 0.87 * uBend * pow(ax, 4.7);     // how much closer this part of the band is
  float hc = uRes.y * 0.535, w = hc * CARD, pitch = w * 1.034;
  float u = (x - sign(x) * 0.12 * uBend * pow(ax, 5.7)) * uRes.x * 0.5 + uOff;
  float i = floor(u / pitch), l = u - i * pitch, h = hc * s;
  float y = py + h * 0.5;                          // px up from the card's foot
  float a = clamp(l + 0.5, 0.0, 1.0) * clamp(w - l + 0.5, 0.0, 1.0) * clamp(y + 0.5, 0.0, 1.0) * clamp(h - y + 0.5, 0.0, 1.0);
  if (a <= 0.0) return uPage;
  float lod = log2(max(uTexW / (w * s), 1.0)) - 0.35 + soft;
  vec3 c = textureLod(uTex, vec3(l / w, 1.0 - y / h, mod(i, uCount)), max(lod, 0.0)).rgb;
  return mix(uPage, c, a);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float x = gl_FragCoord.x / uRes.x * 2.0 - 1.0, py = gl_FragCoord.y - uRes.y * 0.5;
  float b = smoothstep(0.72, 1.02, abs(x)) * uBend;
  if (b < 0.004) { o = vec4(band(x, py, 0.0), 1.0); return; }
  vec3 sum = vec3(0.0), wsum = vec3(0.0);
  float j = hash(gl_FragCoord.xy) - 0.5;
  for (int k = 0; k < 20; k++) {
    float t = (float(k) + 0.5 + j) / 20.0 - 0.5;
    vec3 w = max(1.0 - abs(t * 2.0 - vec3(0.2, 0.0, -0.2)) * 1.05, 0.0);   // red leads, blue trails
    sum += band(x + t * b * 0.17, py + t * b * uRes.y * 0.03, b * 2.0) * w; wsum += w;
  }
  o = vec4(sum / wsum, 1.0);
}`;

export async function createRing(host, projects, { reducedMotion = false, lowPower = false, onPick } = {}) {
  const canvas = host.querySelector('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return false;
  const TW = innerWidth < 700 ? 704 : 1056, TH = Math.round(TW / 1.65);

  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('ring', gl.getProgramInfoLog(prog)); return false; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);
  const uRes = U('uRes'), uOff = U('uOff'), uBend = U('uBend');

  // every screen, covered from its top edge, as one layer
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(TW)) + 1, gl.RGBA8, TW, TH, projects.length);
  const pad = document.createElement('canvas'); pad.width = TW; pad.height = TH;
  const cx = pad.getContext('2d'); cx.imageSmoothingQuality = 'high';
  const images = await Promise.all(projects.map(async (p) => { const im = new Image(); im.src = p.shots[0][0]; try { await im.decode(); return im; } catch { return null; } }));
  images.forEach((im, i) => {
    cx.fillStyle = projects[i].panel; cx.fillRect(0, 0, TW, TH);
    if (im) { const k = Math.max(TW / im.naturalWidth, TH / im.naturalHeight); cx.drawImage(im, (TW - im.naturalWidth * k) / 2, 0, im.naturalWidth * k, im.naturalHeight * k); }
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, TW, TH, 1, gl.RGBA, gl.UNSIGNED_BYTE, pad);
  });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1f(U('uCount'), projects.length); gl.uniform1f(U('uTexW'), TW);
  gl.uniform3f(U('uPage'), 1, 252 / 255, 240 / 255);

  const still = reducedMotion || lowPower;
  let w = 1, h = 1, dpr = 1, off = null, vel = 0, bend = still ? 1 : 0, age = 0;
  let raf = 0, last = 0, visible = false, drag = null, lastY = scrollY, cap = 2;
  const pitch = () => h * 0.535 * 1.64 * 1.034;

  function size() {
    dpr = Math.min(devicePixelRatio || 1, cap); w = host.clientWidth; h = host.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (off == null) off = pitch() * 0.5 - (still ? 0 : pitch() * 1.4);
    draw();
  }
  function draw() {
    const loop = pitch() * projects.length;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uOff, (((off % loop) + loop) % loop) * dpr);
    gl.uniform1f(uBend, bend);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let slow = 0;
  function frame(now) {
    raf = 0;
    const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; age += dt;
    // a slow machine gets fewer pixels, never fewer frames
    if (raw > 0.03 && raw < 0.5) { if (++slow > 20 && cap > 1) { cap = 1; slow = 0; size(); } } else slow = Math.max(0, slow - 1);
    if (!drag) {
      const enter = Math.max(0, 1 - age / 1.5);                    // it arrives flat and fast, then curls
      bend = 1 - Math.pow(Math.max(0, 1 - age / 1.3), 3);
      off += (28 + enter * enter * pitch() * 2.8 + vel) * dt;
      vel *= Math.exp(-dt * 2.6);
    }
    draw();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function start() { if (!still && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  // which card is under the pointer: the same bend as the shader, run on one point
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, ax = Math.abs(x);
    const u = (x - Math.sign(x) * 0.12 * bend * ax ** 5.7) * w * 0.5 + off;
    const y = Math.abs(e.clientY - r.top - r.height / 2), n = projects.length;
    if (y > (h * 0.535 * (1 + 0.87 * bend * ax ** 4.7)) / 2) return null;
    return projects[((Math.floor(u / pitch()) % n) + n) % n];
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    drag = { x: e.clientX, t: performance.now(), moved: 0 }; vel = 0; age = Math.max(age, 1.5); bend = 1;
    canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, now = performance.now();
    drag.moved += Math.abs(dx); off -= dx; vel = vel * 0.6 + (-dx / Math.max(8, now - drag.t)) * 1000 * 0.4;
    drag.x = e.clientX; drag.t = now; if (still) draw();
  });
  const up = (e) => {
    if (!drag) return;
    const tap = drag.moved < 6 && e.type === 'pointerup';
    if (performance.now() - drag.t > 90) vel = 0;
    vel = Math.max(-2600, Math.min(2600, vel)); drag = null; canvas.classList.remove('is-dragging');
    if (tap) { const p = pick(e); if (p && onPick) onPick(p.id); }
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  // scrolling down helps the band along; the page's own scroll is only read
  addEventListener('scroll', () => { if (visible && !still) vel = Math.min(900, Math.max(-900, vel + (scrollY - lastY) * 1.4)); lastY = scrollY; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(host);
  document.addEventListener('visibilitychange', () => { if (visible) start(); });
  new ResizeObserver(size).observe(host);
  size();
  return true;
}
