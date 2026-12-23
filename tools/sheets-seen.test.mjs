// A sheet counts as looked at only when its picture came back in a
// batch small enough to be shown (LEDGER 5aj).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { addOpened, linesOf, seen } from './lib/visit/seen.mjs';

const ask = (turn, files) => files.map((f) => JSON.stringify({ message: {
  id: turn, content: [{ type: 'tool_use', name: 'Read', id: `${turn}${f}`,
    input: { file_path: f } }] } }));
const give = (turn, files, content = [{ type: 'image' }]) => files.map((f) =>
  JSON.stringify({ message: { content: [{ type: 'tool_result',
    tool_use_id: `${turn}${f}`, content }] } }));
const turn = (id, files) => [...ask(id, files), ...give(id, files)];
const many = (n, dir = '/s') => Array.from({ length: n },
  (_, i) => `${dir}/${String(i).padStart(2, '0')}.jpg`);

test('eight at once are seen, nine at once are not', () => {
  assert.equal(seen(many(8), addOpened(turn('a', many(8)).join('\n')))
    .seen, 8);
  const r = seen(many(9), addOpened(turn('a', many(9)).join('\n')));
  assert.deepEqual([r.seen, r.again.length], [0, 9]);
});

test('a sheet opened again in a small batch is seen', () => {
  const [one] = many(1);
  const log = [...turn('a', many(30)), ...turn('b', [one])].join('\n');
  assert.equal(seen(many(30), addOpened(log)).seen, 1);
});

test('an opening that brought no picture does not count', () => {
  const log = [...ask('a', many(1)),
    ...give('a', many(1), 'This call has not run')].join('\n');
  assert.equal(seen(many(1), addOpened(log)).seen, 0);
  assert.equal(seen(many(1), addOpened(`{broken\n`)).seen, 0);
});

test('a record is read in pieces, whatever its size', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'seen-')),
    'a.jsonl');
  const log = [...turn('a', many(2, '/é')), ...turn('b', many(9))];
  fs.writeFileSync(file, log.join('\n'));
  for (const piece of [1, 7, 1 << 20]) {
    assert.deepEqual([...linesOf(file, piece)], log);
  }
  const opened = addOpened(linesOf(file, 64));
  assert.equal(seen(many(2, '/é'), opened).seen, 2);
  assert.equal(seen(many(9), opened).seen, 0);
});

test('the command reads the session records and names what is left', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'seen-'));
  const dir = path.join(home, 'sheets');
  const logs = path.join(home, '.claude/projects/p/sub');
  for (const d of [dir, logs]) fs.mkdirSync(d, { recursive: true });
  const files = many(3, dir);
  for (const f of files) fs.writeFileSync(f, '');
  const run = () => spawnSync(process.execPath,
    [new URL('sheets-seen.mjs', import.meta.url).pathname, dir],
    { encoding: 'utf8', env: { ...process.env, HOME: home } });
  fs.writeFileSync(path.join(logs, 'a.jsonl'),
    turn('a', files.slice(0, 2)).join('\n'));
  const first = run();
  assert.equal(first.status, 1);
  assert.match(first.stdout, /2 of 3 sheets seen\n.*: 02\.jpg/);
  fs.writeFileSync(path.join(logs, 'b.jsonl'),
    turn('b', files.slice(2)).join('\n'));
  assert.equal(run().status, 0);
});
