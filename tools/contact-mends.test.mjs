// The contact check of a client's website: words are never cut, a pass is
// said, never assumed, and a held talk never goes silent. USD 0.
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { keepWords, sendBack } from './lib/contact-copy-road.mjs';
import { lineOf } from './lib/contact-check.mjs';
import { listed, pointsOf } from './lib/site-copy-points.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { barCompareStep } from './lib/sector-bar-step.mjs';
import { revised } from './lib/site-revise.mjs';
import { talkProblems } from './lib/talks.mjs';
import { FAULT, read, site, WORDS } from './lib/contact-testkit.mjs';

const e = await import('../packages/engine/src/marketing/index.ts');
const signed = { artifact: 'website-copy', client: 'us', version: 1,
  date: '2026-12-20', status: 'signed-off', author: 'copywriter',
  signOff: { by: 'creative-director', date: '2026-12-20' },
  reviews: [], openItems: [] };

/** The copy road over a store that keeps to the contract's limits. */
function copyHost() {
  const seen = { items: [], reason: '', logged: '' };
  return { seen, w: { client: 'us', job: 'J-1', env: {},
    e: { marketingApplyMove: (env, move) => {
      assert.ok(move.reason.length <= 300, 'reason over the limit');
      seen.reason = move.reason;
      return e.marketingApplyMove(env, move,
        { today: '2027-01-10', major: false, newerSignedOff: false });
    } },
    m: { marketingLogEvent: async (_, x) => {
      assert.ok(x.what.length <= 300, 'log over the limit');
      seen.logged = x.what;
    } },
    store: {
      list: async () => ({ ok: true, records: [{ version: 1,
        record: { id: 'd', envelope: signed, body: {} } }] }),
      replace: async (_c, _k, r) => {
        for (const o of r.envelope.openItems) {
          assert.ok(o.item.length <= 300, 'item over the limit');
          seen.items.push(o.item);
        }
        return { ok: true };
      } } } };
}
test('1, 2: the builder road gets them through contactStep', async () => {
  const w = site({ findings: [{ ...FAULT, owner: 'web-developer' }] });
  await w.toRuling();
  w.next();
  const r = await w.step();
  const line = r.findings.map(lineOf).join('\n');
  for (const part of ['Vague call', '"Go"', WORDS]) {
    assert.ok(line.includes(part), `lost: ${part.slice(0, 30)}`);
  }
});

const ODD = [{ settled: 'false', words: 'No, it is still wrong' },
  { settled: true }, { settled: true, words: '...' },
  { settled: true, words: 'Yes', error: 'x' }, {}, 'It is fine now.', ''];
for (const [n, said] of ODD.entries()) {
  test(`3: an odd answer ${n} closes no ruling, and is asked on the clock`,
    async () => {
      const w = site({ said: { ruled: said } });
      await w.toRuling();
      w.page('Call us, the handle is straight');
      w.next();
      const r = await w.run();
      assert.equal(w.ruled().acted, undefined, 'the ruling was closed');
      assert.equal(r.ok, false);
      assert.equal(r.code, 'held');
      assert.ok(talkProblems(w.talks()).length);
    });
}

test('3: a real no stays owed; a real yes closes', async () => {
  const no = site();
  await no.toRuling();
  no.page('Press');
  no.next();
  await no.step();
  assert.equal(no.ruled().acted, undefined);
  const yes = site({ said: { ruled: { settled: true, words: 'It does.' } } });
  await yes.toRuling();
  yes.page('Call us');
  yes.next();
  await yes.step();
  assert.ok(yes.ruled().acted);
});

test('4: a ruling confirmed late judges the mended page', async () => {
  let held = true;
  const w = site({ said: {
    'contact-have': () => (held ? {} : { confirmed: true, words: 'I have' }),
    ruled: { settled: true, words: 'It does.' } } });
  await w.step();
  for (let n = 0; n < 4; n += 1) { w.next(); await w.run(); }
  assert.ok(w.ruled());
  // the maker mends while the confirmation is still missing
  w.page('Call us, mended');
  held = false;
  const { releaseRow } = await import('./lib/talk-release.mjs');
  for (const r of w.rows()) {
    await releaseRow(w.file, 'J-1', { matter: r.matter, words: 'Ask again.',
      by: 'account-manager' });
  }
  w.next();
  await w.run();
  assert.equal(w.count('ruled'), 1, 'the mended page was never judged');
  assert.ok(w.ruled().acted);
});

test('5: a cannot-say row stays until the talk is settled', async () => {
  const w = site({ said: { ruled: { settled: true, words: 'It does.' } } });
  await w.toRuling();
  w.page('<span>Go</span>');
  w.next();
  await w.run();
  assert.equal(w.rows().length, 1, 'no row for cannot say');
  w.page('Go');
  await w.run();
  assert.equal(w.rows().length, 1, 'the row went while the talk is held');
  w.page('Call us');
  w.next();
  await w.run();
  assert.ok(w.ruled().acted);
  assert.equal(w.rows().length, 0);
});

const BAD = ['It all looks fine to me.', ''];
for (const [step, said] of [['contact-check', BAD], ['contact-sign', BAD],
  ['contact-confirm', BAD]]) {
  for (const [n, v] of said.entries()) {
    test(`6: ${step} in ${n ? 'nothing' : 'prose'}: a row, no throw`,
      async () => {
        const w = site({ said: step === 'contact-confirm' ? {} : {} });
        if (step === 'contact-confirm') {
          await w.step();
          w.next();
        }
        w.said[step] = v;
        const r = await w.run();
        assert.equal(r.code, 'held');
        assert.equal(r.held[0].clock, true);
        assert.equal(w.rows().length, 1);
      });
  }
}

const NOPASS = [{ summary: 'I cannot judge these pages.' },
  { summary: 'x', error: 'model refused' },
  { summary: 'x', findings: 'The call is vague' },
  { summary: 'x', findings: { page: 'en/index.html' } },
  { summary: 'x', findings: [], error: 'model refused' }];
for (const [n, said] of NOPASS.entries()) {
  test(`7: answer ${n} is no pass`, async () => {
    const w = site({ said: { 'contact-check': said } });
    const r = await w.run();
    assert.notEqual(r.ok, true);
    assert.equal(r.code, 'held');
    assert.equal(read(w.file).contactChecks, undefined);
    assert.equal(w.rows().length, 1);
  });
}

const LAST = 'NEVER promise a same-day visit.';
const LONG = `RULING-START ${'The wording stays plain and true. '.repeat(60)}${
  LAST}`;
const times = (text, part) => text.split(part).length - 1;

/** The comparison step itself, with the two makers' stand-ins keeping
 * what each is handed. */
async function bothRoads() {
  const w = site({ findings: [FAULT, { ...FAULT, problem: 'No price',
    evidence: 'Ask us' }], said: { 'contact-rule': { stands: false,
    words: LONG } } });
  await w.toRuling();
  w.next();
  const got = {};
  const { seen, w: host } = copyHost();
  got.out = await barCompareStep({ file: w.file, jobNumber: 'J-1',
    deps: { ...w.deps, loop: config(false) },
    maker: async (c) => {
      got.builder = c.differences;
      return { ok: false, code: 'failed', told: true, message: 'stop' };
    },
    copy: async (asks) => {
      const talk = keepWords(w.file, asks);
      assert.equal(await sendBack(host, asks, talk), null);
      return { ok: true };
    } });
  assert.ok(got.builder, JSON.stringify(got.out));
  return { w, got, seen };
}

test('2,000 characters of ruling reach both roads, once and whole',
  async () => {
    assert.ok(LONG.length > 2000);
    const { w, got, seen } = await bothRoads();
    assert.equal(times(got.builder, LONG), 1, 'the builder');
    assert.equal(times(got.builder, '"Go"'), 1);
    assert.equal(times(got.builder, '"Ask us"'), 1);
    assert.equal(seen.items.length, 1, 'one item for one talk');
    assert.ok(!seen.items[0].includes(LAST), 'the item carries the ruling');
    const envelope = { version: 1, ledger: [],
      openItems: [{ item: seen.items[0], owner: 'copywriter' }] };
    const task = listed(pointsOf(envelope, read(w.file)));
    for (const part of [LONG, '"Go"', '"Ask us"', 'No price']) {
      assert.equal(times(task, part), 1, `the writer: ${part.slice(0, 20)}`);
    }
    let asked = '';
    const seat = async (spec) => {
      asked = spec.task;
      return JSON.stringify({ answers: [{ point: 'client-1',
        done: 'The page now says so.' }] });
    };
    const { document } = await revised({ seat, order: read(w.file),
      cacheDir: path.join(w.dir, 'cache') }, {}, envelope, { document: {
      envelope: { artifact: 'website-copy', openItems: [] }, body: {} } });
    assert.equal(times(asked, LONG), 1, 'the answering writer');
    const [echo] = document.envelope.openItems;
    assert.ok(echo.item.length <= 300 && !echo.item.includes('RULING'));
    assert.match(echo.item, /^Our answer to talk contact-check:copywriter/);
  });
