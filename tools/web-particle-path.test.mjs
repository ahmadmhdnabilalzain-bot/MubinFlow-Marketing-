// particle-form is refused whole (5bc). The shaper still reads a path
// (T31b); the page door refuses the block, symbol or word.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';
import { shapeOf } from './lib/web-bake.mjs';

// A stand-in mark: a diamond with a square hole (two contours).
const MARK = 'M240 20 L440 100 L240 180 L40 100 Z '
  + 'M210 80 L210 120 L270 120 L270 80 Z';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wpp-'));
const page = (props) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + `<title>T</title></head><body><h1>Hi</h1><div data-mf-block=`
  + `"particle-form" data-mf-props='${JSON.stringify(props)}'>`
  + `<p>Our mark</p></div></body></html>`;

/** An order whose mark file holds the path `d`. */
const order = (d) => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'mark.svg'), `<svg><path d="${d}"/></svg>`);
  return { dir, files: ['mark.svg'] };
};

test('a particle picture is refused: nothing is drawn (5bc)', async () => {
  for (const ctx of [{ dir: tmp(), files: [] }, order(MARK)]) {
    const r = await assemble(page({ path: MARK }), ctx);
    assert.equal(r.ok, false);
    assert.match(String(r.faults),
      /particle-form: refused.*in code/);
  }
});

test('a path is shaped into points inside the box, with its hole',
  async () => {
    const s = await shapeOf({ path: MARK, seed: 3 });
    assert.equal(s.width, 480);
    assert.ok(s.home.length >= 1000, `points ${s.home.length / 2}`);
    let inHole = 0;
    for (let i = 0; i < s.home.length; i += 2) {
      const x = s.home[i], y = s.home[i + 1];
      assert.ok(x >= 0 && x <= 480 && y >= 0 && y <= 200, `${x},${y}`);
    }
    // the hole is the middle 60 x 40 units of the 400 x 160 mark
    const k = Math.min((480 - 2 * 12) / 400, (200 - 2 * 12) / 160);
    const cx = 240, cy = 100;
    for (let i = 0; i < s.home.length; i += 2) {
      if (Math.abs(s.home[i] - cx) < 20 * k
        && Math.abs(s.home[i + 1] - cy) < 14 * k) inHole++;
    }
    assert.equal(inHole, 0, 'no point sits inside the hole');
  });

test('a set path wins over the word, and no font is needed', async () => {
  const a = await shapeOf({ path: MARK, word: 'ignored', seed: 1 });
  const b = await shapeOf({ path: MARK, seed: 1 });
  assert.deepEqual(a.home, b.home);
});

test('a path with no outline is refused in words', async () => {
  await assert.rejects(shapeOf({ path: 'hello' }), /no outline/);
});
