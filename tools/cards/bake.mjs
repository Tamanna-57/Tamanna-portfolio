// Bakes the Work wall's cards into pictures, so the page never has to paint while someone scrolls.
// Run after changing a project or its screens:  node tools/cards/bake.mjs   (needs playwright)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url)), out = join(root, 'assets/cards');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.html': 'text/html' };
const server = createServer(async (q, r) => {
  const path = normalize(decodeURIComponent(q.url.split('?')[0]));
  if (path === '/bake') { r.setHeader('content-type', 'text/html'); return r.end('<base href="/"><link rel="stylesheet" href="css/tokens.css">'); }
  try { const b = await readFile(join(root, path)); r.setHeader('content-type', types[extname(path)] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}`;
await mkdir(out, { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage();
await page.goto(`${base}/bake`);
const ids = await page.evaluate(async () => (await import('/js/work/projects.js')).PROJECTS.map((p) => p.id));
let bytes = 0;
for (const id of ids) {
  const pics = await page.evaluate(async (pid) => {
    const { PROJECTS } = await import('/js/work/projects.js'), { cardsOf, paintCard, fontsReady } = await import('/tools/cards/cards.js');
    await fontsReady();
    const p = PROJECTS.find((x) => x.id === pid), res = [];
    for (const [k, card] of cardsOf(p).entries()) for (const [size, tall] of [['', 640], ['-s', 480]]) {
      const url = (await paintCard(card, p, tall)).toDataURL('image/webp', 0.84);
      res.push([`${pid}-${k}${size}.webp`, url.split(',')[1]]);
    }
    return res;
  }, id);
  for (const [name, b64] of pics) { const b = Buffer.from(b64, 'base64'); bytes += b.length; await writeFile(join(out, name), b); }
}
console.log(`${ids.length * 6} cards in two sizes, ${(bytes / 1e6).toFixed(1)} MB`);
await browser.close(); server.close();
