// What moves by itself is stopped before a page is pictured, and what
// cannot be stopped is covered and judged by its source (page-seen.mjs):
// an animated picture shows its first frame, a drawing stands at one
// moment, a canvas is masked, and the files behind them go into the print.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { fileFor } from './site-qa-serve.mjs';

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');

/** The first frame of a GIF; `buf` itself where it has one frame or none
 * that can be read. */
export function gifFirst(buf) {
  if (buf.toString('latin1', 0, 3) !== 'GIF') return buf;
  const table = (flags) => (flags & 0x80 ? 3 << ((flags & 7) + 1) : 0);
  let at = 13 + table(buf[10]);
  const blocks = () => {
    while (buf[at]) at += buf[at] + 1;
    at += 1;
  };
  while (at < buf.length && buf[at] !== 0x3b) {
    if (buf[at] === 0x21) {
      at += 2;
      blocks();
    } else if (buf[at] === 0x2c) {
      at += 10 + table(buf[at + 9]) + 1;
      blocks();
      return Buffer.concat([buf.subarray(0, at), Buffer.from([0x3b])]);
    } else return buf;
  }
  return buf;
}

/** A PNG without the chunks that make it move. */
function pngFirst(buf) {
  const parts = [buf.subarray(0, 8)];
  for (let at = 8; at + 12 <= buf.length;) {
    const end = at + 12 + buf.readUInt32BE(at);
    if (!/^(acTL|fcTL|fdAT)$/.test(buf.toString('latin1', at + 4, at + 8))) {
      parts.push(buf.subarray(at, end));
    }
    at = end;
  }
  return Buffer.concat(parts);
}

const moves = (file, buf) => (/\.gif$/i.test(file) && gifFirst(buf) !== buf)
  || (/\.a?png$/i.test(file) && buf.includes('acTL'))
  || (/\.webp$/i.test(file) && buf.includes('ANIM'))
  || (/\.svg$/i.test(file) && buf.includes('<animate'));

const STOPPED = { gif: gifFirst, png: pngFirst, apng: pngFirst };

/** Watches one view of the build `dir`: what it asked for, and which of
 * that moves. `route(route)` serves an animated picture as its first
 * frame. */
export function stillness(dir) {
  const asked = new Map();
  const cover = [];
  const route = async (r) => {
    const { pathname } = new URL(r.request().url());
    const file = fileFor(dir, pathname);
    if (!file || !fs.existsSync(file)) return r.continue();
    const body = fs.readFileSync(file);
    asked.set(pathname, { hash: sha(body), moves: moves(file, body) });
    if (!asked.get(pathname).moves) return r.continue();
    const stop = STOPPED[file.split('.').pop().toLowerCase()];
    if (!stop) {
      cover.push(pathname);
      return r.continue();
    }
    // answered from the file itself: nothing is asked of any server
    return r.fulfill({ status: 200, body: stop(body),
      contentType: /\.gif$/i.test(file) ? 'image/gif' : 'image/png' });
  };
  /** After the page settled: drawings stand; what to mask. */
  const freeze = async (page) => {
    await page.evaluate(() => {
      // one that ends shows its end; an endless one the page's own state
      for (const a of document.getAnimations()) {
        if (a.effect?.getComputedTiming().iterations === Infinity) a.cancel();
        else a.finish();
      }
      for (const s of document.querySelectorAll('svg')) {
        s.pauseAnimations?.();
        s.setCurrentTime?.(3600);
      }
    });
    const names = cover.map((p) => `img[src$="${p.split('/').pop()}"]`);
    return ['canvas', ...names].map((s) => page.locator(s));
  };
  /** The print of the sources of what is not judged by its picture. */
  const sources = async (page) => {
    const drawn = await page.locator('canvas').count();
    const all = [...asked].sort();
    const by = drawn ? all : all.filter(([, a]) => a.moves);
    return by.map(([p, a]) => `${p} ${a.hash}`).join();
  };
  return { route, freeze, sources };
}
