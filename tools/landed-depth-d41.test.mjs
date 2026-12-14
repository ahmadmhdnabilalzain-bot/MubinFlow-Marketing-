// Proves the D41 depth work landed: Choosing sections, sources, evals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const rd = (p) => readFileSync(p, 'utf8');
const DF = 'skills/design-foundations/';
const MD = 'skills/motion-design/';
const DFS = ['phone/safe-areas-and-viewport', 'phone/forms-and-keyboards',
  'phone/desktop-to-phone', 'type/measure-leading-tracking',
  'type/arabic-latin-pairing', 'type/hierarchy-and-numerals',
  'type/variable-fonts-and-loading', 'experience/heuristics',
  'experience/feedback-and-trust', 'experience/senior-page-review',
  'space/rtl-mirroring', 'space/density-alignment-optical',
  'fonts/phone-sizes-arabic', 'fonts/phone-sizes-latin', 'SKILL'];
const MDS = ['tool-remotion', 'tool-lottie-rive', 'tool-motion-libraries',
  'principles-as-numbers', 'choreography', 'restraint', 'kinetic-type',
  'interface-animation', 'animated-data', 'tool-hyperframes',
  'tool-canvas-frameworks', 'tool-canvas-svg-webgl', 'tool-ffmpeg-assembly',
  'toolbox', 'in-code', 'faults-and-diagnosis', 'templates-and-systems',
  'motion-judgement', 'worked-decisions', 'sample-patterns',
  'repo-patterns', 'catalogue/index'];

test('each deepened file has a Choosing section', () => {
  for (const f of DFS) assert.match(rd(DF + f + '.md'), /^## Choosing/m, f);
  for (const f of MDS) assert.match(rd(MD + f + '.md'), /^## Choosing/m, f);
});

test('own source ids exist in each pack', () => {
  const df = rd(DF + 'sources.md');
  for (let i = 0; i <= 11; i++)
    assert.match(df, new RegExp(`^## S160${String(i).padStart(2, '0')}$`, 'm'));
  const md = rd(MD + 'sources.md');
  for (let i = 0; i <= 12; i++)
    assert.match(md, new RegExp(`^## S160${String(i).padStart(2, '0')}$`, 'm'));
});

test('evals and score tables exist', () => {
  const n = (p) => (rd(p).match(/^### Q/gm) || []).length;
  assert.ok(n('evals/design-foundations/d41-questions.md') >= 20);
  assert.ok(n('evals/motion-design/d41-questions.md') +
    n('evals/motion-design/d41b-questions.md') >= 30);
  for (const p of ['design-foundations', 'motion-design'])
    assert.ok(existsSync(`docs/assessment/depth/${p}-d41.md`));
});
