// The block list the maker reads is measured, never cut (4yi, 4za):
// over the internal size mark it is logged with a warning and nothing
// is refused or shortened.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { LIST_MARK, LINE_MARK, measure, measureBlockList }
  from './lib/web-measure.mjs';

test('under the mark nothing is said; over it a warning, never a fault',
  () => {
    const said = [];
    const under = measure('list', 'x'.repeat(30), 100, (l) => said.push(l));
    assert.equal(under.over, false);
    assert.deepEqual(said, []);
    const text = 'x'.repeat(1000);
    const over = measure('list', text, 100, (l) => said.push(l));
    assert.deepEqual([over.over, over.size, over.mark], [true, 1000, 100]);
    assert.match(said[0], /^warning: list is 1000, over the mark of 100/);
  });

test('the list and each long line are measured, the text left whole', () => {
  const said = [];
  const lines = [['a', 'y'.repeat(LINE_MARK + 1)], ['b', 'short']];
  const got = measureBlockList('z'.repeat(LIST_MARK * 4), lines,
    (l) => said.push(l));
  assert.equal(got.length, 2);
  assert.equal(said.length, 2);
  assert.match(said[1], /block line a is \d+, over the mark/);
});

test('the generator logs the measure and still passes', () => {
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    'tools/gen-web-blocks.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const list = fs.readFileSync('skills/web-blocks/placeable.md', 'utf8');
  const big = Math.ceil(list.length / 3.5) > LIST_MARK;
  assert.equal(/warning: the block list is \d+/.test(r.stderr), big);
});
