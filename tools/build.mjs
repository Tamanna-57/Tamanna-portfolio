#!/usr/bin/env node
// Builds index.html from src/index.html by inlining the SVG art (so it renders without JavaScript
// and the city's paths can be drawn in). Run: node tools/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
let html = readFileSync(new URL('src/index.html', root), 'utf8');
let n = 0;
html = html.replace(/<!-- @inline ([^ ]+) -->/g, (_, path) => {
  n += 1;
  let svg = readFileSync(new URL(path, root), 'utf8').replace(/<!--[\s\S]*?-->\n?/g, '').trim();
  // A page may inline the mascot twice: prefix ids per copy so every id stays unique.
  if (path.endsWith('mascot.svg')) {
    const p = `m${n}-`;
    svg = svg.replace(/id="([^"]+)"/g, `id="${p}$1"`).replace(/href="#([^"]+)"/g, `href="#${p}$1"`);
  }
  return svg;
});
writeFileSync(new URL('index.html', root), html);
console.log(`index.html built, ${n} SVGs inlined, ${Math.round(html.length / 1024)} KB`);
