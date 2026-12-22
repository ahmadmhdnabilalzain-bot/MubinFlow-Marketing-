// LEDGER 4yz: no social or video pack asks for both languages by
// itself; a piece is in the order's languages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PACKS = ['creative-director', 'social-media-manager', 'ppc-specialist',
  'copywriter', 'graphic-designer', 'sound-designer',
  'business-kit-designer', 'video-production'];
const ROOT = path.join(import.meta.dirname, '..', 'skills');
const DEMAND = new RegExp('captions? (on video |)in both languages'
  + '|(captions|subtitles) in arabic and english on every'
  + '|draft in arabic and english together|\\(SRT, both languages\\)'
  + '|final copy, both languages|`copy-deliverable` \\(both languages\\)'
  + '|posts in both languages|post and story templates in both', 'i');
// an example client's own guidelines state that client's choice
const OWN = /[\\/]examples[\\/]/;

test('4yz: the social and video packs follow the order', () => {
  const bad = PACKS.flatMap((p) => fs.readdirSync(path.join(ROOT, p),
    { recursive: true }).map(String)
    .filter((f) => f.endsWith('.md') && !OWN.test(`/${f}`))
    .filter((f) => DEMAND.test(fs.readFileSync(path.join(ROOT, p, f),
      'utf8').replace(/\s+/g, ' ')))
    .map((f) => `${p}/${f}`));
  assert.deepEqual(bad, []);
  assert.match(fs.readFileSync(path.join(ROOT, 'creative-director',
    'checklists', 'review-bar.md'), 'utf8'), /in the order's languages/);
});
