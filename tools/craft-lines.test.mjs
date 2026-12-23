// The motion graphics craft lines (W-CRAFT-PACK, motion-graphics): the
// writer of a reel's motion is told every line, a plan may cite them in
// `motion.craft`, and a line that is not in the pack is refused in
// words. The pack's own files may cite only lines that exist.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { craftLines } from './lib/craft-lines.mjs';
import { nonEmpty } from './lib/non-empty.mjs';

const root = new URL('..', import.meta.url).pathname;
const dir = `${root}skills/motion-design/`;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/craft-lines-cases.mjs'], { cwd: root, encoding: 'utf8',
  timeout: 600_000 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('the lines are unique and cover every craft group', () => {
  const ids = craftLines().map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of 'KLTDUXEGPR') {
    assert.ok(ids.some((i) => i.startsWith(`MG-${g}`)), `group ${g}`);
  }
  assert.ok(ids.length >= 40);
});
test('the writer is told every group and its id range', () => {
  assert.deepEqual(got.told, []);
  assert.ok(got.stepsChars < 1200, `${got.stepsChars} characters`);
});
test('a plan may cite lines, or none', () => {
  assert.deepEqual(got.none, []);
  assert.deepEqual(got.ok, []);
});
test('a bad citation is refused in words', () => {
  assert.match(got.unknown[0], /"MG-Z9" is not in skills\/motion-design/);
  assert.match(got.notList[0], /list of craft line ids/);
  assert.match(got.empty[0], /list of craft line ids/);
  assert.match(got.twice[0], /a line twice/);
  assert.match(got.many[0], /names 9 lines/);
});
test('the pack cites only lines that exist', () => {
  const ids = new Set(craftLines().map((l) => l.id));
  const files = fs.readdirSync(dir).filter((f) => /^craft-.*\.md$/.test(f));
  assert.equal(files.length, 4);
  for (const f of files) {
    const cited = fs.readFileSync(dir + f, 'utf8').match(/MG-[A-Z]\d+/g)
      ?? [];
    for (const c of cited) assert.ok(ids.has(c), `${f} cites ${c}`);
  }
});
test('each craft file is under 300 lines', () => {
  for (const f of
    nonEmpty(fs.readdirSync(dir).filter((x) => /^craft-/.test(x)))) {
    assert.ok(fs.readFileSync(dir + f, 'utf8').split('\n').length < 300);
  }
});
