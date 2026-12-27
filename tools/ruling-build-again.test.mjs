// A ruling against a build while a paid repair is left: the builder is
// given the ruling's words and builds once more; no held row until none is.
import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/open-hold-for-tests.mjs';
import { buildMatchStep } from './lib/build-match-step.mjs';
import { onFile, shown } from './lib/words-testkit.mjs';
import { fileSha } from './lib/build-folder.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { dropper } from './lib/drop-testkit.mjs';
import { deciding } from './lib/ruling-model.mjs';
import { ruledTask } from './lib/ruling-case.mjs';

const RULING = 'Lift the headline above the picture.';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};

const said = (q) => {
  if (q.step !== 'talk') {
    return JSON.stringify({ verdict: 'differs', note: 'the headline' });
  }
  // the ruler says nothing of a ruled build: silence buys no second
  if (q.task.includes('Having seen the changed build')) return '';
  if (q.task.includes('"stands"')) return ruled(RULING, false);
  return q.task.includes('this ruling') ? had('I have the ruling.')
    : 'Understood.';
};

/** `plan`: what each asking of the builder does: 'new', 'same', 'refuse'.
 * `may(name)` throws where that call is to be dropped. */
function world(plan, may = () => {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'build-again-'));
  const picture = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), '<h1>build 1</h1>');
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', records: [{ artifact: 'website-build',
      buildDir: 'build', finished: 'a' },
      onFile(dir)], keptPreviews: [{ concept: 'c-1',
      image: picture, sha256: fileSha(picture) }] }));
  const asked = [];
  const maker = async (q) => {
    asked.push(q.differences);
    may('build');
    const does = plan[asked.length - 1];
    if (does === 'refuse') return { ok: false, code: 'failed', message: 'no' };
    if (does === 'new') {
      put(path.join(dir, 'build', 'index.html'), `<h1>${asked.length}</h1>`);
    }
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${asked.length}` }],
    doc: { envelope: { version: 1 }, body: {} } };
  };
  // what the manager is sent: the door adds the work to a decision
  const ruledOnWork = [];
  const flow = { main: async ([, at, rec]) => fs.writeFileSync(at,
    JSON.stringify({ ...read(at),
      records: [...read(at).records, read(rec)] })) };
  const step = (withMaker = true) => buildMatchStep({ file, jobNumber: 'J1',
    flow, maker: withMaker ? maker : undefined, deps: { jobsRoot: dir,
      ask: async (q) => {
        may(q.step);
        if (deciding()) ruledOnWork.push(ruledTask(q.task));
        return { model: 'claude-opus-5-6', costUsd: 0, text: said(q) };
      }, loop: config(false),
      seen: shown, capture: (from, to) => put(to, 'shot') } });
  const rows = () => (read(file).approvals ?? []).filter((r) =>
    r.kind === 'held');
  return { step, asked, rows, ruledOnWork };
}

test('the same page again: the builder gets the ruling and builds once more',
  async () => {
    const w = world(['same', 'new']);
    await w.step();
    assert.equal(w.asked.length, 2);
    assert.ok(w.asked[1].includes(RULING));
  });

test('a refused repair: the next run gives the builder the ruling',
  async () => {
    const w = world(['refuse', 'new']);
    await w.step();
    assert.deepEqual(w.rows(), []);
    await w.step();
    assert.ok(w.asked[1]?.includes(RULING));
  });

test('no builder yet: once one is connected it gets the ruling', async () => {
  const w = world(['new', 'new']);
  await w.step(false);
  // said at once: a ruling nobody can build on
  assert.match(w.rows()[0]?.why, /no builder is connected/);
  await w.step();
  assert.ok(w.asked[0]?.includes(RULING));
});

test('both repairs spent: one ruled build, then held once', async () => {
  const w = world(['new', 'new', 'new']);
  await w.step();
  await w.step();
  assert.equal(w.asked.length, 3);
  assert.equal(w.rows().length, 1);
});

/** Four runs of the step, the `at`-th call dropped once. */
async function runs(plan, first, at) {
  const { calls, may } = dropper(at);
  const w = world(plan, may);
  const threw = [];
  for (let n = 0; n < 4; n += 1) {
    // a ruler's ask that failed is made again on the clock's wait
    mock.timers.setTime(Date.now() + 11 * 60_000);
    await w.step(n > 0 || first).catch((e) => threw.push(e.message));
  }
  return { calls, asked: w.asked, rows: w.rows().length, threw };
}

for (const [name, plan, first] of [['the same page', ['same', 'new'], true],
  ['a refused repair', ['refuse', 'new'], true],
  ['no builder yet', ['new', 'new'], false],
  ['both spent', ['new', 'new'], true]]) {
  test(`build, ${name}: a drop at any call ends the same`, async () => {
    mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const want = await runs(plan, first, 0);
    const bad = [];
    for (let at = 1; at <= want.calls.n; at += 1) {
      const got = await runs(plan, first, at);
      const { dropped } = got.calls;
      const own = got.threw.filter((x) => !/dropped/.test(x));
      // a repair that died may be charged: it is one of the two, and the
      // ruled build follows them. A first comparison dropped before any
      // ruling leaves both ordinary repairs
      const unruled = !first && at === 1 && got.asked.length === 3;
      const same = got.rows === want.rows && got.asked.length <= 3
        && (dropped === 'build' || unruled
          || got.asked.length === want.asked.length
          && got.asked.at(-1).includes(RULING)
            === want.asked.at(-1).includes(RULING));
      if (!same || own.length) {
        bad.push(`call ${at} (${dropped}): built ${got.asked.length} for ${
          want.asked.length}, rows ${got.rows} for ${want.rows} ${
          own[0] ?? ''}`);
      }
    }
    mock.timers.reset();
    assert.deepEqual(bad, []);
  });
}

test('the manager who rules on a build is sent the built page', async () => {
  const w = world(['same', 'new']);
  await w.step();
  assert.match(w.ruledOnWork[0], /the work as it stands/);
  assert.match(w.ruledOnWork[0], /index\.html:\n<h1>build 1<\/h1>/);
});
