// The comparison with the approved picture as the runner's own step
// (LEDGER 4qh, 4lc): it matches, repairs named differences a bounded
// number of times, tells once, and waits where a person or a hold must.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildMatchStep, REPAIRS } from './lib/build-match-step.mjs';
import { fileSha } from './lib/build-folder.mjs';
import { matchDue } from './lib/build-match.mjs';
import { stateOf } from './lib/website-state.mjs';
import { config } from './lib/gen-loop-testkit.mjs';

const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const page = (n) => `<!doctype html><html lang="en"><title>t</title>`
  + `<body><h1>build ${n}</h1></body></html>`;

/** An order with an approved picture and a first build. */
function world(over = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'match-step-'));
  const picture = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), page(1));
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', records: [{ artifact: 'website-build',
      buildDir: 'build', finished: 'a' }],
    keptPreviews: [{ concept: 'c-1', image: picture,
      sha256: fileSha(picture) }], ...over }));
  return { dir, file };
}

const seat = (verdicts, asked = []) => async (q) => {
  asked.push(q);
  if (q.task.includes('"proceed"')) {
    return { model: 'claude-opus-5-6', costUsd: 0,
      text: '{"proceed":false,"words":"It goes back to our own team."}' };
  }
  const verdict = verdicts[Math.min(asked.length, verdicts.length) - 1];
  return { model: 'claude-opus-5-6', costUsd: 0,
    text: JSON.stringify({ verdict, note: 'the headline differs' }) };
};
const capture = (from, to) => {
  put(to, `shot of ${fs.readFileSync(path.join(from, 'index.html'))}`);
};
/** A builder that writes the next build; the flow that files it. */
function builder(w, told = [], refused = false) {
  const maker = async (ctx) => {
    told.push(ctx.differences);
    const n = told.length + 1;
    put(path.join(w.dir, 'build', 'index.html'), page(n));
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${n}` }], doc: { envelope: { version: 1 }, body: {} } };
  };
  const flow = { main: async ([, file, rec]) => {
    if (refused) { process.exitCode = 1; return; }
    const o = read(file);
    fs.writeFileSync(file, JSON.stringify({ ...o,
      records: [...o.records, read(rec)] }));
  } };
  return { maker, flow };
}
const run = (w, deps, b = builder(w)) => buildMatchStep({ file: w.file,
  jobNumber: 'J1', ...b, deps: { capture, jobsRoot: w.dir,
    loop: config(false), ...deps } });

test('a matching build passes and the order moves on to approval',
  async () => {
    const w = world();
    const asked = [];
    const r = await run(w, { ask: seat(['match'], asked) });
    assert.deepEqual(r, { ok: true });
    assert.equal(asked.length, 1);
    assert.equal(read(w.file).buildMatch[0].verdict, 'match');
    assert.equal((await run(w, { ask: seat(['match'], asked) })).note,
      'build-match: not due');
    assert.equal(asked.length, 1);
  });

test('a named difference goes back to the builder, then matches',
  async () => {
    const w = world();
    const told = [];
    const r = await run(w, { ask: seat(['differs', 'match']) },
      builder(w, told));
    assert.equal(r.ok, true);
    assert.equal(r.rebuilt, true);
    assert.equal(r.doc.envelope.version, 2);
    assert.deepEqual(told, ['the headline differs']);
  });

test(`after ${REPAIRS} repairs it tells once and pays no more`, async () => {
  const w = world();
  const [asked, told] = [[], []];
  const deps = { ask: seat(['differs'], asked) };
  const r = await run(w, deps, builder(w, told));
  assert.equal(r.told, true);
  assert.match(r.message, /after 2 repairs: the headline differs/);
  assert.equal(told.length, REPAIRS);
  const compared = () => asked.filter((q) => q.step === 'review').length;
  assert.equal(compared(), REPAIRS + 1);
  // three rounds without a match: the manager above rules, both have it
  const [talk] = read(w.file).talks;
  assert.equal(talk.state, 'confirmed');
  assert.equal(talk.turns.filter((t) => t.kind === 'ruling').length, 1);
  assert.equal(asked.length, REPAIRS + 4);
  const again = await run(w, deps, builder(w, told));
  assert.equal(again.ok, false);
  assert.equal(asked.length, REPAIRS + 4);
  assert.equal(told.length, REPAIRS);
});

test('a refused repair leaves the last good build on disk', async () => {
  const w = world();
  const r = await run(w, { ask: seat(['differs']) }, builder(w, [], true));
  assert.equal(r.ok, false);
  assert.equal(fs.readFileSync(path.join(w.dir, 'build', 'index.html'),
    'utf8'), page(1));
});

test('the owner\'s own site waits for the owner (4xe, 4xj)', async () => {
  const asked = [];
  const r = await run(world({ judgeBy: 'owner' }),
    { ask: seat(['match'], asked) });
  assert.equal(r.code, 'not-connected');
  assert.match(r.message, /--by <owner> --verdict match\|differs/);
  assert.equal(asked.length, 0);
});

test('a held review and a held judge each mean waiting, said in words',
  async () => {
    const asked = [];
    const r = await run(world(), { ask: seat(['match'], asked),
      loop: config(true) });
    assert.match(r.message, /review step is held/);
    const open = process.env.MF_JUDGING_HOLD_FILE;
    process.env.MF_JUDGING_HOLD_FILE = put(path.join(os.tmpdir(),
      `held-${process.pid}.json`), '{"held":true}');
    try {
      const h = await run(world(), { ask: seat(['match'], asked) });
      assert.match(h.message, /judging is held by the owner/);
    } finally { process.env.MF_JUDGING_HOLD_FILE = open; }
    assert.equal(asked.length, 0);
    assert.match((await run(world(), {})).message, /no senior seat/);
  });

test('a comparison is due until the newest build matches (4lc)', () => {
  const order = read(world().file);
  assert.equal(matchDue(order), true);
  const matched = [{ verdict: 'match', record: '1|build|a' }];
  assert.equal(matchDue({ ...order, buildMatch: matched }), false);
  assert.equal(matchDue({ ...order, buildMatch: matched, records: [
    ...order.records, { ...order.records[0], finished: 'b' }] }), true);
});

test('a repair whose comparison then throws still reports the new build',
  async () => {
    const w = world();
    let n = 0;
    const first = seat(['differs']);
    const r = await run(w, { ask: async (q) => {
      n += 1;
      if (n > 1) throw new Error('seat down');
      return first(q);
    } });
    assert.equal(r.ok, false);
    assert.equal(r.rebuilt, true);
    assert.equal(r.doc.envelope.version, 2);
  });

test('a comparison that keeps failing is paid three times, then told',
  async () => {
    const w = world();
    let paid = 0;
    const deps = { ask: async () => {
      paid += 1;
      throw new Error('seat down');
    } };
    const all = [];
    for (let i = 0; i < 6; i += 1) all.push(await run(w, deps));
    assert.equal(paid, 3);
    assert.equal(all.at(-1).told, true);
    assert.match(all.at(-1).message, /could not be compared.*seat down/);
  });

test('a repair that is never connected is tried twice, then told',
  async () => {
    const w = world();
    let paid = 0;
    const maker = async () => {
      paid += 1;
      return { ok: false, code: 'not-connected', message: 'no key' };
    };
    const b = { ...builder(w), maker };
    const all = [];
    for (let i = 0; i < 6; i += 1) {
      all.push(await run(w, { ask: seat(['differs']) }, b));
    }
    assert.equal(paid, REPAIRS);
    assert.equal(all.at(-1).told, true);
  });

test('a waiting order names the build it waits on, to be told once',
  async () => {
    for (const [w, deps] of [[world({ judgeBy: 'owner' }),
      { ask: seat(['match']) }], [world(), {}],
    [world(), { ask: seat(['match']), loop: config(true) }]]) {
      assert.equal((await run(w, deps)).waits, '1|build|a');
    }
  });

test('the state names which build the comparison is of', () => {
  const base = read(world().file);
  const at = (records) => stateOf({ ...base, records,
    signed: ['brief-confirm', 'website-build'], conceptPath: 'cards',
    cardPick: undefined });
  assert.equal(at(base.records).step, 'build-match');
  assert.equal(at(base.records).round, 1);
  assert.equal(at([...base.records, { ...base.records[0],
    finished: 'b' }]).round, 2);
});

test('a repair that builds the same page stops unpaid: our own code',
  async () => {
    const w = world();
    const asked = [];
    const b = builder(w);
    const same = async (ctx) => {
      const made = await b.maker(ctx);
      put(path.join(w.dir, 'build', 'index.html'), page(1));
      return made;
    };
    const r = await run(w, { ask: seat(['differs'], asked) },
      { ...b, maker: same });
    assert.equal(asked.length, 1);
    assert.equal(r.told, true);
    assert.equal(r.rebuilt, true);
    assert.match(r.message, /same page.*our own page code/);
  });
