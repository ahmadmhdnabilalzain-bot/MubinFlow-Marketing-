// The CI legs of the tools tests hold every file exactly once.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { isKillWalk, legOf, testsOf, toolsTests }
  from './test-leg.mjs';

const ci = fs.readFileSync(new URL('../.github/workflows/check.yml',
  import.meta.url), 'utf8');

/** The files each job of the workflow runs, by its own matrix and line. */
const held = (matrix, kills) => {
  const legs = JSON.parse(new RegExp(`${matrix}: (\\[[\\d, ]+\\])`)
    .exec(ci)[1]);
  const n = Number(new RegExp(`test-leg\\.mjs \\$\\{\\{ matrix\\.${
    matrix} \\}\\}/(\\d+)${kills ? ' --kills' : ''}\n`).exec(ci)[1]);
  assert.deepEqual(legs, Array.from({ length: n }, (_, i) => i + 1));
  return legs.flatMap((i) => legOf(testsOf(kills), i, n));
};

test('every test file is in exactly one job', () => {
  const all = [...held('leg', false), ...held('walk', true)];
  assert.equal(all.length, toolsTests().length);
  assert.deepEqual(all.sort(), toolsTests());
  assert.ok(all.includes('tools/review-ci-legs.test.mjs'));
});

test('every kill walk runs in the kill job, one file at a time', () => {
  const walk = /^(killCases|killTests|releaseKill|yesCases)\(/m;
  const walks = toolsTests().filter((f) => walk.test(fs.readFileSync(
    new URL(`../${f}`, import.meta.url), 'utf8')));
  assert.ok(walks.length > 40, `${walks.length} walks found`);
  assert.deepEqual(walks.filter((f) => !isKillWalk(f)), []);
  assert.equal(isKillWalk('tools/skill-matrix.test.mjs'), false);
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
  assert.match(leg,
    /\['--import', 'tsx', \.\.\.alone, '--test', \.\.\.files\]/);
  assert.match(leg, /kills \? \['--test-concurrency=1'\]/);
});
