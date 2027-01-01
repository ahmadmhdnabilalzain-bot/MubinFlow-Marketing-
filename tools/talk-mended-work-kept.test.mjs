// Paid work mended on a no is what the next run reads: the reader gives
// nothing on it, that run is over, and the next one, knowing only what is
// on disk, reads the mended work and has nothing made again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/open-hold-for-tests.mjs';
import { reviewPages } from './lib/copy-review.mjs';
import { comparedWithBar, barRecord, readBar } from './lib/film-bar.mjs';
import { world as handed, NEW }
  from './lib/hand-over-silent-testkit.mjs';
import { buildMatchStep } from './lib/build-match-step.mjs';
import * as match from './lib/build-match-testkit.mjs';
import { world as reviewedSite } from './talk-probes/page-review.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { shown } from './lib/words-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const temp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), name));
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const clock = (t) => t.mock.timers.enable({ apis: ['Date'],
  now: Date.now() });
const later = (t) => t.mock.timers.tick(11 * 60_000);

test('copy review reads the rewritten pages', async (t) => {
  clock(t);
  const dir = temp('kept-copy-');
  const record = path.join(dir, 'review.json');
  const filed = path.join(dir, 'pages.json');
  const page = (english) => ({ name: 'Home', en: { english } });
  fs.writeFileSync(record, '{}');
  fs.writeFileSync(filed, JSON.stringify([page('version 1')]));
  let writes = 1;
  let reads = 0;
  const read = [];
  // the command's own save: the record and the pages, both filed
  const io = { home: { rows: path.join(dir, 'order.json'), job: 'J-1' },
    save: (now, next) => {
      fs.writeFileSync(record, JSON.stringify(now));
      fs.writeFileSync(filed, JSON.stringify(next));
    },
    ask: async () => '## Home\nSCORE: 60/100\n1. The heading has no proof.',
    rewrite: async () => page(`version ${writes += 1}`),
    confirm: async (sent) => {
      read.push(sent[0].en.english);
      reads += 1;
      if (reads === 1) return '## Home\n1: not, it still claims it';
      return reads === 2 ? '' : '## Home\n1: mended';
    },
    rule: async () => ruled('Say only what the facts hold.', false),
    have: async () => had('I have the ruling.') };
  const run = () => reviewPages(json(filed), json(record), io)
    .catch(() => {});
  await run();
  const made = writes;
  assert.equal(made, 3, 'written again on the review, then on the no');
  assert.equal(reads, 2);
  later(t);
  read.length = 0;
  await run();
  assert.equal(writes, made, 'nothing is written again');
  assert.deepEqual([...new Set(read)], [`version ${made}`]);
});

test('film bar reads the cut that was changed', async (t) => {
  clock(t);
  const dir = temp('kept-film-');
  const out = path.join(dir, 'film.mp4');
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"J1"}');
  let edits = 0;
  let looks = 0;
  const seen = [];
  const say = async (_role, step) => {
    if (step === 'have') return had('I have it.');
    if (step === 'rule') return ruled('Meet every line.', false);
    if (step === 'confirm') return '{"settled":true,"words":"Seen."}';
    edits += 1;
    return JSON.stringify({ words: 'I add captions.', captions: true });
  };
  const judge = async (file) => {
    seen.push(String(fs.readFileSync(file)));
    looks += 1;
    if (looks === 2) throw new Error('the judge gave no answer');
    const pass = looks > 2;
    return { aspects: Object.fromEntries(readBar().aspects.map((a) =>
      [a.id, { pass, seen: pass ? 'met' : 'missing' }])) };
  };
  // the film is assembled from what is on disk, as its step assembles it
  const run = () => {
    const { recut = {} } = barRecord(dir, 'p1') ?? {};
    fs.writeFileSync(out, `cut ${JSON.stringify(recut)}`);
    return comparedWithBar({ out, id: 'p1', dir, job: 'J1',
      d: { compareBar: judge, barSay: say } }).catch(() => {});
  };
  assert.deepEqual(await run(), { remake: true });
  await run();
  assert.equal(edits, 1);
  later(t);
  await run();
  assert.equal(edits, 1, 'nothing is cut again');
  assert.match(seen.at(-1), /"captions":true/);
});

test('a handed-over document is read as it was mended', async (t) => {
  clock(t);
  let checks = 0;
  const w = handed({ check: () => {
    checks += 1;
    return checks === 1 ? ''
      : '{"settled":true,"words":"I take it."}';
  } });
  const tasks = [];
  const ask = w.ask;
  w.ask = (q) => { tasks.push(q.task); return ask(q); };
  const made = () => w.calls.filter((c) => c === 'make').length;
  await w.run();
  assert.equal(made(), 1, JSON.stringify(w.calls));
  assert.equal(checks, 1);
  later(t);
  w.later(11);
  tasks.length = 0;
  await w.run();
  assert.equal(made(), 1, 'nothing is written again');
  assert.equal(checks, 2);
  assert.ok(tasks.some((x) => x.includes(NEW)), 'the new text is not read');
  // and it is the text the order ends up holding
  const round = w.order().records.find((r) => r.reworked);
  assert.ok(round, 'the mended document is not filed on the order');
  assert.equal(fs.readFileSync(path.join(w.dir, round.files[0]), 'utf8'), NEW);
});

test('a repaired build is the one compared', async (t) => {
  clock(t);
  const w = match.world();
  const told = [];
  const { maker, flow } = match.builder(w, told);
  const looked = [];
  let looks = 0;
  const ask = async (q) => {
    if (!q.files?.length) {
      return match.seat(['differs'])(q);
    }
    looks += 1;
    looked.push(q.files.map((f) => String(f.bytes)).join(' '));
    const text = looks === 2 ? '' : JSON.stringify({
      verdict: looks === 1 ? 'differs' : 'match', note: 'the headline' });
    return { model: 'claude-opus-5-6', costUsd: 0, text };
  };
  const run = () => buildMatchStep({ file: w.file, jobNumber: 'J1', maker,
    flow, deps: { ask, jobsRoot: w.dir, loop: config(false), seen: shown,
      capture: match.capture } }).catch(() => {});
  await run();
  await run();
  assert.equal(told.length, 1);
  assert.match(looked[1], /build 2/, 'nothing came on the mended build');
  later(t);
  await run();
  assert.equal(told.length, 1, 'nothing is built again');
  assert.match(looked.at(-1), /build 2/);
  assert.equal(json(w.file).records.filter((r) => r.artifact
    === 'website-build').at(-1).finished, 'r2', 'not on the order');
});

test('page review judges the build that was mended', async (t) => {
  clock(t);
  const site = reviewedSite();
  const built = () => fs.readFileSync(path.join(path.dirname(site.file),
    'build', 'index.html'), 'utf8');
  const filed = () => site.read().records
    .filter((r) => r.artifact === 'website-build').at(-1).finished;
  await site.back(undefined, 3);
  assert.equal(site.builds.length, 1, 'mended once');
  let lost = 0;
  // nothing comes on the first reading of the mended build
  await site.back((q) => q.step === 'rubric' && (lost += 1) > 0, 3)
    .catch(() => {});
  assert.ok(lost, 'the mended build was handed to be read');
  const [mended, made] = [built(), site.builds.length];
  later(t);
  assert.deepEqual(await site.back(undefined, 9), { ok: true });
  assert.equal(site.builds.length, made, 'nothing is built again');
  assert.equal(built(), mended);
  assert.equal(filed(), 'r1', 'the order does not hold the mended build');
});
