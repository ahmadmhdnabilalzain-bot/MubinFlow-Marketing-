// Shared by the parity-scroll-block test and proof: one page with a
// scroll block between long stretches of the client's own words, built
// through the order's own assemble(), served on a local port.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { assemble } from '../../lib/web-assemble.mjs';

export const KIDS = ['One', 'Two', 'Three'].map((w, i) => `<article `
  + `style="min-width:260px;padding:16px"><h3>${w} roast</h3><p>Fresh `
  + `from the Deira roastery.</p><a href="/menu-${i}">Menu ${w}</a>`
  + '</article>').join('');
/** Six wide cards: wider than a desktop screen, so a track can slide. */
export const HKIDS = Array.from({ length: 6 }, (_, i) => `<article `
  + `style="min-width:520px;padding:16px"><h3>Roast ${i + 1}</h3><p>Fresh `
  + `from the Deira roastery.</p><a href="/menu-${i}">Menu ${i + 1}</a>`
  + '</article>').join('');
export const WORDS = Array.from({ length: 8 }, (_, i) => `<span>Word ${i}`
  + '</span>').join('');
const page = (inner) => '<!doctype html><html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><meta name="viewport" content="width=device-width,'
  + 'initial-scale=1"><title>Scroll</title></head><body style="margin:0">'
  + '<h1>Marsa Roasters</h1><div style="height:900px"><p>Our story</p></div>'
  + `<a href="/before">Before</a>${inner}<a href="/after">After</a>`
  + '<div style="height:1200px"><p>Visit us</p></div></body></html>';
export const blockPage = (id, props, kids = KIDS, extra = '') => page(
  `<div data-mf-block="${id}" data-mf-props='${JSON.stringify(props)}'`
  + ` id="blk"${extra}>${kids}</div>`);
/** The same page with the mount as a plain div: what script off shows. */
export const plainPage = (kids = KIDS) => page(`<div id="blk">${kids}</div>`);
export async function build(id, props, kids) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wsb-'));
  const r = await assemble(blockPage(id, props, kids), { dir, files: [] });
  return { r, dir };
}
export function serve(dir, html) {
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  return new Promise((ok) => {
    const s = http.createServer((q, res) => {
      const p = (q.url ?? '/').split('?')[0];
      if (p === '/favicon.ico') return res.writeHead(204).end();
      const f = path.join(dir, p === '/' ? 'index.html' : p);
      if (!fs.existsSync(f)) return res.writeHead(404).end();
      res.writeHead(200, { 'content-type': f.endsWith('.js')
        ? 'text/javascript' : 'text/html' }).end(fs.readFileSync(f));
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}
