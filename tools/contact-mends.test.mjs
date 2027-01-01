// The contact check of a client's website: words are never cut, a pass is
// said, never assumed, and a held talk never goes silent. USD 0.
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import { keepWords, sendBack } from './lib/contact-copy-road.mjs';
import { lineOf } from './lib/contact-check.mjs';
import { differenceNote } from './lib/website-build-maker.mjs';
import { pageTask, systemTask } from './lib/site-build/design.mjs';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { returnedCopy } from './lib/site-copy-return.mjs';
import { asksOf } from './lib/site-remake.mjs';
import { ctxOf, FACTS, ORDER } from './lib/site-testkit.mjs';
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
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'mends-'));

/** The comparison step itself, with the two makers' stand-ins keeping
 * what each is handed. */
async function bothRoads() {
  // the copy is dated from the clock and this host's today is 2027-01-10:
  // read it on a day before that
  mock.timers.enable({ apis: ['Date'],
    now: Date.parse('2027-01-05T08:00:00Z') });
  const w = site({ findings: [{ ...FAULT, evidence: 'QZ-FIRST' },
    { ...FAULT, problem: 'No price', evidence: 'QZ-SECOND' }],
    said: { 'contact-rule': { stands: false,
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
  mock.timers.reset();
  assert.ok(got.builder, JSON.stringify(got.out));
  return { w, got, seen };
}

/** What the copy's writer is really asked, every prompt of the run. */
async function writerAsked(w, item) {
  const order = { ...ORDER, contactTalks: read(w.file).contactTalks };
  const envelope = { openItems: [{ item, owner: 'copywriter' }] };
  const facts = { ...FACTS, clientAsks: asksOf(envelope, order) };
  const doc = (await websiteCopy(ORDER, FACTS, ctxOf(tmp()))).document;
  const before = { body: doc.body, envelope: { ...doc.envelope,
    ledger: [], openItems: envelope.openItems } };
  const prompts = [];
  const seat = async ({ step, system, task }) => {
    prompts.push({ step, text: `${system}\n${task}` });
    const ids = [...task.split('[END POINTS]')[0]
      .matchAll(/^- ([^:\n]+):/gm)].map((m) => m[1]);
    if (step.startsWith('edits')) {
      return JSON.stringify({ write: ids.map((point) => ({ point,
        why: 'new writing' })) });
    }
    if (step.startsWith('route')) {
      return JSON.stringify({ routes: [{ point: 'client-1',
        parts: ['none'], why: 'No part is changed here.' }] });
    }
    return JSON.stringify({ answers: [{ point: 'client-1',
      done: 'The page now says so.' }] });
  };
  const ctx = { seat, cacheDir: tmp(), order,
    pageGate: async (lines) => ({ approved: true, lines }) };
  const built = await returnedCopy(order, facts, before, ctx);
  const { document } = await revised(ctx, facts, before.envelope
    && { ...before.envelope, version: 1 }, built);
  return { prompts, document };
}

test('2,000 characters of ruling reach both seats, once and whole',
  async () => {
    assert.ok(LONG.length > 2000);
    const { w, got, seen } = await bothRoads();
    const c = { conceptText: 'A warm bakery.', pages: [{ key: 'home',
      name: 'Home', purpose: 'greet', sections: [] }], screenIds: [],
    system: '{}', differences: differenceNote(got.builder) };
    const page = { key: 'home', name: 'Home', copy: {},
      doc: { en: { lead: [{ k: 'h1', t: 'Home' }], sections: [] } } };
    for (const prompt of [systemTask(c), pageTask(c, page)]) {
      for (const part of [LONG, 'QZ-FIRST', 'QZ-SECOND']) {
        assert.equal(times(prompt, part), 1, `builder: ${part.slice(0, 20)}`);
      }
    }
    assert.equal(seen.items.length, 1, 'one item for one talk');
    const [item] = seen.items;
    assert.match(item, /The manager ruled\. \(talk contact-check:copywriter/);
    assert.ok(!item.includes(LAST) && !item.includes('(part'));
    const { prompts, document } = await writerAsked(w, item);
    assert.ok(prompts.length >= 2);
    for (const p of prompts.filter((x) => x.text.includes('RULING-START'))) {
      for (const part of [LONG, 'QZ-FIRST', 'QZ-SECOND', 'No price']) {
        assert.equal(times(p.text, part), 1,
          `${p.step}: ${part.slice(0, 20)}`);
      }
    }
    assert.ok(prompts.some((x) => x.text.includes(LONG)), 'never asked');
    const ours = document.envelope.openItems
      .filter((o) => o.item.startsWith('Our contact check is answered'));
    assert.deepEqual(ours.map((o) => o.owner), ['cro-specialist']);
    for (const o of document.envelope.openItems) {
      assert.ok(!/RULING|Vague call|same-day|\(part/.test(o.item), o.item);
    }
  });
