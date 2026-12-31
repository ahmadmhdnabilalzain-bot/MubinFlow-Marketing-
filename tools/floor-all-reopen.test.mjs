// The floor beside the whole list names its order in its verdict, and the
// real release command checks all it needs before it files any words.
// Only the `claude` program stands in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { register } from 'tsx/esm/api';
import { referencesOf } from './lib/visual-floor.mjs';

register();
const root = path.resolve(import.meta.dirname, '..');
const PIC = path.join(root, 'docs/references/owner-heroes/owner-r1.jpg');
const KIT = new URL('./lib/points-testkit.mjs', import.meta.url)
  .pathname;
const STAND_IN = `#!/usr/bin/env node
const fs = require('fs');
const scores = (task) => {
  const keys = [...task.matchAll(/"([a-z]+)": n/g)].map((m) => m[1]);
  const letters = [...task.matchAll(/^([A-D]): /gm)].map((m) => m[1]);
  return { ...Object.fromEntries(letters.map((l) => [l,
    Object.fromEntries(keys.map((k) => [k, 5]))])),
  words: 'Ours is crowded.' };
};
const rubric = (task) => {
  const ids = [...task.matchAll(/^- ([a-zA-Z]+): /gm)].map((m) => m[1]);
  const per = (f) => Object.fromEntries(ids.map((i) => [i, f]));
  return { scores: per(3), critique: per({ visual: 'A panel.',
    copy: 'A headline.', critique: 'Too crowded.' }),
    template: { yes: false, reason: 'Own layout.' },
    notes: { concept: 'One idea.', copy: 'Plain.', art: 'Flat.' } };
};
const a = process.argv;
const model = a[a.indexOf('--model') + 1];
let got = '';
process.stdin.on('data', (d) => { got += d; }).on('end', () => {
  const task = JSON.parse(got.split('\\n')[0]).message.content.at(-1).text;
  fs.appendFileSync(process.env.SEEN, JSON.stringify(task) + '\\n');
  const fit = task.includes('Line 1: FIT: yes or FIT: no');
  const all = fit ? 'FIT: yes\\nREASON: A desk.'
    : got.includes('THE BRIEF (the only') ? JSON.stringify(rubric(task))
      : task.includes('Score each from 0 to 10 on type')
        ? JSON.stringify(scores(task)) : null;
  const text = all ?? (task.includes('did not agree')
    ? '{"stands":false,"words":"Cut the second panel."}'
    : task.includes('work on it once more')
      ? JSON.stringify({ takes: fs.existsSync(process.env.TAKES),
        words: 'So be it.' })
      : '{"confirmed":true,"words":"I have it."}');
  // as a real seat does, it says a line for every point of the sector bar
  const at = a.indexOf('--system-prompt-file');
  const sys = (at > 0 ? fs.readFileSync(a[at + 1], 'utf8')
    : a[a.indexOf('--system-prompt') + 1]) + task;
  const from = sys.lastIndexOf('### The points, by number');
  const ids = [...(from < 0 ? '' : sys.slice(from))
    .matchAll(/^- ([a-z0-9-]+-\\d+): /gm)].map((m) => m[1]);
  const bar = ids.length ? '\\n<bar>\\n' + ids.map((i) => i
    + (sys.includes('yes or no, and what you saw')
      ? ': yes - nothing in it breaks this'
      : ': it does not apply to a confirmation')).join('\\n')
    + '\\n</bar>' : '';
  const pointsKit = require(${JSON.stringify(KIT)});
  console.log(JSON.stringify({ type: 'result', result: pointsKit
      .pointedReply(task, text) + bar, usage: {},
    is_error: false, total_cost_usd: 0, session_id: 's',
    modelUsage: { [model]: {} } }));
});
`;

const run = (tool, args) => promisify(execFile)('node', ['--import', 'tsx',
  path.join(root, 'tools', tool), ...args], { cwd: root,
  maxBuffer: 1 << 24 }).catch((e) => (e.code === 3 ? e
  : Promise.reject(e)));

/** A jobs folder, an order, a reference list and the stand-in. */
function world(t) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-all-'));
  const keep = { ...process.env };
  t.after(() => {
    process.env = keep;
    fs.rmSync(tmp, { recursive: true, force: true });
  });
  fs.writeFileSync(path.join(tmp, 'claude'), STAND_IN, { mode: 0o755 });
  const put = (name, v) => {
    const f = path.join(tmp, name);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(v));
    return f;
  };
  const order = put('jobs/internal/INT-all/order.json',
    { business: 'Test Desk', sector: 'software' });
  Object.assign(process.env, { PATH: `${tmp}:${process.env.PATH}`,
    SEEN: path.join(tmp, 'seen'), TAKES: path.join(tmp, 'takes'),
    MF_JOBS_ROOT: path.join(tmp, 'jobs'),
    // the code's own override for tests: no real judge is behind it
    MF_JUDGING_HOLD_FILE: put('hold.json', { held: false, needs: [] }),
    MF_VISUAL_EVIDENCE: put('evidence.json', { entries: Object.fromEntries(
      referencesOf('post').slice(0, 3).map((id) => [id,
        { pictures: [path.relative(root, PIC)] }])) }) });
  delete process.env.MF_ORDER_FILE;
  return { tmp, order, put,
    brief: put('brief.json', { business: 'Test Desk', facts: ['A desk.'],
      results: [] }),
    piece: put('piece.json', { headline: 'One desk, one price' }),
    out: path.join(tmp, 'v.json') };
}

test('floor-all names its order, and its talk is released', async (t) => {
  const w = world(t);
  let v;
  for (let round = 1; round <= 5 && v?.talk?.stands !== false; round += 1) {
    await run('floor-all.mjs', ['--kind', 'post', '--business', 'Test Desk',
      '--copy', 'One desk, one price', '--job', 'INT-all',
      '--subject', 'e1', '--ours', PIC, '--brief', w.brief, '--piece',
      w.piece, '--out', w.out, '--order', w.order, '--words',
      `Mended, ${round}.`]);
    v = JSON.parse(fs.readFileSync(w.out, 'utf8'));
  }
  assert.equal(v.talk?.stands, false);
  assert.equal(v.jobNumber, 'INT-all');
  assert.equal(v.orderFile, w.order);
  const contract = await import('../packages/contract/src/index.ts');
  assert.ok(contract.MarketingVisualVerdict.safeParse(v).success);
  const kept = () => fs.readdirSync(w.tmp).filter((f) => f
    .startsWith('talk-')).map((f) => fs.readFileSync(path.join(w.tmp, f),
    'utf8')).join('');
  const before = kept();
  const release = (file, ...more) => promisify(execFile)('node',
    [path.join(root, 'tools/talk-reopen.mjs'), file, '--words',
      'Show it once more.', '--by', 'account-manager', ...more],
    { cwd: root });
  const bad = [[{ jobNumber: undefined }, /names no order number/],
    [{ jobNumber: 'INT-none x' }, /names no order number/],
    [{ orderFile: undefined }, /names no order file/],
    [{ orderFile: w.put('broken.json', 1).replace('broken', 'gone') },
      /names no order file/],
    [{ jobNumber: 'C-0009-J001' }, /no job folder/]];
  for (const [change, why] of bad) {
    await assert.rejects(release(w.put('bad.json', { ...v, ...change })),
      (e) => why.test(t.diagnostic(e.stderr.trim()) ?? e.stderr),
      JSON.stringify(change));
    assert.equal(kept(), before, JSON.stringify(change));
  }
  const root2 = process.env.MF_JOBS_ROOT;
  delete process.env.MF_JOBS_ROOT;
  await assert.rejects(release(w.out), /no job folder/);
  assert.equal(kept(), before);
  process.env.MF_JOBS_ROOT = root2;
  fs.writeFileSync(path.join(w.tmp, 'takes'), '');
  const done = await release(w.out);
  t.diagnostic(done.stdout.trim());
  assert.match(done.stdout, /reopened/);
  const last = JSON.parse(fs.readFileSync(path.join(w.tmp, 'seen'), 'utf8')
    .trim().split('\n').at(-1));
  assert.match(last, /work on it once more[^]*Show it once more\./);
});
