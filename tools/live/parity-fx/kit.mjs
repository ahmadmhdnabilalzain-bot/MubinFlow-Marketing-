// Shared by the parity-fx-block test and proof: a page with one
// fx-piece mount, plain PNG files for the cards, a small static server.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { assemble } from '../../lib/web-assemble.mjs';

export const COLOURS = ['#10151c', '#2b3fff', '#f4f6f8', '#ff6b4a'];
const chunk = (t, d) => {
  const b = Buffer.alloc(12 + d.length);
  b.writeUInt32BE(d.length, 0); b.write(t, 4); d.copy(b, 8);
  b.writeUInt32BE(zlib.crc32(b.subarray(4, 8 + d.length)), 8 + d.length);
  return b;
};
/** A 64 by 64 PNG: a diagonal blend of two colours (a stand-in card). */
export function png(a, b) {
  const rows = [];
  for (let y = 0; y < 64; y++) {
    const r = [0];
    for (let x = 0; x < 64; x++) {
      const t = (x + y) / 126;
      for (let c = 0; c < 3; c++) r.push(Math.round(a[c] + (b[c] - a[c]) * t));
    }
    rows.push(Buffer.from(r));
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(64, 0); ihdr.writeUInt32BE(64, 4);
  ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0))]);
}
export const FILES = ['assets/a.png', 'assets/b.png', 'assets/c.png'];
export function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fxp-'));
  fs.mkdirSync(path.join(dir, 'assets'));
  [[[255, 107, 74], [16, 21, 28]], [[43, 63, 255], [244, 246, 248]],
    [[16, 150, 120], [250, 220, 90]]].forEach((c, i) => fs.writeFileSync(
    path.join(dir, FILES[i]), png(...c)));
  return { dir, files: [...FILES] };
}
export const imgs = (n = 3) => FILES.slice(0, n).map((f, i) =>
  `<img src="${f}" alt="Roast ${i + 1}" width="64" height="64">`).join('');
export const page = (props, inner = '<p>Thursday roast</p>', h = 300) =>
  '<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<title>Fx</title></head><body style="margin:0"><h1>Marsa Roasters</h1>'
  + `<div data-mf-block="fx-piece" data-mf-props='${JSON.stringify(props)}'`
  + ` style="height:${h}px;color:#f4f6f8">${inner}</div></body></html>`;
export async function build(props, inner, h) {
  const o = order();
  const r = await assemble(page(props, inner, h), o);
  return { r, ...o };
}
export function serve(dir, html) {
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  return new Promise((ok) => {
    const s = http.createServer((q, res) => {
      const p = (q.url ?? '/').split('?')[0];
      if (p === '/favicon.ico') return res.writeHead(204).end();
      const f = path.join(dir, p === '/' ? 'index.html' : p);
      if (!fs.existsSync(f)) return res.writeHead(404).end();
      const t = f.endsWith('.js') ? 'text/javascript'
        : f.endsWith('.png') ? 'image/png' : 'text/html';
      res.writeHead(200, { 'content-type': t }).end(fs.readFileSync(f));
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}
