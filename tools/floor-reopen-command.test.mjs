// The real release command on a verdict file the real floor judge wrote:
// only the judge's scores, the captures and the `claude` program stand in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { register } from 'tsx/esm/api';
import { main } from './floor-gate.mjs';

register();
const root = path.resolve(import.meta.dirname, '..');
const PIC = path.join(root, 'docs/references/owner-heroes/owner-r1.jpg');
const SEAT = JSON.parse(fs.readFileSync(path.join(root, 'org/runtime.json'),
  'utf8')).models['creative-director'];
const CRITERIA = ['type', 'colour', 'layout', 'navigation', 'imagery',
  'motion', 'interaction', 'clarity', 'phone', 'originality'];

const KIT = new URL('./lib/points-testkit.mjs', import.meta.url)
  .pathname;
const STAND_IN = `#!/usr/bin/env node
const fs = require('fs');
const a = process.argv;
const model = a[a.indexOf('--model') + 1];
let got = '';
process.stdin.on('data', (d) => { got += d; }).on('end', () => {
  const task = JSON.parse(got.split('\\n')[0]).message.content.at(-1).text;
  fs.appendFileSync(process.env.SEEN, JSON.stringify(task) + '\\n');
  const text = task.includes('did not agree')
    ? '{"stands":false,"words":"Cut the second panel."}'
    : task.includes('work on it once more')
      ? JSON.stringify({ takes: fs.existsSync(process.env.TAKES),
        words: 'So be it.' })
      : '{"confirmed":true,"words":"I have it."}';
  // as a real seat does, it says a line for every point of the sector bar
  const at = a.indexOf('--system-prompt-file');
  const sys = (at > 0 ? fs.readFileSync(a[at + 1], 'utf8')
    : a[a.indexOf('--system-prompt') + 1]) + task;
  const from = sys.lastIndexOf('### The points, by number');
  const ids = [...(from < 0 ? '' : sys.slice(from))
    .matchAll(/^- ([a-z0-9-]+-\\d+): /gm)].map((m) => m[1]);
  const bar = ids.length ? '\\n<bar>\\n' + ids.map((i) => i
    + (sys.includes('yes or no, and what you saw')
      ? ': yes - nothing in a confirmation breaks it'
      : ': it does not apply to a confirmation')).join('\\n')
    + '\\n</bar>' : '';
  const pointsKit = require(${JSON.stringify(KIT)});
  console.log(JSON.stringify({ type: 'result', result: pointsKit
      .pointedReply(task, text) + bar, usage: {},
    is_error: false, total_cost_usd: 0, session_id: 's',
    modelUsage: { [model]: {} } }));
});
`;

const capturePage = async (url, out) => {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'd.png'), url);
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({
    video: null, measures: { lcpMs: 1000, loadMs: 900 },
    views: [{ size: 'desktop', pictures: { full: 'd.png' } }] }));
};
/** Ours, the only large picture, scores under every floor. */
const judge = async ({ files, task }) => {
  const out = { reskin: {}, words: 'Ours is crowded.' };
  out.guidelines = Object.fromEntries((String(task).match(
    /\b[a-z]+(-[a-z]+)+\b/g) ?? []).map((id) => [id, { met: true }]));
  const ours = files.find((f) => f.bytes.length > 2000).name[0];
  for (const f of new Set(files.map((x) => x.name[0]))) {
    out[f] = Object.fromEntries(CRITERIA.map((c) => [c, f === ours ? 3 : 8]));
    out.reskin[f] = { yes: false };
  }
  return { text: JSON.stringify(out), costUsd: 0, model: SEAT };
};

test('talk-reopen releases a floor piece the judge ruled', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-cmd-'));
  const keep = { ...process.env };
  t.after(() => {
    process.env = keep;
    fs.rmSync(tmp, { recursive: true, force: true });
  });
  fs.writeFileSync(path.join(tmp, 'claude'), STAND_IN, { mode: 0o755 });
  Object.assign(process.env, { PATH: `${tmp}:${process.env.PATH}`,
    SEEN: path.join(tmp, 'seen'), TAKES: path.join(tmp, 'takes'),
    MF_JOBS_ROOT: path.join(tmp, 'jobs'),
    MF_CAPTURE_CACHE: path.join(tmp, 'cache') });
  // neither run is told the order: it is the job's, and the verdict says so
  const order = path.join(tmp, 'jobs', 'internal', 'INT-cmd', 'order.json');
  fs.mkdirSync(path.dirname(order), { recursive: true });
  fs.writeFileSync(order, JSON.stringify({ business: 'Test Desk',
    sector: 'software' }));
  delete process.env.MF_ORDER_FILE;
  const out = path.join(tmp, 'v.json');
  const argv = (round) => ['--kind', 'pictures', '--job', 'INT-cmd',
    '--subject', 'c0', '--sector', 'software', '--seed', '3', '--ours', PIC,
    '--out', out, '--round', String(round), '--words', `Mended, ${round}.`];
  let v;
  for (let round = 1; round <= 4 && v?.talk?.stands !== false; round += 1) {
    await main(argv(round), { ensure: async () => {}, capturePage, judge });
    v = JSON.parse(fs.readFileSync(out, 'utf8'));
  }
  process.exitCode = 0;
  const filed = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(filed.jobNumber, 'INT-cmd');
  assert.equal(filed.talk.stands, false);
  assert.equal(filed.orderFile, order);
  const contract = await import('../packages/contract/src/index.ts');
  assert.ok(contract.MarketingFloorVerdict.safeParse(filed).success);
  fs.writeFileSync(path.join(tmp, 'takes'), '');
  const release = (file) => promisify(execFile)('node', [path.join(root,
    'tools/talk-reopen.mjs'), file, '--words', 'Show it once more.',
    '--by', 'account-manager'],
  { cwd: root });
  // a verdict that names no order is refused aloud, and nothing is filed
  const bare = path.join(tmp, 'bare.json');
  fs.writeFileSync(bare, JSON.stringify({ ...filed, orderFile: undefined }));
  const kept = () => fs.readdirSync(tmp).filter((f) => f.startsWith('talk-'))
    .map((f) => fs.readFileSync(path.join(tmp, f), 'utf8')).join('');
  const before = kept();
  await assert.rejects(release(bare), /names no order file/);
  assert.equal(kept(), before);
  const run = await release(out);
  assert.match(run.stdout, /reopened/);
  const last = JSON.parse(fs.readFileSync(path.join(tmp, 'seen'), 'utf8')
    .trim().split('\n').at(-1));
  assert.match(last, /work on it once more[^]*Show it once more\./);
});
