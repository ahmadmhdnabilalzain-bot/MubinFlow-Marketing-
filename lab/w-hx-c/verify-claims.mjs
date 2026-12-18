#!/usr/bin/env node
// Checks that every quoted claim appears word for word (ignoring marks
// and spacing) on the page it names. Segments joined by " ... " are
// each checked. Usage: node lab/w-hx-c/verify-claims.mjs <pages-dir>
import fs from 'node:fs';
import { claimRows } from './build-rows.mjs';

const pages = process.argv[2];
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
const flat = (x) => [].concat(x).join('');
const cache = new Map();
function textOf(url) {
  const p = new URL(url).pathname;
  if (cache.has(p)) return cache.get(p);
  const name = p === '/' ? 'root' : p.slice(1).replace(/\//g, '_');
  const dir = `lab/w-hx-c/shots/${p === '/' ? 'root' : p.slice(1)}`;
  const files = [`${pages}/r/${name}.md`, `${pages}/${name}.md`,
    `${dir}/page.md`, `lab/w-hx-c/shots/machine${p}`];
  const t = files.filter((f) => fs.existsSync(f)
    && fs.statSync(f).isFile())
    .map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  cache.set(p, norm(t));
  return cache.get(p);
}
let bad = 0;
for (const c of claimRows('lab/w-hx-c/claims')) {
  const page = textOf(flat(c.url));
  const quote = [].concat(c.quote).join(' ');
  for (const seg of quote.split(' ... ')) {
    if (!page.includes(norm(seg))) {
      bad += 1;
      console.log(`${c.id} ${flat(c.url)}: not on page: ${seg.slice(0, 70)}`);
    }
  }
}
console.log(bad ? `${bad} quotes not verbatim` : 'all quotes verbatim');
process.exit(bad ? 1 : 0);
