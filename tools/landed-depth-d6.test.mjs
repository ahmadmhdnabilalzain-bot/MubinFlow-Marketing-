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

test('second pass: Choosing in more files and new tables', () => {
  const more = [
    ...['interface/buttons-and-forms', 'interface/colour-roles-dark-focus',
      'interface/icons-shadows-radii-borders', 'interface/modals-and-states',
      'interface/navigation-cards-tables', 'fonts/catalogue-arabic-sans',
      'fonts/catalogue-latin-sans'].map((f) => DF + f + '.md'),
    ...['callouts-and-highlights', 'character-and-rigs', 'code-or-generation',
      'compositing-basics', 'feedback-notes', 'keying-and-roto',
      'measuring-a-render', 'method-arabic-and-gulf', 'ideas-then-builds',
      'method-routes-and-faults', 'motion-html-templates',
      'motion-specification', 'product-and-hook-frame', 'scoring-sheet',
      'studied-motion', 'three-d-literacy', 'tracking-and-repair',
      'two-candidates', 'type-led-pieces', 'worked-decisions-2', 'method']
      .map((f) => MD + f + '.md'),
  ];
  for (const f of more) assert.match(rd(f), /^## Choosing/m, f);
  for (const f of ['space/widths-and-dimensions', 'fonts/phone-sizes-arabic',
    'fonts/phone-sizes-latin']) assert.ok(existsSync(DF + f + '.md'), f);
});

test('every catalogue kind names a near alternative', () => {
  let kinds = 0, alts = 0, out = 0;
  for (const n of ['canvas-and-3d-1', 'canvas-and-3d-2',
    'interface-controls-1', 'interface-controls-2', 'routes-and-lists-1',
    'routes-and-lists-2', 'scroll-1', 'scroll-2', 'scroll-3', 'type-1',
    'type-2', 'video-1', 'video-2']) {
    const t = rd(MD + 'catalogue/' + n + '.md');
    kinds += (t.match(/^## \d+\. /gm) || []).length;
    alts += (t.match(/^- Near alternative:/gm) || []).length;
    out += (t.match(/^Not used: GSAP is never used/gm) || []).length;
  }
  assert.equal(kinds, 87);
  // 4ep: three GSAP kinds are kept only as "not used" notes
  assert.equal(out, 3);
  assert.equal(alts, 84);
});

test('second pass evals exist', () => {
  const mq = rd('evals/motion-design/d6b-questions.md') +
    rd('evals/motion-design/d6c-questions.md');
  assert.ok((mq.match(/^### Q/gm) || []).length >= 60);
  assert.ok((rd('evals/design-foundations/d6b-questions.md')
    .match(/^### Q/gm) || []).length >= 24);
});
