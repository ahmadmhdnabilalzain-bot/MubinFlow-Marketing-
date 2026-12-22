// Icons come from the client's own logo, never from a page picture; with
// no logo a monogram is drawn and said to be drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ICON_FILES, makeIcons } from './lib/site-icons.mjs';
import { iconSource } from './lib/site-mark.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const look = { bg: [255, 255, 255], fg: [0, 0, 0] };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'mark-'));
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="40" '
  + 'height="10"><rect width="40" height="10" fill="#ff0000"/></svg>';

test('the whole logo is on the icon, which is its source', async () => {
  const dir = tmp();
  const from = path.join(dir, 'logo.svg');
  fs.writeFileSync(from, SVG);
  const got = await makeIcons(dir, { name: 'Acme', look, from });
  assert.equal(got, from);
  for (const n of ICON_FILES) assert.ok(fs.existsSync(path.join(dir, n)));
  const { data, info } = await sharp(path.join(dir, 'icon-512.png'))
    .removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = (x, y) => [...data.subarray((y * info.width + x) * 3,
    (y * info.width + x) * 3 + 3)];
  // wide mark: red across the middle edge to edge, page colour above
  assert.deepEqual(at(2, 256), [255, 0, 0]);
  assert.deepEqual(at(256, 10), [255, 255, 255]);
});

test('no logo, or one that cannot be read: a monogram, no source', async () => {
  const dir = tmp();
  assert.equal(await makeIcons(dir, { name: 'Acme', look, from: null }), null);
  fs.writeFileSync(path.join(dir, 'bad.png'), 'not a picture');
  assert.equal(await makeIcons(dir, { name: 'Acme', look,
    from: path.join(dir, 'bad.png') }), null);
});

test('an icon among the client\'s logo files is preferred', () => {
  const brandDir = tmp();
  for (const n of ['word-ink.svg', 'favicon.svg']) {
    fs.writeFileSync(path.join(brandDir, n), '<svg/>');
  }
  const order = { job: 'client', brandDir, brand: { kind: 'existing',
    logo: { file: 'word-ink.svg, favicon.svg' } } };
  assert.equal(iconSource(order), path.join(brandDir, 'favicon.svg'));
  assert.equal(iconSource({ job: 'client', brandDir }), null);
});
