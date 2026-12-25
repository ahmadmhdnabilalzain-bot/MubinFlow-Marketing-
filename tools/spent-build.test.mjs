// When the tries are spent the talk does not stay open: the manager rules,
// both sides confirm, and the work goes on or stops by that ruling
// (build match, sector bar).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import './lib/open-hold-for-tests.mjs';
import { fileSha } from './lib/build-folder.mjs';
import { matchDue } from './lib/build-match.mjs';
import { buildMatchStep, REPAIRS } from './lib/build-match-step.mjs';
import { buildTalks, ranked } from './lib/build-talk.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { ruledOn } from './lib/build-ruled.mjs';

const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'spent-'));
const whole = (t, proceed) => {
  assert.equal(t.state, 'confirmed');
  const kinds = t.turns.map((x) => x.kind);
  assert.equal(kinds.filter((k) => k === 'ruling').length, 1);
  assert.equal(kinds.filter((k) => k === 'confirm').length, 2);
  assert.match(t.turns.find((x) => x.kind === 'ruling').text,
    proceed ? /^proceed:/ : /^stop:/);
};
const says = (proceed) => (q) => ({ model: 'm', costUsd: 0,
  text: q.task.includes('"proceed"')
    ? JSON.stringify({ proceed, words: 'My ruling.' })
    : q.task.includes('the ruling') ? 'I have it.'
      : '{"verdict":"differs","note":"the headline differs"}' });

/** An order whose repairs are all used. */
function world() {
  const dir = tmp();
  const picture = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), '<h1>one</h1>');
  const tries = Array.from({ length: REPAIRS }, () => ({ kind: 'repair' }));
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', buildMatchTries: tries,
    records: [{ artifact: 'website-build', buildDir: 'build',
      finished: 'a' }], keptPreviews: [{ concept: 'c-1', image: picture,
      sha256: fileSha(picture) }] }));
  return { dir, file };
}
const match = (w, proceed) => buildMatchStep({ file: w.file,
  jobNumber: 'J1', maker: async () => ({}), flow: {},
  deps: { ask: async (q) => says(proceed)(q), jobsRoot: w.dir,
    loop: config(false),
    capture: (_, to) => { put(to, 'shot'); } } });

test('build match: repairs spent, ruled to go on', async () => {
  const w = world();
  assert.equal((await match(w, true)).ok, true);
  whole(read(w.file).talks[0], true);
  assert.equal(matchDue(read(w.file)), false);
  assert.equal((await match(w, true)).note, 'build-match: not due');
  assert.equal(read(w.file).talks.length, 1);
});

test('build match: repairs spent, ruled to stop', async () => {
  const w = world();
  const r = await match(w, false);
  assert.equal(r.ok, false);
  assert.match(r.message, /after 2 repairs/);
  whole(read(w.file).talks[0], false);
  assert.equal(matchDue(read(w.file)), true);
});

test('sector bar: spent forces the ruling on every open talk', async () => {
  for (const proceed of [true, false]) {
    const w = world();
    const entry = { record: 'x', weaker: true, returns: [
      { seat: 'web-developer', why: 'flat' },
      { seat: 'film-producer', why: 'still' }] };
    const ctx = { file: w.file, jobNumber: 'J1', deps: { jobsRoot: w.dir,
      ask: async (q) => says(proceed)(q) } };
    await buildTalks(ctx, 'bar-compare', ranked(entry), { spent: true });
    const order = read(w.file);
    const open = order.talks.filter((t) => t.turns.some((x) =>
      x.kind === 'ruling'));
    assert.equal(open.length, 2);
    for (const t of open) whole(t, proceed);
  }
  assert.equal(ruledOn({ talks: [] }, 'bar-compare', 'x'), false);
});
