// What a visitor can see changed (lib/page-seen.mjs), asked of real pages
// in the real browser: each way a build can differ without showing it,
// and each way it shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seenDiff, seenOf, seenVerdict } from './lib/page-seen.mjs';
import { LOOKER } from './lib/page-seen-shelf.mjs';

import { build, edit } from './lib/page-seen-testkit.mjs';

const was = await seenOf(build());

test('the build is read at all', () => {
  assert.ok(was.mark, was.cannot);
  assert.equal(Object.keys(was.views).length, 12);
  assert.ok(was.views['index.html@1440'].states.length > 0);
});
// the pointer brings these up, so they may show: never "unchanged"
test('words a mouseenter brings are not unchanged', async () => {
  const now = await seenOf(build(edit('index.html', '<script src="app.js">',
    '<script>document.body.onmouseenter = () => { n.textContent = "x"; };'
    + '</script><script src="app.js">')));
  assert.notEqual(seenVerdict(was, now), 'unchanged');
});

test('only the same files are unchanged', async () => {
  for (const change of [{}, { '.DS_Store': 'junk' }]) {
    const now = await seenOf(build(change));
    assert.equal(seenVerdict(was, now), 'unchanged', now.cannot);
  }
});
test('a build looked at once is not looked at again', async () => {
  const keep = fs.mkdtempSync(path.join(os.tmpdir(), 'looks-'));
  const dir = build();
  const first = await seenOf(dir, { keep });
  const [key] = fs.readdirSync(keep).filter((f) => !f.startsWith('.'));
  const file = path.join(keep, key, 'look.json');
  const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.writeFileSync(file, JSON.stringify({ ...kept, mark: 'from the shelf' }));
  // the same files elsewhere are the same look
  const again = await seenOf(build(), { keep });
  assert.equal(again.mark, 'from the shelf');
  assert.ok(Object.values(again.views).every((v) => fs.existsSync(v.shot)));
  const other = await seenOf(build(edit('index.html', 'Run', 'Grow')),
    { keep });
  assert.notEqual(other.mark, 'from the shelf');
  assert.equal(first.files, again.files);
});

test('every file that looks is in the print a look is kept by', () => {
  const lib = fs.readdirSync(new URL('./lib/', import.meta.url))
    .filter((f) => !/shelf|testkit/.test(f)
      && /^page-seen(-\w+)?\.mjs$/.test(f));
  assert.deepEqual(LOOKER.map((f) => f.slice(2)).sort(), lib.sort());
});

test('a look kept by another looker is not used', async () => {
  const keep = fs.mkdtempSync(path.join(os.tmpdir(), 'looks-'));
  await seenOf(build(), { keep });
  const [key] = fs.readdirSync(keep).filter((f) => !f.startsWith('.'));
  const file = path.join(keep, key, 'look.json');
  const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.writeFileSync(file, JSON.stringify({ ...kept, mark: 'old looker' }));
  // other code, other print: what it kept lies under another name
  fs.renameSync(path.join(keep, key), path.join(keep, '0'.repeat(64)));
  assert.notEqual((await seenOf(build(), { keep })).mark, 'old looker');
});

test('the views that differ are named for the reviewer', async () => {
  const now = await seenOf(build({ 'about.html': null,
    ...edit('index.html', 'Run', 'Grow') }));
  const diff = seenDiff(was, now);
  const sizes = ['1440', '390', '900', 'dark'];
  assert.deepEqual(diff.removed, sizes.map((s) => `about.html@${s}`));
  assert.deepEqual(diff.changed,
    sizes.map((s) => `index.html@${s} (picture)`));
});

test('two takes of one build that differ: cannot say', async () => {
  const now = await seenOf(build({ 'index.html': '<p id="t"></p><script>'
    + 'const k = "n"; const n = +(localStorage[k] || 0) + 1;'
    + 'localStorage[k] = n;'
    + 't.textContent = crypto.randomUUID();</script>' }));
  assert.match(now.cannot, /two takes/);
  assert.equal(now.mark, undefined);
});

test('no page, or no folder: cannot say', async () => {
  assert.match((await seenOf(path.join(os.tmpdir(), 'no-such'))).cannot,
    /not on disk/);
  assert.match((await seenOf(fs.mkdtempSync(path.join(os.tmpdir(), 'e-'))))
    .cannot, /no page/);
});

test('a mark that moves with the time gives the same mark twice', async () => {
  const moving = { 'index.html': '<meta charset="utf-8"><p id="t">Open</p>'
    + '<script>const move = (ms) => { t.style.marginLeft = '
    + '`${(ms / 9) % 300}px`; requestAnimationFrame(move); };'
    + 'requestAnimationFrame(move);</script>' };
  const [a, b] = [await seenOf(build(moving)), await seenOf(build(moving))];
  assert.ok(a.mark, a.cannot);
  assert.equal(a.mark, b.mark);
});
