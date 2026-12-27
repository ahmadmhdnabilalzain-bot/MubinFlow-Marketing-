// One row, two owners: the talk and a road's own hold. Each takes its own
// reason only, in either order, each step in a process of its own.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const lib = (f) => new URL(`./lib/${f}`, import.meta.url).href;
const SCRIPT = `
const [step, file] = process.argv.slice(1);
const talk = { id: 'page-review:J-1:1', channel: 'direction', turns: [],
  to: 'web-developer', asker: 'creative-director', state: 'open' };
const { talkRow, rowClosed } = await import('${lib('talk-row.mjs')}');
const { atHome, fromList } = await import('${lib('talk-home.mjs')}');
const { rowGone } = await import('${lib('held-file.mjs')}');
const talks = atHome([talk], { file, job: 'J-1' });
fromList(talks, talk);
if (step === 'talk') talkRow(talk);
if (step === 'closed') rowClosed(talk);
if (step === 'road') {
  const { pageHeld } = await import('${lib('page-review-talk.mjs')}');
  pageHeld(file, 'J-1');
}
if (step === 'passed') rowGone(file, 'page-review:J-1:');
`;

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'both-'));
  const file = path.join(dir, 'order.json');
  // a page ruled not to stand, which pageHeld tells of
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J-1', talks: [{
    id: 'page-review:J-1:1', channel: 'page-review', ruler: 'x',
    stands: false, state: 'confirmed',
    turns: [{ by: 'x', kind: 'ruling', text: 'It does not stand.' }] }] }));
  const run = (step) => execFileSync(process.execPath,
    ['--import', 'tsx', '--input-type=module', '-e', SCRIPT, step, file],
    { stdio: 'pipe' });
  const rows = () => JSON.parse(fs.readFileSync(file, 'utf8')).approvals
    ?? [];
  return { run, rows };
}

const TALK = /^Talk page-review:J-1:1 is held: /;
const ROAD = /^The page is held: /;

for (const order of [['talk', 'road'], ['road', 'talk']]) {
  test(`${order.join(' then ')}: the road passes, the talk's stays`, () => {
    const w = world();
    order.forEach(w.run);
    assert.equal(w.rows().length, 1);
    w.run('passed');
    assert.equal(w.rows().length, 1);
    assert.match(w.rows()[0].why, TALK);
    assert.doesNotMatch(w.rows()[0].why, /page is held/);
    w.run('closed');
    assert.deepEqual(w.rows(), []);
  });

  test(`${order.join(' then ')}: the talk closes, the road's stays`, () => {
    const w = world();
    order.forEach(w.run);
    w.run('closed');
    assert.equal(w.rows().length, 1);
    assert.match(w.rows()[0].why, ROAD);
    w.run('passed');
    assert.deepEqual(w.rows(), []);
  });
}
