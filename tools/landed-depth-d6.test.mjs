// Proves the D6 depth work landed: Choosing sections, sources, evals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const rd = (p) => readFileSync(p, 'utf8');
const DF = 'skills/design-foundations/';
const MD = 'skills/motion-design/';
const FILES = [
  ...['space/spacing-scale', 'space/grids-and-widths',
    'space/breakpoints-and-containers', 'type/type-scales',
    'phone/thumb-zones-and-targets', 'experience/architecture-and-flows',
    'fonts/licences-in-practice', 'fonts/choose-by-register']
    .map((f) => DF + f + '.md'),
  ...['reduced-motion-and-lottie-weight', 'transitions',
    'vertical-composition', 'holds-and-ambient-motion',
    'depth-and-richness', 'device-frames', 'logo-reveals', 'end-cards']
    .map((f) => MD + f + '.md'),
];

test('each deepened file has a Choosing section', () => {
  for (const f of FILES) assert.match(rd(f), /^## Choosing/m, f);
});

test('own source ids exist in each pack', () => {
  const df = rd(DF + 'sources.md');
  for (const id of ['S12500', 'S12501', 'S12502', 'S12503'])
    assert.match(df, new RegExp(`^## ${id}$`, 'm'), id);
  const md = rd(MD + 'sources.md');
  for (const id of ['S12510', 'S12511', 'S12512', 'S12513', 'S12514',
    'S12515']) assert.match(md, new RegExp(`^## ${id}$`, 'm'), id);
});

test('evals hold 24 questions per pack and scores exist', () => {
  for (const p of ['design-foundations', 'motion-design']) {
    const q = rd(`evals/${p}/d6-questions.md`);
    assert.ok((q.match(/^### Q/gm) || []).length >= 24);
    assert.ok(existsSync(`docs/assessment/depth/${p}.md`));
  }
});
