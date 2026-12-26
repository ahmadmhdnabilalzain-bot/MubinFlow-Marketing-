// A release buys exactly one more take, on both roads; two paid makes a
// piece ever, whatever its words; after "does not stand" the maker gets
// the refused picture, the prompt it was made from and the whole ruling.
// Real preview runs, stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { previewCard } from './lib/card-preview-run.mjs';
import { previewOne } from './lib/preview-run.mjs';
import { standInWriter } from './lib/card-prompt-write.mjs';
import { concept, facts, PNG, seams, verdict }
  from './lib/preview-testkit.mjs';
import { FORM } from './lib/talk-say.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { had } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { card } from './fixtures/preview-kill-card.mjs';

const RULING = 'Show the cup alone on the table.';
const shot = (n) => Buffer.concat([PNG, Buffer.from(`take-${n}`)]);
const holds = (q, bytes) => (q.files ?? []).some((f) => f.bytes
  && Buffer.from(f.bytes).equals(bytes));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'take-'));

/** A card run; the reader never finds the headline. */
function cardRun(stands = false, agrees = false) {
  const dir = tmp();
  const out = path.join(dir, 'out');
  fs.mkdirSync(out);
  for (const f of ['client-home.png', 'company-fleet.png',
    'mubinflow-wordmark-paper.svg']) {
    fs.writeFileSync(path.join(dir, f), PNG);
  }
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  const n = { images: 0, asked: [], wrote: [] };
  const reading = { faults: [], logo: { differences: [] },
    lines: [card.lead], screens: ['client-home', 'company-fleet']
      .map((id) => ({ id, differences: [] })) };
  const d = { model: 'm',
    image: async () => ({ png: shot(n.images += 1), costUsd: 0 }),
    ask: async (q) => {
      if (q.prompting) {
        n.wrote.push(q);
        return standInWriter(q);
      }
      if (q.channel === 'picture-judge') {
        return { text: JSON.stringify(reading) };
      }
      n.asked.push(q);
      if (q.task.startsWith(TALK_FORM.rule)) {
        return { text: JSON.stringify({ stands, words: RULING }) };
      }
      if (q.task.startsWith(TALK_FORM.have)) return { text: had('Yes.') };
      if (q.task.startsWith(FORM.confirm)) {
        return { text: agrees && !q.task.includes('reading')
          ? '{"settled":true,"words":"Fine by me."}'
          : '{"settled":false,"words":"still wrong"}' };
      }
      return { text: 'The lettering has to change.' };
    } };
  const order = { orderId: 'o1', brand: { logo: {
    file: 'mubinflow-wordmark-paper.svg' } } };
  const i = { out, order, opts: { 'screens-dir': dir, 'brand-dir': dir },
    facts: { products: [], marks: [], actions: [], rivals: [],
      footer: [] } };
  const file = path.join(out, 'order.json');
  return { n, out, run: (more = {}) => previewCard({ ...card, ...more }, i,
    d), rows: () => openRows(file, 'preview'),
  release: () => releaseRow(file, 'preview', { matter: openRows(file,
    'preview')[0].matter, words: 'One more.', by: 'account-manager' }) };
}

/** A concept run; the judge never passes. */
async function conceptRun() {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const i = facts({ orderId: 'o1' }, { m, ledger: { cost: 0 } });
  i.jobsRoot = path.join(i.docs, 'jobs');
  process.env.MF_JOBS_ROOT = i.jobsRoot;
  const s = seams({ verdicts: [verdict('back')] });
  const n = { images: 0, asked: [], wrote: [] };
  const d = { ...s.d,
    ask: async (q) => {
      if (!q.review) n.wrote.push(q);
      return s.d.ask(q);
    },
    talkAsk: async (q) => {
      n.asked.push(q);
      if (/"stands"/.test(q.task + q.system)) {
        return { text: JSON.stringify({ stands: false, words: RULING }),
          costUsd: 0 };
      }
      return s.d.ask({ task: q.task, system: q.system });
    },
    image: async () => ({ png: shot(n.images += 1), costUsd: 0 }) };
  const file = path.join(i.docs, 'order.json');
  return { n, i, run: (more = {}) => previewOne(concept(more), i, d),
    rows: () => openRows(file, 'INT-test'),
    release: () => releaseRow(file, 'INT-test', { matter: openRows(file,
      'INT-test')[0].matter, words: 'One more.', by: 'account-manager' }) };
}

for (const stands of [true, false]) {
  test(`card, ruled stands ${stands}: a release buys exactly one more`,
    async () => {
      const r = cardRun(stands);
      await r.run();
      await r.run();
      const before = r.n.images;
      assert.equal(r.rows().length, 1, JSON.stringify(r.rows()));
      await r.release();
      const row = await r.run();
      assert.equal(r.n.images, before + 1);
      assert.match(row.reasons.join(), /released.*refused too/);
      await r.run();
      await r.run();
      assert.equal(r.n.images, before + 1);
      assert.equal(r.rows().length, 1, JSON.stringify(r.rows()));
      assert.match(r.rows()[0].why, /released.*refused too/);
    });
}

test('concept: a release buys exactly one more', async () => {
  const r = await conceptRun();
  await r.run();
  await r.run();
  const before = r.n.images;
  await r.release();
  const row = await r.run();
  assert.equal(r.n.images, before + 1);
  assert.match(row.reasons.join(), /released.*refused too/);
  await r.run();
  assert.equal(r.n.images, before + 1);
  assert.equal(r.rows().length, 1, JSON.stringify(r.rows()));
});

test('card: two paid makes ever, whatever its words', async () => {
  const r = cardRun();
  await r.run();
  for (const more of [{ planWhy: undefined, planId: 'call-2' },
    { note: 'x' }, { headline: 'Another line.' }, { lead: 'New lead.' }]) {
    await r.run(more);
  }
  assert.ok(r.n.images <= 2, String(r.n.images));
  assert.equal(r.rows().length, 1, JSON.stringify(r.rows()));
});

test('concept: two paid makes ever, whatever its words', async () => {
  const r = await conceptRun();
  await r.run();
  await r.run({ centralIdea: 'Another harbour.' });
  await r.run({ headline: 'The other way' });
  assert.ok(r.n.images <= 2, String(r.n.images));
  assert.equal(r.rows().length, 1, JSON.stringify(r.rows()));
});

test('card: after "does not stand" the maker is given the refused work',
  async () => {
    const r = cardRun();
    await r.run();
    const seat = r.n.asked.find((q) => q.task.startsWith('The manager'));
    assert.ok(seat, 'the maker is asked under the ruling');
    await r.release();
    await r.run();
    const last = r.n.wrote.filter((q) => q.prompting === 'write').at(-1);
    for (const [name, q] of [['seat', seat], ['writer', last]]) {
      const said = `${q.task}${q.brief ? JSON.stringify(q.brief) : ''}`;
      assert.ok([1, 2].some((k) => holds(q, shot(k))), `${name}: no file`);
      assert.ok(said.includes(RULING), `${name}: no ruling`);
      assert.ok(said.includes('A desk in soft window light'),
        `${name}: no prompt`);
    }
  });

test('concept: after "does not stand" the maker is given the refused work',
  async () => {
    const r = await conceptRun();
    await r.run();
    const seat = r.n.asked.find((q) => q.task.includes(RULING)
      && /which you follow/.test(q.task));
    assert.ok(seat, 'the maker is asked under the ruling');
    await r.release();
    await r.run();
    const last = r.n.wrote.at(-1);
    for (const [name, q] of [['seat', seat], ['writer', last]]) {
      assert.ok([1, 2].some((k) => holds(q, shot(k))), `${name}: no file`);
      assert.ok(q.task.includes(RULING), `${name}: no ruling`);
      assert.ok(q.task.includes('A 16:9 desktop shot'), `${name}: no prompt`);
    }
  });

test('card: with no try left, the row says so and words end nothing',
  async () => {
    const r = cardRun();
    const row = await r.run();
    assert.equal(r.n.images, 2);
    assert.match(row.reasons.join(), /no new picture was made/);
    assert.match(r.rows()[0].why, /no new picture was made/);
    const talks = JSON.parse(fs.readFileSync(path.join(r.out,
      'talks-c1.json'), 'utf8'));
    assert.equal(talks[0].turns.some((x) => x.kind === 'confirm'
      && x.by === 'quality-reviewer' && /words/.test(x.text)), false);
  });

test('card: a reader\'s yes to words alone does not end the talk',
  async () => {
    const r = cardRun(false, true);
    await r.run();
    const talks = JSON.parse(fs.readFileSync(path.join(r.out,
      'talks-c1.json'), 'utf8'));
    const answered = talks[0].turns.filter((x) => x.kind === 'confirm'
      && x.by === 'quality-reviewer' && /Fine by me/.test(x.text));
    assert.equal(answered.length, 0, JSON.stringify(talks[0].turns));
  });
