#!/usr/bin/env node
// What the confirmed talks add in model calls. Runs every channel's
// probe with stand-in seats (collect-talks.mjs), splits the calls of each
// talk into the talk's own and the step's own, and writes
// docs/verification/closed-loop-calls.md. No model is called.
//   node tools/count-talk-calls.mjs <new-empty-folder>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { pricing } from './lib/talk-costs.mjs';
import { extraCalls } from './lib/talk-count.mjs';
import { orderBook } from './lib/talk-order-rows.mjs';
import { report } from './lib/talk-report.mjs';
import { probeFile } from './lib/talk-channels.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const out = path.resolve(process.argv[2] ?? '');
if (!process.argv[2]) throw new Error('usage: <new-empty-folder>');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const LIST = read('org/talk-channels.json').channels;
const MODELS = read('org/runtime.json').models;
const HOST = ['read-back-page', 'search-change-set'];

function collect(cwd, cmd, args) {
  spawnSync(process.execPath, [path.join(ROOT, 'tools/collect-talks.mjs'),
    out, '--', cmd, ...args], { cwd, stdio: 'ignore', timeout: 900_000 });
}

function runProbes() {
  // nothing is removed: each run writes into a new, empty folder
  fs.mkdirSync(out, { recursive: true });
  if (fs.readdirSync(out).length) throw new Error(`${out} is not empty`);
  for (const r of LIST.filter((x) => x.road === 'tools'
    && fs.existsSync(probeFile(ROOT, x.id)))) {
    collect(ROOT, process.execPath,
      ['--import', 'tsx', 'tools/run-probe.mjs', r.id]);
  }
  collect(path.join(ROOT, 'packages/marketing'), 'npx',
    ['vitest', 'run', 'talk-channels', 'talk-probes']);
  collect(path.join(ROOT, 'packages/host-prod'), 'npx',
    ['vitest', 'run', 'talk-share-p']);
}

const lines = (f) => fs.readFileSync(path.join(out, f), 'utf8').split('\n')
  .filter(Boolean).map((l) => JSON.parse(l));
const turns = (t) => t?.turns ?? [];

/** One row: its turns by the rule, and its calls as counted. */
function rowOf(r, got, opens, events) {
  const good = turns(got?.confirmed), far = turns(got?.third);
  if (good.length === 0) return { id: r.id, far, good };
  const asks = read('tools/lib/talk-orders.json').questions.includes(r.id);
  const withWork = opens.some((o) => o.channel === r.id && o.answered);
  // the opening verdict or question was made before; so was the first
  // answer where the talk opens with the work or answers a question
  const had = asks || withWork ? 2 : 1;
  const whole = far.length > 1 && far.some((t) => t.kind === 'ruling');
  const all = withWork || r.rounds === 0 ? 1 : 0;
  const max = r.rounds === 0 ? 1 : whole ? far.length - had : null;
  // app rows: the seats are task runs a test plays by hand, so no call
  const calls = r.road === 'tools' || HOST.includes(r.id)
    ? extraCalls(events, got, { had, rounds: r.rounds,
      opensAlways: withWork || r.rounds === 0 }) : null;
  return { id: r.id, all, round: r.rounds === 0 ? 0 : 2, max, far, good,
    had, calls, kind: asks ? 'ask' : withWork ? 'work' : 'refusal' };
}

runProbes();
const got = new Map();
for (const p of lines('probes.jsonl')) {
  if (p.got.confirmed) got.set(p.id, p.got);
}
const opens = lines('opens.jsonl');
const events = lines('calls.jsonl');
const rows = LIST.map((r) => rowOf(r, got.get(r.id), opens, events));
const head = execFileSync('git', ['rev-parse', '--short=10', 'HEAD'],
  { cwd: ROOT }).toString().trim();
const made = report({ rows, head, ran: got.size, models: MODELS,
  price: pricing(ROOT, MODELS), orders: orderBook(ROOT),
  intro: fs.readFileSync(path.join(ROOT,
    'tools/lib/talk-calls-intro.md'), 'utf8') });
fs.writeFileSync(path.join(ROOT, 'docs/verification/closed-loop-calls.md'),
  made.text);
console.log(made.totals.join('\n'));
