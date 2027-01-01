// LEDGER 5bf: when Arabic is the only language, the home sections, the
// product questions and the tour lines are written in Arabic from the
// facts, never translated from English, and go to the Arabic gate.
import { FROZEN } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { factsOf } from './lib/site-facts.mjs';
import { conceptOf } from './lib/website-makers.mjs';
import { homeDraft } from './lib/site-home.mjs';
import { faqDraft } from './lib/site-faq.mjs';
import { turnsDraft } from './lib/site-turns.mjs';
import { standInSeat } from './lib/site-standins-testkit.mjs';
import { legalRow } from './lib/site-legal.mjs';

const order = { ...JSON.parse(fs.readFileSync(
  `${FROZEN}/order.json`, 'utf8')), languages: ['ar'] };

const run = async (draft) => {
  const log = [];
  const tasks = [];
  const inner = standInSeat(log);
  const ctx = { seat: async (s) => { tasks.push(s.task); return inner(s); },
    cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'first-')),
    screenAssets: order.screenAssets };
  return { got: await draft(ctx, factsOf(order)), log, tasks };
};
const arabicOnly = ({ got, log, tasks }) => {
  assert.deepEqual(log.filter((s) => !/-first-ar$/.test(s)), []);
  assert.ok(!tasks.some((t) => /"en":/.test(t)), 'no English is sent');
  assert.ok(got.group.lines.length > 0, 'lines go to the gate');
  assert.deepEqual(got.group.lines.filter((l) => l.en !== undefined), []);
  assert.deepEqual(got.group.check(got.group.lines), []);
};

test('5bf: Arabic-only home sections are written in Arabic', async () => {
  const r = await run(homeDraft);
  arabicOnly(r);
  const built = r.got.build(r.got.group.lines);
  assert.deepEqual(Object.keys(built.about.heading), ['ar']);
  assert.deepEqual(Object.keys(built.products[0].line), ['ar']);
});

test('5bf: Arabic-only product questions are written in Arabic',
  async () => {
    const name = factsOf(order).products[0].name;
    const r = await run((ctx, f) => faqDraft(ctx, f, name));
    arabicOnly(r);
    const [first] = r.got.build(r.got.group.lines);
    assert.deepEqual(Object.keys(first.answer), ['ar']);
  });

test('5bf: Arabic-only tour lines are written in Arabic', async () => {
  const r = await run((ctx, f) => turnsDraft(ctx, f, conceptOf(order)));
  arabicOnly(r);
  const [first] = r.got.build(r.got.group.lines);
  assert.deepEqual(Object.keys(first.line), ['ar']);
});

test('5bf: an Arabic-only legal page holds no English', () => {
  const f = { pages: ['Home', 'Privacy'], languages: ['ar'], legal: {
    privacy: { en: 'We keep what you send.', ar: 'نحفظ ما ترسلونه.' } } };
  const row = legalRow(f, 'Privacy', [{ id: 'title', ar: 'الخصوصية' },
    { id: 'description', ar: 'وصف.' }, { id: 'cta', ar: 'تواصلوا' }]);
  assert.deepEqual(Object.keys(row.text), ['ar']);
  assert.deepEqual(Object.keys(row.callsToAction[0].label), ['ar']);
});
