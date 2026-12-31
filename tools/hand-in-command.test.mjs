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
  fs.writeFileSync(order, JSON.stringify({
    jobNumber: 'INT-hand-in', sector: 'software' }));
  fs.writeFileSync(task, 'Judge it.');
  const a = { out: path.join(dir, 'r.md'), job: 'INT-hand-in', step: 's', order,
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

/** A stand-in for the model command, found first on the path. */
const STAND_IN = `#!${process.execPath}
const KIT = ${JSON.stringify(new URL('./lib/points-testkit.mjs',
  import.meta.url).pathname)};
${String.raw`let got = '';
process.stdin.on('data', (d) => { got += d; });
process.stdin.on('end', () => {
  const model = process.argv[process.argv.indexOf('--model') + 1];
  // a long system prompt is in a file the command names
  const fs = require('node:fs');
  const asked = got + process.argv.map((a, i) => (/-prompt-file$/
    .test(process.argv[i - 1]) ? fs.readFileSync(a, 'utf8') : a)).join(' ');
  const word = got.includes('\\"settled\\"')
    ? '{"settled":true,"words":"The new take meets it."}'
    : 'Judged.\nVerdict: pass';
  // the sector bar: one line for every point it was asked about
  const ids = [...new Set(asked.match(/(any|tech-ai-saas)-[0-9]+/g) ?? [])];
  const task = JSON.parse(got.split('\n')[0]).message.content.at(-1).text;
  const { pointedReply } = require(KIT);
  const given = pointedReply(task, word);
  const result = ids.length ? given + '\n<bar>\n' + ids
    .map((i) => i + ': yes - seen on the file').join('\n') + '\n</bar>'
    : given;
  console.log(JSON.stringify({ type: 'result', subtype: 'success',
    is_error: false, result, total_cost_usd: 0, modelUsage: {
      [model]: { inputTokens: 1, outputTokens: 1 } },
    usage: { input_tokens: 1, output_tokens: 1 } }));
});`}
`;

test('as printed, a new take: judged once, confirmed, the row gone',
  async (t) => {
    const bin = fs.mkdtempSync(path.join(os.tmpdir(), 'stand-in-'));
    t.after(() => fs.rmSync(bin, { recursive: true, force: true }));
    fs.writeFileSync(path.join(bin, 'claude'), STAND_IN, { mode: 0o755 });
    process.env.MF_JOBS_ROOT = path.join(bin, 'jobs');
    process.env.MF_SPEND_ROOT = path.join(bin, 'spend');
    const w = await world(t);
    fs.writeFileSync(w.media, png('take two, the named thing moved'));
    const why = w.rows()[0].why;
    const run = spawnSync('/usr/bin/env', ['-i',
      `PATH=${bin}:/usr/bin:/bin`,
      // the owner's judging hold, lifted for this stand-in run only
      `MF_JUDGING_HOLD_FILE=${ROOT}tools/fixtures/judging-open.json`,
      '/bin/sh', '-c',
      why.slice(why.indexOf('Hand it in with: ') + 17)],
    { cwd: ROOT, encoding: 'utf8', timeout: 90000 });
    assert.equal(run.status, 0, `${run.stdout}${run.stderr}`);
    assert.deepEqual(w.rows(), []);
  });
