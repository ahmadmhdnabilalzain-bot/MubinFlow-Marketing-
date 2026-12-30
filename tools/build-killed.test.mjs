// A run dies at any file write of the step: reruns buy no more than a run
// that never died, and what is held keeps its one row. Stand-in seats.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import './lib/open-hold-for-tests.mjs';
import { buildMatchStep } from './lib/build-match-step.mjs';
import { onFile, shown } from './lib/words-testkit.mjs';
import { fileSha } from './lib/build-folder.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { walked } from './lib/kill-writes-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const TICKS = 10;

/** `judge`: what the ruler says of a ruled build. `rebuilds`: builds that
 * someone else files after the step has settled. */
function world(judge) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'killed-'));
  const image = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), '<h1>build 1</h1>');
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', records: [{ artifact: 'website-build',
      buildDir: 'build', finished: 'a' },
      onFile(dir)], keptPreviews: [{ concept: 'c-1',
      image, sha256: fileSha(image) }] }));
  const w = { dir, file, bought: 0 };
  const answer = (q) => {
    if (q.step !== 'talk') {
      return JSON.stringify({ verdict: w.verdict
        ?? (w.bought >= w.passAt ? 'match' : 'differs'),
        note: 'the headline' });
    }
    if (q.task.includes('Having seen the changed build')) {
      if (w.says !== undefined) return w.says;
      if (judge === 'silent') return '';
      return JSON.stringify({ settled: judge === 'yes', words: 'Seen.' });
    }
    if (q.task.includes('"stands"')) {
      if (judge === 'ruler-throws') throw new Error('the line is down');
      return ruled('Lift it.', false);
    }
    return q.task.includes('this ruling') ? had('I have it.')
      : 'Understood.';
  };
  w.calls = 0;
  const maker = async () => {
    w.calls += 1;
    if (w.off?.includes(w.calls)) {
      return { ok: false, code: 'not-connected', message: 'no line' };
    }
    w.bought += 1;
    put(path.join(dir, 'build', 'index.html'), `<h1>b${w.bought}</h1>`);
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${w.bought}` }], doc: { envelope: { version: 1 },
      body: {} } };
  };
  const flow = { main: async ([, at, rec]) => {
    const o = read(at);
    const next = `${at}.new`;
    fs.writeFileSync(next, JSON.stringify({ ...o,
      records: [...o.records, read(rec)] }));
    fs.renameSync(next, at);
  } };
  w.run = (built = maker) => buildMatchStep({ file, jobNumber: 'J1', flow,
    maker: built,
    deps: { jobsRoot: dir, loop: config(false), ask: async (q) => ({
      model: 'claude-opus-5-6', costUsd: 0, text: answer(q) }),
    seen: shown, capture: (_f, to) => put(to, 'shot') } });
  w.rows = () => (read(file).approvals ?? []).filter((r) =>
    r.kind === 'held');
  return w;
}

async function killed(judge, at) {
  const w = world(judge);
  const writes = await walked(at, TICKS, () => w.run());
  return { w, writes, got: { bought: w.bought, rows: w.rows().length } };
}

for (const [judge, bought] of [['no', 4], ['silent', 3], ['yes', 3],
  ['ruler-throws', 2]]) {
  test(`killed at any write, the ruler answering ${judge}`, async () => {
    const clean = await killed(judge, 0);
    assert.deepEqual(clean.got, { bought, rows: 1 });
    const bad = [];
    for (let at = 1; at <= clean.writes; at += 1) {
      const { got } = await killed(judge, at);
      if (got.bought > bought || got.rows !== 1) {
        bad.push(`write ${at}: bought ${got.bought} rows ${got.rows}`);
      }
    }
    assert.deepEqual(bad, [], `${clean.writes} writes`);
  });
}

/** A build someone else files. */
const filedBy = (w, n) => {
  put(path.join(w.dir, 'build', 'index.html'), `<h1>later ${n}</h1>`);
  const o = read(w.file);
  fs.writeFileSync(w.file, JSON.stringify({ ...o, records: [...o.records,
    { artifact: 'website-build', buildDir: 'build', finished: `x${n}` }] }));
};

test('after a round passed, a later difference is a new matter: its row '
  + 'stays, nothing is bought, a release buys again', async () => {
  const w = world('yes');
  // the ruled build, the third, meets the picture
  w.passAt = 3;
  for (let i = 0; i < 3; i += 1) await w.run();
  assert.equal(w.rows().length, 0, 'the round passed');
  const bought = w.bought;
  w.verdict = 'differs';
  filedBy(w, 0);
  const rows = [];
  for (let i = 0; i < 4; i += 1) {
    await w.run();
    rows.push(w.rows().length);
  }
  assert.deepEqual([w.bought, rows], [bought, [1, 1, 1, 1]]);
  const [row] = w.rows();
  assert.doesNotMatch(row.matter, /1\|build\|a$/, 'its own talk');
  await release(w);
  for (let i = 0; i < 3; i += 1) await w.run();
  assert.ok(w.bought > bought, 'the release buys');
});

test('no builder ever connected: once ruled, one row says so', async () => {
  const w = world('yes');
  for (let i = 0; i < 6; i += 1) await w.run(null);
  const [row, ...more] = w.rows();
  assert.deepEqual([more.length, w.bought], [0, 0]);
  assert.match(row.why, /no builder is connected/);
  await w.run();
  assert.ok(w.bought > 0, 'once connected it builds');
});

const release = async (w) => {
  for (const r of w.rows()) {
    await releaseRow(w.file, r.order, { matter: r.matter,
      words: 'Larger.', by: 'account-manager' });
  }
};

async function releasedKill(judge, at) {
  const w = world(judge);
  await walked(0, TICKS, () => w.run());
  await release(w);
  const before = w.bought;
  const writes = await walked(at, TICKS, () => w.run());
  return { writes, got: { bought: w.bought - before,
    rows: w.rows().length } };
}

for (const [judge, more] of [['no', 2], ['silent', 1], ['yes', 1]]) {
  test(`released, killed at any write, the ruler answering ${judge}`,
    async () => {
      const clean = await releasedKill(judge, 0);
      assert.deepEqual(clean.got, { bought: more, rows: 1 });
      const bad = [];
      for (let at = 1; at <= clean.writes; at += 1) {
        const { got } = await releasedKill(judge, at);
        if (got.bought > more || got.rows !== 1) {
          bad.push(`write ${at}: bought ${got.bought} rows ${got.rows}`);
        }
      }
      assert.deepEqual(bad, [], `${clean.writes} writes`);
    });
}

test('each ruled build has its own two tries to connect', async () => {
  const w = world('no');
  // calls 3 and 5: the first try of each ruled build finds no line
  w.off = [3, 5];
  await walked(0, TICKS, () => w.run());
  assert.deepEqual([w.calls, w.bought, w.rows().length], [6, 4, 1]);
});

test('a running round with no builder connected asks no builder',
  async () => {
    const w = world('no');
    w.off = [3];
    await w.run();
    const got = await w.run(null);
    assert.equal(got.ok, false);
    assert.equal(w.calls, 3);
  });

for (const [name, broken] of [['a flag as text', '{"settled":"false",'
  + '"words":"Still small."}'], ['no words', '{"settled":false}']]) {
  test(`the ruler's second word as ${name} is an unanswered ask: asked `
    + 'again on the clock, and its no then buys', async () => {
    const w = world('no');
    w.says = broken;
    await walked(0, 4, () => w.run());
    assert.deepEqual([w.bought, w.rows().length], [3, 1]);
    delete w.says;
    await walked(0, 8, () => w.run());
    assert.equal(w.bought, 4);
  });
}

test('ruled with no builder at run one, then another step rebuilds: the '
  + 'row stands at every run and a release buys', async () => {
  const w = world('yes');
  await w.run(null);
  assert.equal(w.rows().length, 1, 'a row at run one');
  filedBy(w, 0);
  const rows = [];
  for (let i = 0; i < 6; i += 1) {
    await w.run(null);
    rows.push(w.rows().length);
  }
  assert.equal(rows.length, 6);
  assert.ok(rows.every((n) => n >= 1), rows.join());
  await release(w);
  for (let i = 0; i < 3; i += 1) await w.run();
  assert.ok(w.bought > 0);
});
