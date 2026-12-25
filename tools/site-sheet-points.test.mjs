// The creative director's four points on the Arabic brand sheet, held by
// code, and the copy held to the same points.
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyWordHits } from './lib/site-copy-gates.mjs';
import { arabicSheet, smartLeads } from './lib/site-sheet-doc.mjs';
import { sheetFaults } from './lib/site-sheet-checks.mjs';
import { copyFaults } from './lib/site-copy-gates.mjs';
import { writerSaid } from './lib/site-testkit.mjs';

const made = async (over = {}, rewrite = (l) => l) => {
  const calls = [];
  const ctx = { cacheDir: `/tmp/sheet-points-${process.pid}-${
    Math.random()}`, seat: async ({ step, task }) => writerSaid(step, task),
  pageGate: async (lines, step) => {
    calls.push({ step, lines });
    return { approved: true, lines: lines.map(rewrite) };
  } };
  const f = { client: 'Demo', live: ['Demo One'], forbidden: [],
    restrictions: [], versions: {}, ...over };
  const got = await arabicSheet({ client: 'demo' }, f, ctx);
  return { body: got.document.envelope && got.document.body, calls, f };
};
const SMART = { restrictions: ['Smart leads; the short word for smart '
  + 'tools only where accurate'] };
const row = (b, kind) => b.numbersAndFormats.formats
  .find((x) => x.kind === kind).written;
const words = (b) => b.wordsNotUsed.map((w) => w.word);

test('one gate call carries every new line', async () => {
  const { calls, body } = await made(SMART);
  assert.equal(calls.length, 1);
  assert.equal(row(body, 'date'), '21 ديسمبر 2026');
  assert.equal(row(body, 'time'), '2:30 م');
  assert.equal(row(body, 'unit'), '5 كيلومترات');
  for (const w of ['CRM', 'ERP', 'إدارة علاقات العملاء',
    'تخطيط موارد المؤسسات', 'AI', 'الذكاء الاصطناعي']) {
    assert.ok(words(body).includes(w), w);
  }
  assert.match(body.wordsNotUsed[0].useInstead, /[\u0600-\u06FF].*\(/);
  assert.match(JSON.stringify(body.wordsNotUsed), /ذكي/);
  assert.deepEqual(sheetFaults(body, { smartLeads: true }), []);
});

test('the AI rule is written only when the brief says so', async () => {
  const { body, f } = await made();
  assert.equal(smartLeads(f), false);
  assert.equal(smartLeads(SMART), true);
  assert.ok(!words(body).includes('AI'));
  assert.deepEqual(sheetFaults(body), []);
  assert.match(sheetFaults(body, { smartLeads: true }).join(), /AI/);
});

test('a gate rewrite that loses a point is refused', async () => {
  await assert.rejects(made({}, (l) => (l.id === 'time'
    ? { ...l, ar: '14:30' } : l)), /time/);
  await assert.rejects(made({}, (l) => (l.id === 'crm-not'
    ? { ...l, ar: 'شيء آخر' } : l)), /crm-not/);
});

test('the free check refuses the first version\'s faults', async () => {
  const { body } = await made();
  const bad = structuredClone(body);
  bad.numbersAndFormats.formats[0].written = '21/12/2026';
  bad.wordsNotUsed[0].useInstead = 'English only';
  const got = sheetFaults(bad).join();
  assert.match(got, /date/);
  assert.match(got, /Arabic wording/);
});

test('copy is held to the same points', () => {
  const faults = (t) => copyFaults({ x: t }, {}).map((f) => f.fault).join();
  assert.match(faults('From 10/12/2026.'), /numeric date/);
  for (const t of ['إدارة علاقات العملاء', 'تخطيط موارد المؤسسات']) {
    assert.match(copyWordHits(t).map((h) => h.why).join(), /CRM or ERP/);
  }
});
