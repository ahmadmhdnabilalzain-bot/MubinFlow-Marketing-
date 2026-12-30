// The sector comparison as the order's step (LEDGER 5af): our site's
// recorded walks beside the references', blind; it passes only at or
// above their middle with no point answered no; each failing goes back
// to its seat. Scripted seats; the judging hold stands.
import { noAnswer } from './lib/seat-silence.mjs';
import './lib/open-hold-for-tests.mjs';
import { STAND_IN } from './lib/sector-bar-testkit.mjs';
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { barCompareStep, BAR_REPAIRS } from './lib/sector-bar-step.mjs';
import { barCompareProblems, readPoints, readRanking, verdictOf }
  from './lib/sector-bar-compare.mjs';
import { cutInto, fetchSheets, kindOf, referenceSheets, sameCounts }
  from './lib/sector-bar-sheets.mjs';
import { barFor } from './lib/sector-bar.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { had,ruled } from './lib/had-testkit.mjs';
import { dropper } from './lib/drop-testkit.mjs';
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

test('blind: letters only, the same sheets of every walk, then every '
  + 'point of our site alone', async () => {
  const w = world();
  const asked = [];
  assert.deepEqual(await step(w, judge(2, [], asked)), { ok: true });
  // one blind call for each reference, never more than 20 pictures
  const compared = asked.filter((q) => q.step !== 'talk');
  const ranks = compared.slice(0, -1);
  const check = compared.at(-1);
  assert.equal(ranks.length, STUDIES.length);
  assert.equal(compared.length, STUDIES.length + 1);
  // then one word of the comparing seat's own for the builder
  assert.equal(asked.length, compared.length + 1);
  assert.ok(compared.every((q) => q.files.length <= 20));
  const [rank] = ranks;
  const sent = `${rank.task} ${rank.files.map((f) => f.name).join(' ')}`;
  for (const s of STUDIES) assert.doesNotMatch(sent, new RegExp(s.store));
  assert.equal(rank.step, 'rank');
  assert.equal(rank.files.length, 2 * 3 * 3);
  assert.equal(check.step, 'review');
  assert.equal(check.files.length, 3 * 4);
  assert.ok(check.files.every((f) => f.bytes.toString().startsWith('ours')));
  const entry = read(w.file).barCompare[0];
  assert.equal(entry.place, 3);
  assert.equal(entry.points.length, 4);
  // the next run is the reviewer's (page-review.test.mjs); once their
  // look has passed, the comparison itself is not asked for again
  const order = read(w.file);
  fs.writeFileSync(w.file, JSON.stringify({ ...order, pageReviews: [{
    record: order.barCompare[0].record, outcome: 'pass' }] }));
  assert.equal((await step(w, judge(2))).note, 'bar-compare: not due');
});

test('planted: below the middle goes back, each reason to its seat',
  async () => {
    const w = world();
    const r = await step(w, judge(1));
    assert.equal(r.ok, false);
    assert.match(r.message, /film-producer: nothing moves/);
    assert.match(r.message, /web-developer: the type is small/);
    const order = read(w.file);
    assert.equal(order.barCompare[0].below, true);
    assert.match(barCompareProblems(order, 1, w.file).join(), /middle/);
    assert.match(barCompareProblems({ ...order, barCompare: [] }, 1,
      w.file).join(), /was not compared/);
  });

test('planted: above every reference, one point answered no still fails',
  async () => {
    const w = world();
    const r = await step(w, judge(3, ['any-2']));
    assert.equal(r.ok, false);
    assert.match(r.message, /film-producer: any-2: nothing moves/);
    const [entry] = read(w.file).barCompare;
    assert.equal(entry.below, false);
    assert.deepEqual(entry.no, ['any-2']);
    assert.match(barCompareProblems(read(w.file), 1, w.file).join(),
      /any-2/);
  });

test('the middle: three references need two beaten', () => {
  const order = ['A', 'B', 'C', 'D'];
  const why = { B: [{ aspect: 'motion', why: 'x' }] };
  assert.equal(verdictOf({ order, why }, 'B').weaker, true);
  assert.equal(verdictOf({ order, why }, 'C').weaker, false);
  assert.equal(verdictOf({ order: [...order, 'E'], why: {} }, 'C').weaker,
    false);
});

test('the builder is told its reasons and builds again, bounded',
  async () => {
    const w = world();
    const told = [];
    const maker = async (c) => { told.push(c.differences);
      return { ok: false, code: 'failed', message: 'no builder' }; };
    assert.equal((await step(w, judge(0), {}, maker)).message,
      'no builder');
    assert.equal(told[0], 'the type is small and flat on phones');
    for (let i = 0; i < BAR_REPAIRS; i += 1) {
      await step(w, judge(0), {}, maker);
    }
    assert.equal(told.length, BAR_REPAIRS);
  });

test('planted: too few references with sheets never passes', async () => {
  const w = world();
  const asked = [];
  const none = await step(w, judge(2, [], asked), { frames: (row, st) =>
    referenceSheets(row, st, sheets(2, ['main'])) });
  assert.match(none.message, /at least 3 are needed/);
  assert.equal(asked.length, 0);
});

test('planted: an unanswered point, a hold or no sector stops it',
  async () => {
    const w = world();
    const half = async (q) => (q.step === 'review'
      ? { text: '', barAnswers: {} } : judge(2)(q));
    await assert.rejects(step(w, half), /no yes or no for: any-1/);
    const held = world();
    const r = await step(held, judge(2), { loop: config(true) });
    assert.match(r.message, /held by the owner/);
    assert.match((await step(world({ sector: undefined }), judge(2)))
      .message, /no sector row/);
    assert.ok(STAND_IN);
  });

test('an owner-judged order waits for the owner', async () => {
  const w = world({ ownSite: true, judgeBy: 'owner' });
  assert.match((await step(w, judge(2))).message, /owner judges/);
});

test('a ranking that skips a site or gives no reason is refused', () => {
  const labels = ['A', 'B', 'C'];
  assert.throws(() => readRanking('{"weakestFirst":["A","B"]}', labels),
    /every site once/);
  assert.throws(() => readRanking(JSON.stringify({ weakestFirst: labels,
    why: { A: [{ aspect: 'taste', why: 'does not look good' }] } }),
  labels), /known aspect/);
  assert.throws(() => readPoints({}, [{ id: 'any-1' }]), /any-1/);
});

test('recordings are cut into walks by name; the store is read by the '
  + 'study\'s own name and nothing is kept in the repository', async () => {
  assert.equal(kindOf('rec-walk-desktop.mp4'), 'main');
  assert.equal(kindOf('rec2-phone.mp4'), 'phone');
  assert.equal(kindOf('rec-menu.mp4'), 'menu');
  const cut = (file, { out }) => put(path.join(out, 'sheet-001.jpg'), file);
  const asked = [];
  const d = { store: async () => ({}), fetchKept: async (s, which, to) =>
    put(path.join(to, which.split('/')[1]), which),
  listKept: async (s, name) => { asked.push(name);
    return ['rec-walk.mp4', 'rec-phone.mp4', 'files.md']
      .map((n) => ({ name: n })); } };
  const root = tmp('frames-root-');
  const got = await fetchSheets(ROW, STUDIES[0], root, d, cut);
  assert.deepEqual(asked, [STUDIES[0].store]);
  assert.deepEqual(got.kinds.sort(), ['main', 'phone']);
  assert.equal(referenceSheets(ROW, [STUDIES[0]], root).length, 1);
  await assert.rejects(fetchSheets(ROW, STUDIES[0], 'lab/x', d, cut),
    /stay out of the repository/);
  assert.equal(cutInto(tmp('c-'), {}, cut).length > 0, true);
  assert.deepEqual(sameCounts([{ main: ['a', 'b'] }, { main: ['c'] }]),
    { main: 1 });
});

test('a build changed after it passed is compared again', async () => {
  const w = world();
  assert.deepEqual(await step(w, judge(2)), { ok: true });
  put(path.join(w.dir, 'build', 'index.html'), '<!doctype html><p>2</p>');
  assert.match(barCompareProblems(read(w.file), 1, w.file).join(),
    /changed since/);
  assert.deepEqual(await step(w, judge(2)), { ok: true });
  assert.equal(read(w.file).barCompare.length, 2);
});

/** Eight runs of a weak site with a builder that does `plan`, the `at`-th
 * call dropped once. */
async function bounced(plan, at) {
  const w = world();
  const { calls, may } = dropper(at);
  const told = [];
  const threw = [];
  const maker = async (c) => {
    told.push(c.differences);
    may('build');
    if (plan[told.length - 1] === 'refuse') {
      return { ok: false, code: 'failed', message: 'no' };
    }
    put(path.join(w.dir, 'build', 'index.html'),
      `<p>${told.length}</p><a href="tel:+97140000000">Call us</a>`);
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${told.length}` }], doc: { envelope: { version: 1 },
      body: {} } };
  };
  const flow = { main: async ([, file, rec]) => put(file, JSON.stringify({
    ...read(file), records: [...read(file).records, read(rec)] })) };
  const judged = judge(0);
  const ask = async (q) => {
    may(q.step);
    return judged(q);
  };
  mock.timers.enable({ apis: ['Date'], now: Date.now() });
  for (let n = 0; n < 8; n += 1) {
    // an ask that failed is made again on the clock's wait
    mock.timers.setTime(Date.now() + 11 * 60_000);
    await barCompareStep({ file: w.file, jobNumber: 'J1', maker, flow,
      deps: deps(w, ask) }).catch((e) => threw.push(e.message));
  }
  mock.timers.reset();
  const rows = (read(w.file).approvals ?? []).filter((r) => r.kind === 'held');
  const held = [...new Set(rows.map((r) => r.seat))].sort().join('+');
  return { calls, told, rows: rows.length, held, threw };
}

for (const plan of [['refuse', 'new'], ['new', 'new']]) {
  test(`bar ${plan.join(' then ')}: a drop at any call ends the same`,
    async () => {
      const want = await bounced(plan, 0);
      assert.deepEqual(want.threw, [], 'the clean run throws nothing');
      assert.ok(want.calls.names.includes('contact-check'));
      // a refused repair is ruled on early: the ruled builds follow it
      assert.equal(want.told.length, plan[0] === 'refuse' ? 3 : 4);
      assert.ok(want.told[1].includes('It goes back.') || plan[0] === 'new');
      const bad = [];
      for (let at = 1; at <= want.calls.n; at += 1) {
        const got = await bounced(plan, at);
        const { dropped } = got.calls;
        const own = got.threw.filter((x) => !/dropped/.test(x));
        // a repair that died may be charged: it is one of the two
        // each seat that would be held is held, with no more notes; a
        // repair that died may be charged and leave the builder held too
        // never past the clean run's exact count. One case differs: where
        // the build that would be refused is dropped, nothing is refused
        // or ruled early, so it is the plain 2+1+1, four
        const unrefused = plan[0] === 'refuse'
          && at === want.calls.names.indexOf('build') + 1;
        const same = (unrefused ? got.told.length === 4
          : got.told.length <= want.told.length)
          && (dropped === 'build'
          ? want.held.split('+').every((s) => got.held.includes(s))
          : got.held === want.held && got.rows <= want.rows
            && got.told.length === want.told.length);
        if (!same || own.length) {
          bad.push(`call ${at} (${dropped}): built ${got.told.length} for ${
            want.told.length}, held ${got.held}/${got.rows} for ${
            want.held}/${want.rows} ${own[0] ?? ''}`);
        }
      }
      assert.deepEqual(bad, [], `clean: ${want.held}/${want.rows}, ${
        want.calls.n} calls`);
    });
}

test('a build that cannot be compared is held with one row, gone once a '
  + 'new build is compared', async () => {
  const w = world();
  // answered, and the answer cannot be used
  const away = async () => ({ text: 'no', costUsd: 0, model: 'x' });
  for (let n = 0; n < 2; n += 1) {
    await assert.rejects(step(w, away));
  }
  const rows = () => (read(w.file).approvals ?? []).map((r) => [r.kind,
    r.matter]);
  // the third failure files the row itself
  for (let n = 0; n < 2; n += 1) {
    assert.match((await step(w, away)).message, /in 3 tries/);
  }
  assert.deepEqual(rows(), [['held', 'bar-compare:compare:1|build|a']]);
  // a new build is compared anew, and the row of the old one goes
  const order = read(w.file);
  order.records.push({ artifact: 'website-build', buildDir: 'build',
    finished: 'b' });
  order.contactChecks.push({ record: '2|build|b', outcome: 'pass' });
  fs.writeFileSync(w.file, JSON.stringify(order));
  assert.deepEqual(await step(w, judge(2)), { ok: true });
  assert.deepEqual(rows(), []);
});

test('a comparison given up is asked again by its row\'s go-on alone',
  async () => {
    const w = world();
    let paid = 0;
    const away = async () => {
      paid += 1;
      return { text: 'no', costUsd: 0, model: 'x' };
    };
    const rows = () => (read(w.file).approvals ?? []).map((r) => r.matter);
    const nine = async () => {
      for (let n = 0; n < 9; n += 1) await step(w, away).catch(() => {});
    };
    const goOn = () => releaseRow(w.file, 'J1', { matter: rows()[0],
      words: 'Compare it again.', by: 'account-manager' });
    await nine();
    assert.equal(paid, 3);
    assert.deepEqual(rows(), ['bar-compare:compare:1|build|a']);
    await goOn();
    await nine();
    assert.equal(paid, 6);
    assert.deepEqual(rows(), ['bar-compare:compare:1|build|a']);
    await goOn();
    assert.deepEqual(await step(w, judge(2)), { ok: true });
    assert.deepEqual(rows(), []);
  });

test('a silent judge of the comparison: one row, no try, goes on when back',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2027-01-01') });
    const w = world();
    const down = async () => { throw noAnswer('seat down'); };
    const rows = () => (read(w.file).approvals ?? []).map((r) => r.matter);
    for (let h = 0; h < 240; h += 6) {
      assert.match((await step(w, down)).message, /gave no answer/);
      assert.deepEqual(rows(), ['bar-compare:silent:1|build|a']);
      t.mock.timers.tick(6 * 3_600_000);
    }
    assert.deepEqual(await step(w, judge(2)), { ok: true });
    assert.deepEqual(rows(), []);
  });
