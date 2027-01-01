// A run that dies in the middle of a talk: the talk is on file as far as
// it got, and the next run goes on from its last turn. One channel of
// each kind of talk file; the process really exits.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { talksIn, folderTalkProblems } from './lib/talk-gate.mjs';
import { generate } from './lib/gen-loop.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';

const KIT = fileURLToPath(new URL('./fixtures/talk-crash-run.mjs',
  import.meta.url));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'crash-'));
const run = (kind, dir, stop = 'none', later = 0) => spawnSync(
  process.execPath, ['--import', 'tsx', KIT, kind, dir, stop],
  { encoding: 'utf8', env: { ...process.env, LATER: String(later) } });
/** The run after a death: the dead call's seat is due 10 minutes on. */
const goOn = (kind, dir) => run(kind, dir, 'none', 10);
const jsons = (dir) => fs.readdirSync(dir, { recursive: true })
  .filter((f) => f.endsWith('.json'));
const onFile = (dir) => jsons(dir).flatMap((f) => talksIn(JSON.parse(
  fs.readFileSync(path.join(dir, f), 'utf8'))));
const calls = (dir) => (fs.existsSync(path.join(dir, 'calls.log'))
  ? fs.readFileSync(path.join(dir, 'calls.log'), 'utf8').trim()
    .split('\n') : []);
const turns = (t) => t.turns.map((x) => `${x.by} ${x.kind}: ${x.text}`);

// the seat calls a run after the stop must not make again
const FILED = { record: ['first'], judge: ['open'],
  idea: ['first', 'open'], loop: ['draft', 'review', 'adjust'],
  open: ['question'] };

for (const kind of Object.keys(FILED)) {
  for (const stop of ['answer', 'confirm']) {
    test(`${kind}: stopped before its ${stop}, it goes on`, () => {
      const dir = tmp();
      const died = run(kind, dir, stop);
      assert.equal(died.status, 9, died.stderr);
      const [was] = onFile(dir);
      assert.ok(was, 'the talk is not on file');
      assert.equal(was.state, stop === 'answer' ? 'open' : 'answered');
      const before = calls(dir);
      const next = goOn(kind, dir);
      assert.equal(next.status, 0, next.stderr);
      const all = onFile(dir).filter((t) => t.id === was.id);
      assert.ok(all.length > 0);
      for (const t of all) {
        assert.equal(t.state, 'confirmed');
        assert.deepEqual(turns(t).slice(0, was.turns.length), turns(was));
      }
      assert.equal(onFile(dir).some((t) => t.state !== 'confirmed'), false);
      const again = calls(dir).slice(before.length);
      for (const name of FILED[kind]) {
        assert.equal(again.includes(name), false, `paid ${name} again`);
      }
    });
  }
}

test('a half-written file beside the talks changes nothing', () => {
  const dir = tmp();
  assert.equal(run('judge', dir, 'confirm').status, 9);
  const file = path.join(dir, 'talks', 'judge.json');
  fs.writeFileSync(`${file}.4242.tmp`, '[{"id":"j/1","st');
  const next = goOn('judge', dir);
  assert.equal(next.status, 0, next.stderr);
  assert.equal(onFile(dir)[0].state, 'confirmed');
});

test('a torn talks file holds the work: nothing starts over', () => {
  const dir = tmp();
  assert.equal(run('judge', dir, 'confirm').status, 9);
  const file = path.join(dir, 'talks', 'judge.json');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').slice(0, 40));
  const before = calls(dir);
  const next = run('judge', dir);
  assert.notEqual(next.status, 0);
  assert.match(next.stderr, /half written/);
  assert.deepEqual(calls(dir), before);
  assert.match(folderTalkProblems(dir).join(), /cannot be read/);
});

test('a loop with no folder for its talk calls nothing', async () => {
  const calls = [];
  const real = { ...config(false), unfiled: undefined };
  await assert.rejects(generate(job(), { config: real,
    model: fakeModel({}, calls) }), /no job folder/);
  assert.equal(calls.length, 0);
  assert.equal(loopConfig().unfiled, undefined);
});
