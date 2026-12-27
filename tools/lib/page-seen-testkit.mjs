// The small site the tests of page-seen.mjs build, and ways to
// change one thing in it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

/** A plain 40 by 40 picture of one colour. */
export function png(r, g, b) {
  const part = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.from([0, 0, 0, 40, 0, 0, 0, 40, 8, 2, 0, 0, 0]);
  const row = Buffer.from([0, ...Array(40).fill([r, g, b]).flat()]);
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'),
    part('IHDR', head), part('IDAT', zlib.deflateSync(Buffer.concat(
      Array(40).fill(row)))), part('IEND', Buffer.alloc(0))]);
}

export const SITE = {
  'index.html': '<!doctype html><meta charset="utf-8">'
    + '<meta name="built" content="1">'
    + '<link href="css/a.css" rel="stylesheet">'
    + '<h1 id="top" class="x">Run your brokerage</h1><p>AED 500</p>\n'
    + '<pre>one\ntwo</pre><p>a<br>b</p>'
    + '<img src="img/shop.png" alt="shop" width="40">'
    + '<div id="pic"></div><div id="bg"></div><i id="n"></i>'
    + '<video src="film.mp4#t=1" width="80" height="40"></video>'
    + '<svg width="40" height="40"><use href="i.svg#cart"/></svg>'
    + '<a href="about">About</a> <a href="#top">Up</a>'
    + '<script src="app.js"></script>',
  'about.html': '<meta charset="utf-8"><h1>About us</h1>',
  'ar/index.html': '<meta charset="utf-8"><p dir="rtl">مرحبا</p>',
  'css/a.css': 'body{color:#111}'
    + '#bg{width:40px;height:40px;background:url("../img/bg (1).png")}'
    + 'a:hover{color:red}',
  'app.js': 'const i = 1; const p = new Image();'
    + 'p.src = "img/p-" + i + ".png";'
    + 'document.getElementById("pic").append(p);'
    + 'fetch("data.json").then((r) => r.json())'
    + '.then((d) => { document.getElementById("n").textContent = d.n; });',
  'data.json': '{"n":"Book now"}',
  'img/shop.png': png(200, 0, 0), 'img/bg (1).png': png(0, 200, 0),
  'img/p-1.png': png(0, 0, 200), 'film.mp4': 'MP4 film',
  'i.svg': '<svg xmlns="http://www.w3.org/2000/svg">'
    + '<symbol id="cart"><rect width="40" height="40"/></symbol>'
    + '<symbol id="phone"><circle cx="20" cy="20" r="9"/></symbol></svg>',
};

export function build(change = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seen-'));
  for (const [f, v] of Object.entries({ ...SITE, ...change })) {
    if (v === null) continue;
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), v);
  }
  return dir;
}
export const edit = (f, a, b) => {
  assert.ok(SITE[f].includes(a), `${f} has ${a}`);
  return { [f]: SITE[f].replace(a, b) };
};
