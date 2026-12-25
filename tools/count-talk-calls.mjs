#!/usr/bin/env node
// What the confirmed talks cost in model calls. Runs every channel's
// probe with stand-in seats (collect-talks.mjs), reads the turns of the
// talks each run left, and writes docs/verification/closed-loop-calls.md.
// No model is called.  node tools/count-talk-calls.mjs <scratch-dir>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { costsPerCall } from './lib/talk-costs.mjs';
import { extraCalls } from './lib/talk-count.mjs';
import { probeFile } from './lib/talk-channels.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const out = path.resolve(process.argv[2] ?? '');
if (!process.argv[2]) throw new Error('usage: <scratch-dir>');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const LIST = read('org/talk-channels.json').channels;
const ORDERS = read('tools/lib/talk-orders.json');
const HOST = ['read-back-page', 'search-change-set'];
const MODELS = read('org/runtime.json').models;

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
const short = (m) => (m ?? '').replace('claude-', '')
  .replace(/-(\d)-(\d)$/, ' $1.$2');
const CODES = { compositor: 'cmp', copywriter: 'cw' };
const code = (by) => CODES[by] ?? by.split('-').map((w) => w[0]).join('');
const tier = (by) => (MODELS[by]?.includes('opus') ? 'O'
  : MODELS[by] ? 'S' : 'x');
const seat = (by) => `${code(by)}-${tier(by)}`;
const legend = (names) => [...names].sort().map((by) => `${seat(by)} ${by}${
  MODELS[by] ? ` (${short(MODELS[by])})` : ' (stand-in seat, no model)'}`);
/** The extra calls of one row: turns by the rule, calls as counted. */
function rowOf(r, got, opens, events) {
  const good = turns(got?.confirmed), far = turns(got?.third);
  if (good.length === 0) return { id: r.id, note: 'probe cannot run' };
  const asks = ORDERS.questions.includes(r.id);
  const withWork = opens.some((o) => o.channel === r.id && o.answered);
  // the opening verdict or question was made before; so was the first
  // answer where the talk opens with the work or answers a question
  const had = asks || withWork ? 2 : 1;
  const whole = far.length > 1 && far.some((t) => t.kind === 'ruling');
  const all = asks || withWork || r.rounds === 0 ? 1 : 0;
  const max = r.rounds === 0 ? 1 : whole ? far.length - had : null;
  const who = new Set([...good, ...far].slice(1).map((t) => t.by));
  // app rows: the seats are task runs a test plays by hand, so no call
  const calls = r.road === 'tools' || HOST.includes(r.id)
    ? extraCalls(events, got, { had, rounds: r.rounds,
      opensAlways: all === 1 }) : null;
  return { id: r.id, all, round: r.rounds === 0 ? 0 : 2, max, far, calls,
    kind: asks ? 'question' : withWork ? 'with the work' : 'on refusal',
    who: [...who].map(seat).join(' '), by: [...who],
    note: max === null ? '*' : '' };
}

/** The figure a total uses: the counted calls, else the turns. */
const figures = (r) => (r.calls && r.calls.round !== null
  ? [r.calls.all, r.calls.all + r.calls.round, r.calls.most]
  : [r.all, Math.min(r.max, r.all + r.round), r.max]);

/** The extra calls and money of `list`, a count of talks by row. */
function sumOf(name, list, by, costs) {
  const sum = { name, all: 0, one: 0, max: 0, turns: [0, 0],
    usd: [0, 0, 0], lost: [], uncounted: [] };
  for (const [id, n] of Object.entries(list)) {
    const r = by.get(id);
    if (!r || r.max === undefined || r.max === null) {
      sum.lost.push(id);
      continue;
    }
    if (!r.calls) sum.uncounted.push(id);
    const [all, one, max] = figures(r);
    // the maker and the opener share a round; the price is the mean
    const names = [...new Set(r.far.slice(1).map((t) => t.by))];
    const price = names.reduce((a, b) => a + costs.of(MODELS[b]), 0)
      / (names.length || 1);
    [all, one, max].forEach((calls, i) => {
      sum.usd[i] += calls * n * price;
    });
    sum.all += all * n;
    sum.one += one * n;
    sum.max += max * n;
    sum.turns[0] += r.all * n;
    sum.turns[1] += r.max * n;
  }
  return sum;
}

runProbes();
const got = new Map();
for (const p of lines('probes.jsonl')) {
  if (p.got.confirmed) got.set(p.id, p.got);
}
const opens = lines('opens.jsonl');
const events = lines('calls.jsonl');
const rows = LIST.map((r) => rowOf(r, got.get(r.id), opens, events));
const costs = costsPerCall(ROOT);
const cell = (v) => (v === null || v === undefined ? '?' : v);
const usd = (v) => `$${v.toFixed(2)}`;
const head = execFileSync('git', ['rev-parse', '--short=10', 'HEAD'],
  { cwd: ROOT }).toString().trim();
const OPENS = { 'with the work': 'work', question: 'ask',
  'on refusal': 'refusal' };
const count = (r, k) => (r.calls ? cell(r.calls[k]) : '-');
const table = rows.map((r) => `| ${r.id}${r.note ?? ''} | ${
  OPENS[r.kind] ?? '?'} | ${count(r, 'all')}/${count(r, 'round')}/${
  count(r, 'most')} | ${cell(r.all)}/${cell(r.round)}/${cell(r.max)} | ${
  r.who ?? r.note} |`);
const bare = rows.filter((r) => r.calls?.bare.length)
  .map((r) => `- ${r.id}: ${r.calls.bare.join(', ')}`);
const byId = new Map(rows.map((r) => [r.id, r]));
const line = (s) => `| ${s.name} | ${s.all} (${usd(s.usd[0])}) | ${
  s.one} (${usd(s.usd[1])}) | ${s.max} (${usd(s.usd[2])}) | ${
  s.turns.join('/')} |`;
const summed = Object.entries(ORDERS.orders)
  .map(([name, list]) => sumOf(name, list, byId, costs));
const sums = summed.map(line);
const appRows = ORDERS.app.rows;
const appSums = [...Object.entries(appRows)
  .map(([id, n]) => sumOf(id, { [id]: n }, byId, costs)),
sumOf('all of them', appRows, byId, costs)].map(line);
const lost = summed.map((s) => `- ${s.name}: ${
  s.lost.join(', ') || 'none'}`);
const keys = legend(new Set(rows.flatMap((r) => r.by ?? [])))
  .map((l) => `- ${l}`);
const intro = fs.readFileSync(path.join(ROOT,
  'tools/lib/talk-calls-intro.md'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'docs/verification/closed-loop-calls.md'),
  `${intro}
Counted at ${head}. ${got.size} of ${LIST.length} rows ran.

## Totals for one typical order

| Order | All is well | One round each | Most | Turns |
|---|---|---|---|---|
${sums.join('\n')}

Rows left out of each total because their probe stops short:

${lost.join('\n')}

## The app's own channels, one talk each

A separate total, not part of the orders above. **These are turns, not
calls** (see above).

| Row | All is well | One round | Most | Turns |
|---|---|---|---|---|
${appSums.join('\n')}

## Price of one call

${costs.text}

## Rows

"Opens": work (a talk every time), ask (on a question), refusal.
Calls and turns are extra ones, as all well/per round/most. A dash: no
call counted on this row, the totals use its turns.

| Row | Opens | Calls | Turns | Seats |
|---|---|---|---|---|
${table.join('\n')}

Turns with no call logged since the move before. The words came from a
call logged against a neighbouring turn, from a verdict the step had
already asked for, or from code. None adds a call of its own:

${bare.join('\n')}

Seats and their models (org/runtime.json; O Opus, S Sonnet):

${keys.join('\n')}
`);
console.log(sums.join('\n'));
