// The story pages' capture side: what a story file may name, and no
// screen shown mostly empty.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { filedStories, idsOf, prepareStories, storyFaults }
  from './lib/site-build/story/file.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');

const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'story-'));

/** A screen 200 by 400 with dark bars at the given rows. */
async function screen(file, bars) {
  const lines = bars.map(([y, h]) => `<rect x="10" y="${y}" width="90" `
    + `height="${h}" fill="#111"/>`).join('');
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" `
    + `width="200" height="400"><rect width="200" height="400" `
    + `fill="#fff"/>${lines}</svg>`)).png().toFile(file);
}

const every = (from, to) => Array.from({ length: (to - from) / 20 },
  (_, i) => [from + i * 20, 10]);

test('a story is read beside the captures, and names every screen', () => {
  const at = dir();
  fs.writeFileSync(path.join(at, 'story.json'), JSON.stringify({
    product: 'P', cover: { desk: 'a', phones: ['b'] },
    records: [{ id: 'claim', views: [{ screen: 'c' }] }] }));
  const [s] = filedStories([{ file: path.join(at, 'x.png') }]);
  assert.deepEqual(idsOf(s), ['a', 'b', 'c']);
  assert.deepEqual(storyFaults([s]).length, 3);
  assert.match(storyFaults([s])[0], /story\.json of P: no screen file "a"/);
});

test('an order with no story file has no story', () => {
  assert.deepEqual(filedStories([{ file: path.join(dir(), 'x.png') }]), []);
});

test('an empty foot is cut away; a hollow screen stops the build',
  async () => {
    const at = dir();
    await screen(path.join(at, 'foot.png'), every(0, 240));
    await screen(path.join(at, 'hollow.png'), [[0, 10], [380, 10]]);
    const story = { product: 'P', dir: at, cover: { desk: 'foot' } };
    const kept = await prepareStories(dir(), [story]);
    assert.deepEqual(kept.faults, []);
    const pic = kept.stories.P.pictures.foot.en;
    assert.ok(pic.h < 270, `cut to its content, not ${pic.h}`);
    const bad = await prepareStories(dir(), [{ ...story,
      cover: { desk: 'hollow' } }]);
    assert.match(bad.faults[0], /screen "hollow" \(en\) is \d+% empty/);
  });

test('a piece is a part of a filed screen; a phone capture may stand in',
  async () => {
    const at = dir();
    await screen(path.join(at, 'wide.png'), every(0, 400));
    await screen(path.join(at, 'phone.png'), every(0, 400));
    const { stories } = await prepareStories(dir(), [{ product: 'P',
      dir: at, cover: { desk: 'wide', more: ['top'] },
      small: { wide: 'phone' },
      pieces: { top: { from: 'wide', crop: [0, 0, 1, 0.5] } } }]);
    const { top, wide } = stories.P.pictures;
    assert.ok(top.en.h > 190 && top.en.h <= 200, `the top half: ${top.en.h}`);
    assert.equal(wide.en.onPhone.src, 'assets/sty-phone.webp');
  });
