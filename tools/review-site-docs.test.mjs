// Independent review of W-SITE-DOCS: each test failed before its fix.
// The Arabic gate stand-in answers as the real one does: one line per id.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { formSaid, ARABIC_SETTLED, writerSaid }
  from './lib/site-testkit.mjs';
import { websiteBrief } from './lib/site-brief-doc.mjs';
import { arabicSheet } from './lib/site-sheet-doc.mjs';
import { measurementPlan } from './lib/site-plan-doc.mjs';
import { copyWordHits, copyFaults } from './lib/site-copy-gates.mjs';
import { signoffCommand } from './lib/make-signoff.mjs';
import { factsProblems } from './lib/site-facts.mjs';
import { metFromSources } from './lib/need-sources.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rsd-'));
const many = (w, n = 45) => Array(n).fill(w).join(' ');
const EN = (h) => `# ${h}\n\n${many('word')}\n\n## Part\n\n${many('word')}`
  + `\n\n## Next\n\n${many('word')}`;
const AR = `# عنوان\n\n${many('كلمة')}\n\n## قسم\n\n${many('كلمة')}`
  + `\n\n## تال\n\n${many('كلمة')}`;

const FACTS = { client: 'Demo Clinic', sector: 'health',
  pages: ['Home', 'Contact'], live: [], notLive: [], stocked: false,
  offer: null, offerWords: 'A family clinic in Sharjah.',
  action: 'Send the form', tools: 'One form.', launch: '', licence: '',
  contact: 'A person', forbidden: [], lead: '', metric: '',
  concept: { id: 'card-1', headline: { en: 'Care close to home',
    ar: 'رعاية قريبة منكم' }, message: 'Care for families.',
  centralIdea: 'Close.', layout: ['Hero'] } };
const ORDER = { client: 'demo-clinic', payments: [], records: [] };

const seat = ({ step, task }) => {
  const home = task.startsWith('Page "Home"');
  if (step === 'contact-form-ar') return formSaid(task);
  if (step === 'arabic-talk-confirm') return ARABIC_SETTLED;
  if (step.startsWith('arabic-talk-wrote-')) return writerSaid(step, task);
  if (step === 'gloss') return JSON.stringify({ glosses: JSON.parse(task
    .slice(task.lastIndexOf('[{'))).map(({ key }) =>
    ({ key, gloss: 'Gloss' })) });
  if (step.includes('-ar')) {
    const ar = home ? AR.replace('عنوان', FACTS.concept.headline.ar) : AR;
    return JSON.stringify({ arabic: ar, gloss: 'Gloss', ctaLabelAr: 'اسأل',
      titleAr: 'عيادة', descriptionAr: 'وصف' });
  }
  const h = home ? FACTS.concept.headline.en : 'Contact';
  const english = home ? EN(h).replace(/word/, FACTS.concept.message)
    : EN(h);
  return JSON.stringify({ heading: h, english, ctaLabel: 'Ask',
    titleEn: 'Demo', descriptionEn: 'Demo page.' });
};
const ctxOf = (cacheDir, pageGate) => ({ cacheDir,
  seat: async (s) => seat(s), pageGate });

/** A gate that rewrites as the real writer does: one line for one id. */
const rewriting = (seen) => async (lines) => {
  seen.push(lines);
  return { approved: true, lines: lines.map((l) => ({ ...l,
    ar: l.ar.replaceAll('كلمة', 'لفظة').split('\n')[0] })) };
};

test('an Arabic gate rewrite keeps the page whole', async () => {
  const seen = [];
  const { document } = await websiteCopy(ORDER, FACTS,
    ctxOf(tmp(), rewriting(seen)));
  assert.equal(document.envelope.handOff[0]?.to, 'web-developer');
  const ar = document.body.pages[1].text.ar.body;
  assert.ok(ar.startsWith('# عنوان\n\n'));
  assert.match(ar, /\n\n## قسم\n\n/);
  assert.match(ar, /لفظة/);
  assert.ok(seen.flat().every((l) => !l.ar.includes('\n')));
});

test('a restart pays the Arabic gate nothing for passed pages', async () => {
  const dir = tmp();
  const steps = [];
  const gate = (approved) => async (lines, step) => {
    steps.push(step);
    return { approved, heldBecause: 'held', lines };
  };
  await assert.rejects(websiteCopy(ORDER, FACTS, ctxOf(dir, gate(false))));
  await websiteCopy(ORDER, FACTS, ctxOf(dir, gate(true)));
  const paid = steps.length;
  await websiteCopy(ORDER, FACTS, ctxOf(dir, gate(true)));
  assert.equal(steps.length, paid);
  assert.ok(!steps.includes('website-copy-contact'));
});

test('the sheet and the copy share one paid headline check', async () => {
  const facts = { ...FACTS, concept: { ...FACTS.concept,
    headline: { en: FACTS.concept.headline.en, ar: '' } } };
  const steps = [];
  const ctx = { cacheDir: tmp(), seat: async (s) => (s.step === 'headline-ar'
    ? JSON.stringify({ arabic: FACTS.concept.headline.ar }) : seat(s)),
  pageGate: async (lines, step) => {
    steps.push(step);
    return { approved: true, lines };
  } };
  await arabicSheet(ORDER, facts, ctx);
  await websiteCopy(ORDER, facts, ctx);
  assert.equal(steps.filter((s) => s === 'headline-ar').length, 1);
});

test('invented figures in Arabic are refused; words are noted', () => {
  const fault = (t) => copyFaults({ arabic: t }, FACTS).map((f) => f.fault)
    .join(' ');
  assert.match(fault('السعر ٩٩ درهم'), /price/);
  assert.match(fault('خدمة ٥٠٠ عائلة'), /figure 500/);
  for (const [text, why] of [['نحن ممتثلون لكل اللوائح', /compliance/],
    ['عيادة حاصلة على شهادة اعتماد', /compliance/],
    ['فروعنا في السعودية', /country/], ['قريباً في عيادتنا', /later/]]) {
    assert.match(copyWordHits(text).map((h) => h.why).join(' '), why, text);
  }
  assert.deepEqual(copyFaults({ arabic: 'نعمل مع مصرف قريب منكم '
    + 'ويعتمد الأهل على فريقنا' }, FACTS), []);
});

test('a page past the old field size is written whole, never cut', async () => {
  const long = EN('Contact').replace(many('word'), many('wordier', 45))
    + `\n\n${many('averyveryverylongword'.repeat(2), 45)}`;
  const ctx = { ...ctxOf(tmp(), async (lines) => ({ approved: true,
    lines })), seat: async (s) => (s.task.startsWith('Page "Contact"')
    && s.step.includes('-en') ? JSON.stringify({ heading: 'Contact',
      english: long, ctaLabel: 'Ask', titleEn: 'D', descriptionEn: 'D' })
    : seat(s)) };
  const { body } = (await websiteCopy(ORDER, FACTS, ctx)).document;
  assert.ok(long.length > 2000);
  assert.equal(body.pages[1].text.en.body, long);
});

test('an order with no stocked products can still be written', async () => {
  assert.deepEqual(factsProblems(FACTS), []);
  assert.match(factsProblems({ ...FACTS, stocked: true }).join(),
    /no live product/);
});

test('the brief invents no audience and the sheet no suite', async () => {
  const body = (await websiteBrief(ORDER, FACTS)).document.body;
  assert.doesNotMatch(body.audienceAndProof.audiences[0].who, /Owners/);
  const sheet = await arabicSheet(ORDER, FACTS, ctxOf(tmp(),
    async (lines) => ({ approved: true, lines })));
  assert.doesNotMatch(JSON.stringify(sheet.document), /all-in-one/);
});

test("another order's or an unconfirmed intake meets no need", async () => {
  const good = { order: 'a', signedBy: 'x', clientConfirmedAt: '2026-01-01',
    floor: { domain: { value: 'a.test' }, enquiries: { value: 'Form' } } };
  const met = (intake) => {
    const file = path.join(tmp(), 'intake.json');
    fs.writeFileSync(file, JSON.stringify(intake));
    return metFromSources({ orderId: 'a', intake: { file } },
      ['access-checklist']).length;
  };
  assert.equal(met(good), 1);
  assert.equal(met({ ...good, order: 'b' }), 0);
  assert.equal(met({ ...good, clientConfirmedAt: '' }), 0);
  assert.equal(met({ ...good, signedBy: undefined }), 0);
});

test('a clinic with no stock passes the contract on all four', async () => {
  const contract = await import('../packages/contract/src/index.ts');
  const ctx = ctxOf(tmp(), async (lines) => ({ approved: true, lines }));
  for (const [id, made] of [['website-brief',
    (await websiteBrief(ORDER, FACTS))],
    ['measurement-plan', (await measurementPlan(ORDER, FACTS))],
    ['arabic-brand-sheet', await arabicSheet(ORDER, FACTS, ctx)],
    ['website-copy', await websiteCopy(ORDER, FACTS, ctx)]]) {
    const r = contract.marketingSchemaFor(id).safeParse(made.document);
    assert.ok(r.success, `${id}: ${JSON.stringify(r.error?.issues)}`);
  }
});

test('a home page without the picked headline is refused', async () => {
  const ctx = { ...ctxOf(tmp(), async (lines) => ({ approved: true, lines })),
    seat: async (s) => seat(s).replaceAll(FACTS.concept.headline.en,
      'Another line') };
  await assert.rejects(websiteCopy(ORDER, FACTS, ctx), /picked headline/);
});

test("the Arabic gate's rewrite meets the copy rules", async () => {
  const gate = async (lines) => ({ approved: true, lines: lines.map((l) =>
    (l.id.endsWith('.titleAr') ? { ...l, ar: 'السعر 5 درهم' } : l)) });
  const dir = tmp();
  await assert.rejects(websiteCopy(ORDER, FACTS, ctxOf(dir, gate)), /price/);
  assert.deepEqual(fs.readdirSync(dir).filter((f) =>
    f.startsWith('gate-website-copy')), []);
});

test('a stale page approves nothing', async (t) => {
  const said = [];
  t.mock.method(console, 'error', (x) => said.push(x));
  t.mock.method(console, 'log', (x) => said.push(x));
  const order = { client: 'demo-clinic', signed: [], records: [],
    awaiting: ['website-brief', 'arabic-brand-sheet', 'website-copy']
      .map((artifact) => ({ artifact, version: 2, doc: 'x.json' })) };
  const file = path.join(tmp(), 'order.json');
  await signoffCommand(file, 'website-documents', { typed: 'yes',
    versions: 'website-brief=1' }, { read: () => structuredClone(order),
    write: () => assert.fail('nothing is written'), agents: [] });
  process.exitCode = 0;
  assert.match(said.join(), /signoff-stale/);
  assert.doesNotMatch(said.join(), /SIGNED/);
});
