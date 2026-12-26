// The command a held row prints, run as copied in a shell that holds
// nothing. An unchanged, emptied or removed file ends before anything is
// asked or paid, and the row names the file that cannot be read.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { mediaTalk } from './lib/media-talk.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const png = (words) => Buffer.concat([Buffer.from(words),
  Buffer.from('49454e44ae426082', 'hex')]);

/** A media review ruled to be redone, its row as the command writes it. */
async function world(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'as printed-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const [media, order, task] = ['a.png', 'order.json', 'task.md']
    .map((n) => path.join(dir, n));
  fs.writeFileSync(media, png('take one'));
  fs.writeFileSync(order, '{"jobNumber":"J1"}');
  fs.writeFileSync(task, 'Judge it.');
  const a = { out: path.join(dir, 'r.md'), job: 'J1', step: 's', order,
    role: 'creative-director', maker: 'film-editor', piece: 'p1',
    media: [media] };
  const argv = ['tools/media-review.mjs', ...['role', 'maker', 'job', 'step',
    'order', 'out', 'piece'].flatMap((k) => [`--${k}`, a[k]]), '--task', task,
  '--media', media];
  const say = async (_agent, c) => {
    if (c.task.startsWith('Rule on')) return ruled('Show the shop.', false);
    return c.task.includes('"settled"')
      ? '{"settled":false,"words":"Not yet."}' : had('I have it.');
  };
  const was = [process.argv, process.execArgv, process.cwd()];
  process.argv = [process.execPath, ...argv];
  process.execArgv = ['--import', 'tsx'];
  process.chdir(ROOT);
  try {
    let got;
    for (let i = 0; i < 6 && !got?.talk.ruler; i += 1) {
      got = await mediaTalk({ a, returned: true, say,
        text: 'Judged.\nVerdict: returned' });
    }
  } finally {
    [process.argv, process.execArgv] = was;
    process.chdir(was[2]);
  }
  const rows = () => JSON.parse(fs.readFileSync(order)).approvals ?? [];
  return { media, rows };
}

/** The row's command, typed into a shell with an empty environment. */
const typed = (why) => spawnSync('/usr/bin/env', ['-i',
  'ANTHROPIC_BASE_URL=http://127.0.0.1:9', '/bin/sh', '-c',
  why.slice(why.indexOf('Hand it in with: ') + 17)],
{ cwd: ROOT, encoding: 'utf8', timeout: 60000 });

for (const [name, spoil, said] of [
  ['the unchanged file', () => {}, /no new take/],
  ['an emptied file', (f) => fs.writeFileSync(f, ''), /a\.png is empty/],
  ['a removed file', (f) => fs.rmSync(f), /a\.png is missing/],
]) {
  test(`as printed, ${name}: nothing is asked`, async (t) => {
    const w = await world(t);
    spoil(w.media);
    const run = typed(w.rows()[0].why);
    assert.equal(run.status, 3, `${run.stdout}${run.stderr}`);
    assert.match(run.stderr, said);
    assert.match(run.stderr, /nothing was asked/);
    assert.equal(w.rows().length, 1);
    // the row, typed again, still runs and says what holds it
    assert.equal(typed(w.rows()[0].why).status, 3);
    if (name !== 'the unchanged file') assert.match(w.rows()[0].why, said);
  });
}
