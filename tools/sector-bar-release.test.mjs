// A site ruled against and held, then released by the account manager:
// the builder is given the ruling and the release's words whole, and builds
// again. Without a release nothing is built. Scripted seats.
import './lib/open-hold-for-tests.mjs';
import { STAND_IN } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { barCompareStep, BAR_REPAIRS } from './lib/sector-bar-step.mjs';
import { referenceSheets } from './lib/sector-bar-sheets.mjs';
import { barFor } from './lib/sector-bar.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));
const ROW = 'tech-ai-saas';
const STUDIES = barFor({ sector: 'software' }).studies;

/** Sheets of each walk for each reference under <root>/<row>/<store>. */
function sheets(n = 3, kinds = ['main', 'menu', 'phone']) {
  const root = tmp('sheets-');
  for (const s of STUDIES) {
    for (const k of kinds) {
      for (let i = 1; i <= n; i += 1) {
        put(path.join(root, ROW, s.store, `${k}-00${i}.jpg`),
          `ref ${s.store} ${k} ${i}`);
      }
    }
  }
  return root;
}
const SHEETS = sheets();

function world(over = {}) {
  const dir = tmp('bar-step-');
  put(path.join(dir, 'build', 'index.html'), '<!doctype html><p>1</p>');
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', sector: 'software', records: [
      { artifact: 'website-build', buildDir: 'build', finished: 'a' }],
    // the contact check of this build has passed (its own tests)
    contactChecks: [{ record: '1|build|a', outcome: 'pass' }],
    ...over }));
  const walk = async () => Object.fromEntries(['main', 'menu', 'phone']
    .map((k) => [k, [1, 2, 3, 4].map((i) => put(path.join(dir, 'walk',
      `${k}-00${i}.jpg`), `ours ${k} ${i}`))]));
  return { dir, file, walk };
}

/** A judge: ours stands above `beaten` references, one call for each;
 * `no` points fail. */
const judge = (beaten, no = [], asked = [], duels = []) => async (q) => {
  asked.push(q);
  const base = { model: 'claude-opus-5-6', costUsd: 0 };
  // the contact check of a rebuilt site: the specialist, then the signer
  if (q.step === 'contact-check') {
    return { ...base, text: JSON.stringify({ findings: [], leads: [],
      summary: 'Every page leads a visitor to contact.' }) };
  }
  if (q.step === 'contact-sign') return { ...base, text: '{"sign":true}' };
  if (q.step === 'talk') {
    const asks = (w) => q.task.includes(w);
    const text = asks('"stands"') ? ruled('It goes back.', false)
      : asks('names nothing of theirs')
        ? '{"settled":true,"words":"I take the build."}'
      : asks('"settled"')
        ? '{"settled":false,"words":"The concept is weak."}'
        : had('I have it.');
    return { ...base, text };
  }
  if (q.step === 'review') {
    const points = barFor({ sector: 'software' }).points;
    return { ...base, text: '', barAnswers: Object.fromEntries(points
      .map((p) => [p.id, no.includes(p.id)
        ? { yes: false, aspect: 'motion', saw: 'nothing moves at all' }
        : { yes: true, saw: 'seen plainly on the sheets' }])) };
  }
  const label = q.files.find((f) => f.bytes.toString().startsWith('ours'))
    .name.split('-')[1];
  const all = [...new Set(q.files.map((f) => f.name.split('-')[1]))];
  const order = all.filter((l) => l !== label);
  order.splice(duels.push(label) <= beaten ? 1 : 0, 0, label);
  const why = Object.fromEntries(order.slice(0, -1).map((l) => [l, [
    { aspect: 'motion', why: 'nothing moves with the scroll at all' },
    { aspect: 'design', why: 'the type is small and flat on phones' }]]));
  return { ...base, text: JSON.stringify({ weakestFirst: order, why }) };
};

const deps = (w, ask, extra = {}) => ({ ask, walk: w.walk,
  frames: (row, studies) => referenceSheets(row, studies, SHEETS),
  jobsRoot: w.dir, loop: config(false), ...extra });
const step = (w, ask, extra, maker) => barCompareStep({ file: w.file,
  jobNumber: 'J1', maker, flow: undefined, deps: deps(w, ask, extra) });

const flow = { main: async ([, file, rec]) => {
  const o = read(file);
  fs.writeFileSync(file, JSON.stringify({ ...o,
    records: [...o.records, read(rec)] }));
} };
const rows = (w) => (read(w.file).approvals ?? [])
  .filter((r) => r.kind === 'held' && r.seat === 'web-developer');

/** A site held after its repairs and the ruled builds: `w.run(beaten)` is
 * one more step. */
async function heldSite(mute = false, word = undefined) {
  const w = world();
  Object.assign(w, { mute, judge: word });
  w.builds = 1;
  const maker = async ({ differences } = {}) => {
    w.told = differences;
    (w.all ??= []).push(differences);
    w.builds += 1;
    put(path.join(w.dir, 'build', 'index.html'),
      `<!doctype html><p>${w.builds}</p>`);
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${w.builds}` }], doc: { envelope: { version: 1 },
      body: {} } };
  };
  w.asked = [];
  const seat = (beaten) => {
    const base = judge(beaten, [], w.asked);
    return async (q) => {
      const say = (text) => ({ model: 'claude-opus-5-6', costUsd: 0, text });
      if (q.step === 'talk' && q.task.includes('Having seen the changed')) {
        w.seen = (w.seen ?? 0) + 1;
        if (w.judge === 'throws') throw new Error('the line is down');
        return say(w.judge === 'no' ? JSON.stringify({ settled: false,
          words: 'The type is still small.' }) : '');
      }
      if (q.step === 'talk' && q.task.includes('this ruling') && w.mute) {
        return say(JSON.stringify({ confirmed: false, words: 'Again.' }));
      }
      return base(q);
    };
  };
  w.run = (beaten) => barCompareStep({ file: w.file, jobNumber: 'J1',
    maker, flow, deps: deps(w, seat(beaten)) });
  for (let i = 0; i <= BAR_REPAIRS + 2; i += 1) await w.run(0);
  assert.equal(rows(w).length, 1, 'held with one row');
  return w;
}

for (const [word, more] of [[undefined, 1], ['no', 2]]) {
  test(`two repairs, then ${more} ruled, then held (judge ${word})`,
    async () => {
      const w = await heldSite(false, word);
      // the first build, the two repairs and the ruled ones
      assert.equal(w.builds, 3 + more);
      assert.deepEqual(w.all.map((x) => /It goes back\./.test(x)),
        [false, false, ...Array(more).fill(true)]);
      await w.run(0);
      await w.run(0);
      assert.deepEqual([w.builds, rows(w).length], [3 + more, 1]);
    });
}

const release = async (w) => {
  for (const r of rows(w)) {
    await releaseRow(w.file, r.order, { matter: r.matter,
      words: 'Make the type larger.', by: 'account-manager' });
  }
};

test('held and not released, nothing is built', async () => {
  const w = await heldSite();
  const builds = w.builds;
  await w.run(0);
  await w.run(0);
  assert.equal(w.builds, builds);
  assert.equal(rows(w).length, 1);
});

test('released, the builder gets the ruling and the words', async () => {
  const w = await heldSite();
  const builds = w.builds;
  await release(w);
  await w.run(0);
  assert.equal(w.builds, builds + 1);
  assert.match(w.told, /It goes back\./);
  assert.match(w.told, /releasing the hold: Make the type larger\./);
  assert.deepEqual(rows(w), []);
});

const ticks = async (w) => {
  for (let i = 0; i < 5; i += 1) await w.run(0);
  return [w.builds, rows(w).length];
};

test('released without a yes: nothing is built', async () => {
  const w = await heldSite(true);
  const builds = w.builds;
  await release(w);
  assert.deepEqual(await ticks(w), [builds, 1]);
});

test('released, a silent judge buys no second build', async () => {
  const w = await heldSite();
  const builds = w.builds;
  await release(w);
  assert.deepEqual(await ticks(w), [builds + 1, 1]);
});

test('the judge says no: a second build with every word, then one row',
  async () => {
    const w = await heldSite();
    const builds = w.builds;
    await release(w);
    w.judge = 'no';
    w.all = [];
    assert.deepEqual(await ticks(w), [builds + 2, 1]);
    for (const said of w.all) {
      assert.match(said, /It goes back\./);
      assert.match(said, /releasing the hold: Make the type larger\./);
    }
    assert.match(w.all[1], /The type is still small\./);
  });

const later = (t, minutes) => t.mock.timers.setTime(Date.now()
  + minutes * 60_000);
const clocked = (t) => t.mock.timers.enable({ apis: ['Date'],
  now: Date.now() });

for (const minutes of [10, 60, 360]) {
  // the confirmed ruling buys its one build; no release, no second
  test(`a late yes after ${minutes} min is no release`, async (t) => {
    clocked(t);
    const w = await heldSite(true);
    const builds = w.builds;
    later(t, minutes);
    w.mute = false;
    assert.deepEqual(await ticks(w), [builds + 1, 1]);
  });
  test(`released, the yes ${minutes} min late buys one build`,
    async (t) => {
      clocked(t);
      const w = await heldSite(true);
      const builds = w.builds;
      await release(w);
      await w.run(0);
      assert.equal(w.builds, builds, 'nothing before the yes');
      later(t, minutes);
      w.mute = false;
      assert.deepEqual(await ticks(w), [builds + 1, 1]);
    });
}

test('a ruler who cannot be asked: counted, waited for, then told',
  async (t) => {
    clocked(t);
    const w = await heldSite();
    const builds = w.builds;
    await release(w);
    Object.assign(w, { judge: 'throws', seen: 0 });
    await w.run(0);
    const asks = [];
    for (const minutes of [0, 1, 10, 1, 50, 1]) {
      later(t, minutes);
      await w.run(0);
      asks.push([w.seen ?? 0, (read(w.file).approvals ?? []).filter((r) =>
        r.matter.startsWith('bar-compare/web-developer/')).length]);
    }
    assert.deepEqual(asks, [[1, 0], [1, 0], [2, 0], [2, 0], [3, 1], [3, 1]]);
    assert.equal(w.builds, builds + 1, 'nothing more is bought');
    w.judge = 'no';
    later(t, 360);
    await w.run(0);
    assert.equal(w.builds, builds + 2, 'taken up again');
  });
