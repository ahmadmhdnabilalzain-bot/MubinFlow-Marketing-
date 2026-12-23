// One page a craft block, in English and Arabic, on a light or a dark
// site: shared by the tests and the contact sheets.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { assemble } from '../../lib/web-assemble.mjs';
import { FILES, INNER } from './inner.mjs';
import { picture } from './pictures.mjs';
import { WORDS } from './words.mjs';

export const PAPER = { light: ['#eef0f3', '#161a22'],
  dark: ['#11141b', '#e8ebf0'] };

export function pageOf(id, lang, tone = 'light', inner = INNER[id]) {
  const t = WORDS[lang];
  const [attrs, body, tag = 'div'] = inner(t);
  const [bg, ink] = PAPER[tone];
  const long = id === 'shrink-header' ? `<p>${t.long}</p>`.repeat(24) : '';
  return `<!doctype html><html lang="${lang}" dir="${t.dir}"><head>`
    + '<meta charset="utf-8"><meta name="viewport" content="width='
    + `device-width,initial-scale=1"><title>${t.brand}</title></head>`
    + '<body style="margin:0;font:16px/1.55 Inter,\'IBM Plex Sans '
    + `Arabic\',system-ui;color:${ink};background:${bg}">`
    + '<style>a{color:inherit}</style>'
    + '<main style="padding:clamp(12px,4vw,40px);min-height:90vh">'
    + `<h1 style="font-size:28px;margin-top:0">${t.service}</h1>`
    + `<${tag} data-mf-block="${id}" id="blk" ${attrs}>${body}</${tag}>`
    + `${long}</main></body></html>`;
}

/** Builds one page; returns the assembler's answer and its folder. */
export async function build(id, lang, tone, inner) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'craft-'));
  fs.mkdirSync(path.join(dir, 'assets'));
  FILES.forEach((f, i) => fs.writeFileSync(path.join(dir, f), picture(i)));
  const r = await assemble(pageOf(id, lang, tone, inner),
    { dir, files: FILES, onFile: {} });
  return { r, dir };
}

const MIME = { '.js': 'text/javascript', '.svg': 'image/svg+xml' };

/** Serves a built folder, its pictures as pictures. */
export function serve(dir, html) {
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  return new Promise((ok) => {
    const s = http.createServer((q, res) => {
      const p = (q.url ?? '/').split('?')[0];
      const f = path.join(dir, p === '/' ? 'index.html' : p);
      if (!fs.existsSync(f)) return res.writeHead(204).end();
      res.writeHead(200, { 'content-type': MIME[path.extname(f)]
        ?? 'text/html; charset=utf-8' }).end(fs.readFileSync(f));
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}
