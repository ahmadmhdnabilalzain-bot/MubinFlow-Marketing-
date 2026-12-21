// The product screens of a folder are filed on the order's signed
// intake, and the card sheet and the preview then find them. No call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assetLines } from './lib/concept-sheet.mjs';
import { ownOrder } from './lib/cards-test-kit.mjs';
import { screenFile } from './lib/preview-screens.mjs';
import { screenUploads } from './lib/visual-flow-screens.mjs';

const DIR = 'docs/briefs/site-v3-client/screens/marketing';
const rows = () => JSON.parse(fs.readFileSync(path.join(DIR,
  'screens.json'), 'utf8'));

test('the sheet lists every Marketing screen on the order', () => {
  const [, shots] = assetLines(ownOrder());
  for (const r of rows()) {
    const words = r.file.replace(/\.\w+$/, '').replace(/[-_]+/g, ' ');
    assert.ok(shots.includes(words), words);
  }
});

test('the preview finds each screen file by its id', () => {
  const o = ownOrder();
  for (const r of rows()) {
    assert.equal(screenFile(r.id, o), path.resolve(DIR, r.file), r.id);
  }
});

test('every screen is labelled as fictional demo data', () => {
  for (const r of rows()) {
    assert.equal(r.label, 'Example: demo with fictional data', r.id);
    assert.equal(r.file, `${r.id}.png`);
  }
});

test('a folder with a missing picture or label is refused', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'screens-'));
  assert.match(screenUploads(dir, 'now').why[0], /screens\.json/);
  fs.writeFileSync(path.join(dir, 'screens.json'), JSON.stringify([
    { file: 'gone.png', title: 't', shows: 's' }]));
  const { why } = screenUploads(dir, 'now');
  assert.equal(why.length, 2);
  fs.rmSync(dir, { recursive: true });
});
