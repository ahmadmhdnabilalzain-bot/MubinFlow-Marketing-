// What moves is frozen or masked before a take: the same build is always
// the same, and one changed file of what moves is still seen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seenOf, seenVerdict } from './lib/page-seen.mjs';
import { build } from './lib/page-seen-testkit.mjs';

const AGAIN = Number(process.env.SEEN_AGAIN ?? 3);
const page = (body) => `<!doctype html><meta charset="utf-8">${body}`;
const one = (files) => build({ 'about.html': null, 'ar/index.html': null,
  ...files });

/** A 2 x 1 GIF of two frames, the second in the colour `n`. */
const gif = (n) => Buffer.from([...Buffer.from('GIF89a'), 2, 0, 1, 0, 0x91,
  0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255, n, n, n,
  ...[0, 1].flatMap((i) => [0x21, 0xf9, 4, 0, 7, 0, 0, 0,
    0x2c, 0, 0, 0, 0, 2, 0, 1, 0, 0, 2, 2, i ? 0x94 : 0x44, 0x0a, 0]),
  0x3b]);

const painter = (colour) => `onmessage = (e) => { const c = `
  + `e.data.getContext('2d'); let n = 0; setInterval(() => { c.fillStyle = `
  + `'${colour}'; c.fillRect((n += 7) % 90, 0, 9, 40); }, 30); };`;

const CASES = {
  'an animated GIF': [(v) => ({ 'index.html': page(
    '<img src="a.gif" width="80" height="40">'), 'a.gif': gif(v) })],
  'a canvas a worker draws': [(v) => ({ 'index.html': page(
    '<canvas id="c" width="100" height="40"></canvas><script src="c.js">'
    + '</script>'), 'c.js': 'const o = document.getElementById("c")'
    + '.transferControlToOffscreen(); new Worker("w.js")'
    + '.postMessage(o, [o]);', 'w.js': painter(v ? '#111' : '#c11') })],
  'a film hero': [(v) => ({ 'index.html': page(
    '<video src="f.mp4" autoplay loop muted width="300" height="90">'
    + '</video>'), 'f.mp4': `MP4 film ${v}` })],
  'a moving drawing': [(v) => ({ 'index.html': page(
    '<svg width="200" height="40"><rect width="20" height="40" fill="#'
    + `${v ? '111' : 'c11'}"><animate attributeName="x" from="0" to="180" `
    + 'dur="1.3s" repeatCount="indefinite"/></rect></svg>') })],
};

for (const [name, [files]] of Object.entries(CASES)) {
  test(`${name}: the same build is the same, a changed one is not`,
    async () => {
      const was = await seenOf(one(files(0)));
      assert.ok(was.mark, was.cannot);
      for (let i = 0; i < AGAIN; i += 1) {
        const now = await seenOf(one(files(0)));
        assert.equal(now.mark, was.mark, now.cannot ?? 'another mark');
      }
      const now = await seenOf(one(files(1)));
      assert.notEqual(seenVerdict(was, now), 'unchanged');
      assert.ok(now.mark && now.mark !== was.mark, now.cannot ?? 'same');
    });
}
