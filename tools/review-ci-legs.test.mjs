// The CI legs of the tools tests hold every file exactly once.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { legOf, toolsTests } from './test-leg.mjs';

const ci = fs.readFileSync(new URL('../.github/workflows/check.yml',
  import.meta.url), 'utf8');

test('the matrix names every leg of the split, and no other', () => {
  const legs = JSON.parse(/leg: (\[[\d, ]+\])/.exec(ci)[1]);
  const n = Number(/test-leg\.mjs \$\{\{ matrix\.leg \}\}\/(\d+)/
    .exec(ci)[1]);
  assert.deepEqual(legs, Array.from({ length: n }, (_, i) => i + 1));
  const all = toolsTests();
  const held = legs.flatMap((i) => legOf(all, i, n));
  assert.equal(held.length, all.length);
  assert.deepEqual([...held].sort(), all);
  assert.ok(all.includes('tools/review-ci-legs.test.mjs'));
});

test('a leg outside the split is refused', () => {
  assert.throws(() => legOf(['a'], 3, 2), /no leg 3 of 2/);
});

test('no part of the checks can be left out quietly', () => {
  assert.match(ci, /fail-fast: false/);
  for (const c of ['npm run pool:ing', 'npm run test:packs',
    'npm run test:files && npm run test:py', 'npm run validate']) {
    assert.ok(ci.includes(`command: ${c}\n`), c);
  }
});

test('a leg runs like the usual command: with the TypeScript loader', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json',
    import.meta.url), 'utf8'));
  assert.match(pkg.scripts['test:tools'], /tmp\.mjs --tsx node --test /);
  const leg = fs.readFileSync(new URL('./test-leg.mjs',
    import.meta.url), 'utf8');
  assert.match(leg, /\['--import', 'tsx', '--test', \.\.\.files\]/);
});
