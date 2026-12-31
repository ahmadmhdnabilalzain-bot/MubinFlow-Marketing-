// The field repair walked from the command line, as a person runs it: the
// real doors in their own process, the model command faked, nothing paid.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { readUsage } from './lib/usage.mjs';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const KIT = path.join(root, 'tools/lib/points-testkit.mjs');
const from = { en: '## Old\n\nThe screens show a calendar.',
  ar: '## قديم\n\nتعرض الشاشات تقويمًا.' };
const good = { en: `## Who plans\n\n${'word '.repeat(25).trim()}`,
  ar: '## من يخطط\n\nمدير تسويق واحد مع تطبيقنا.',
  words: 'I wrote the passage.' };

// the model command: it answers by what the task asks, and keeps the task
const STAND_IN = `#!/usr/bin/env node
const fs = require('fs');
const a = process.argv;
const model = a[a.indexOf('--model') + 1];
let got = '';
process.stdin.on('data', (d) => { got += d; }).on('end', () => {
  // a seat's call is one JSON line; the Arabic gate sends plain text
  let task = got;
  try { task = JSON.parse(got.split('\\n')[0]).message.content.at(-1).text; }
  catch {}
  fs.appendFileSync(process.env.SEEN, JSON.stringify(task) + '\\n');
  // the asker's check lists its findings; the Arabic gate reads lines
  let items;
  try { items = JSON.parse(task.slice(task.lastIndexOf('\\n[{"id"') + 1)); }
  catch { items = []; }
  const text = task.includes('Paragraph: ') ? process.env.GOOD
    : items.length && items[0].asked ? JSON.stringify({ verdicts: items
      .map(({ id }) => ({ id, settled: true, words: 'It says it.' })) })
      : '{"confirmed":true,"settled":true,"open":[],'
        + '"words":"It says it."}';
  const kit = require(${JSON.stringify(KIT)});
  console.log(JSON.stringify({ type: 'result', result: kit
    .pointedReply(task, text), usage: {}, is_error: false,
    total_cost_usd: 0, session_id: 's', modelUsage: { [model]: {} } }));
});
`;

test('a repair an agent asked for runs from the command line', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'repair-walk-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.writeFileSync(path.join(tmp, 'claude'), STAND_IN, { mode: 0o755 });
  const dir = path.join(tmp, 'jobs', 'internal', 'INT-repair');
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  const put = (name, v) => {
    fs.writeFileSync(path.join(dir, name), JSON.stringify(v));
    return path.join(dir, name);
  };
  const copy = put('docs/website-copy.json', { envelope: {}, body: {
    pages: [{ english: from.en, arabic: from.ar }] } });
  const order = put('order.json', { jobNumber: 'INT-repair',
    orderId: 'INT-repair', business: 'Test Desk', services: ['website'],
    approvals: [], records: [{ artifact: 'website-copy', files: [copy] }] });
  const ask = put('ask.json', { name: 'x', why: 'say what the buyer gets',
    from, never: ['screen'], by: 'gulf-reader', said: 'mend it' });
  const env = { ...process.env, PATH: `${tmp}:${process.env.PATH}`,
    SEEN: path.join(tmp, 'seen'), GOOD: JSON.stringify(good),
    MF_JOBS_ROOT: path.join(tmp, 'jobs'),
    // the code's own override for tests: no real judge is behind it
    MF_JUDGING_HOLD_FILE: put('hold.json', { held: false, needs: [] }),
    MF_SPEND_ROOT: path.join(tmp, 'spend'), NODE_OPTIONS: '' };
  const ran = await promisify(execFile)(process.execPath, ['--import',
    'tsx', path.join(root, 'tools/site-field-repair.mjs'), order, ask],
  { cwd: root, env, maxBuffer: 1 << 24 }).catch((e) => e);
  t.diagnostic(`${ran.stdout}\n${ran.stderr}`.slice(-1500));
  // the command reaches the Arabic gate's own verdict: the gate refuses
  // where its two checkers are not installed, and says so
  assert.match(ran.stdout, /^(FILED|REFUSED the Arabic editor did not)/m,
    ran.stderr);
  const kept = JSON.parse(fs.readFileSync(order, 'utf8'));
  if (/^FILED/m.test(ran.stdout)) {
    assert.equal(kept.wording[0].to.en, good.en);
  }
  assert.equal(kept.talks[0].state, 'confirmed');
  assert.ok(kept.talks[0].turns.filter((x) => x.kind !== 'event')
    .every((x) => x.points), 'every turn is filed with its points');
  const lines = readUsage(dir) ?? [];
  assert.ok(lines.length);
  assert.deepEqual(lines.filter((l) => l.job !== 'INT-repair'
    || l.outcome !== 'ok'), []);
});
