// The four documents a website build needs (W-SITE-DOCS): each passes
// the contract's schema, the copy gates refuse what must not be said, a
// restart pays nothing twice, and a held or unapproved document stops
// the order's step cleanly. Free stand-ins throughout.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { copyFaults } from './lib/site-copy-gates.mjs';
import { websiteBrief } from './lib/site-brief-doc.mjs';
import { measurementPlan } from './lib/site-plan-doc.mjs';
import { arabicSheet } from './lib/site-sheet-doc.mjs';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { holdReason } from './lib/site-doc-file.mjs';
import { factsProblems, pagesOf, slugOf } from './lib/site-facts.mjs';
import { makePre } from './lib/website-order-port.mjs';

const contract = await import('../packages/contract/src/index.ts');
const AR = 'حدّثنا عن نشاطك التجاري';
const words = (w, n) => Array(n).fill(w).join(' ');
const page = (h1, block) => `# ${h1}\n\n${block}\n\n## ${h1} part`
  + `\n\n${block}`;
const EN_BLOCK = `Cakes made for your event. ${words('cake', 42)}`;
const AR_PAGE = (h1) => page(h1, words('كعك', 45));
const ORDER = { client: 'demo-bakery', payments: [], records: [] };
const FACTS = { client: 'Demo Bakery', sector: 'food-drink',
  pages: ['Home', 'Contact'], live: ['Demo Box'], notLive: ['Demo Later'],
  offer: null, offerWords: 'Custom cakes for events in Dubai.',
  action: 'Send the form', tools: 'One contact form.', launch: '',
  licence: '', contact: 'A person', forbidden: [], lead: '', metric: '',
  concept: { id: 'card-1', headline: { en: 'Cakes worth the table', ar: '' },
    message: 'Cakes made for your event.', centralIdea: 'The table.',
    layout: ['Hero', 'Gallery'] } };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'site-docs-'));

/** A seat that answers each call, counting them; `die` names one. */
function ctxOf(cacheDir, die = null) {
  const calls = [];
  const seat = async ({ step, task }) => {
    if (step === die) throw new Error(`died at ${step}`);
    calls.push(step);
    if (step === 'headline-ar') return JSON.stringify({ arabic: AR });
    const home = task.startsWith('Page "Home"');
    if (step.endsWith('-ar')) return JSON.stringify({
      arabic: AR_PAGE(home ? AR : 'اتصل'), gloss: 'Cakes for events',
      ctaLabelAr: AR, titleAr: AR, descriptionAr: AR });
    const heading = home ? 'Cakes worth the table' : 'Contact';
    return JSON.stringify({ heading, english: page(heading, EN_BLOCK),
      ctaLabel: 'Ask us', titleEn: 'Demo', descriptionEn: 'Demo page.' });
  };
  return { calls, cacheDir, seat,
    pageGate: async (lines) => ({ approved: true, lines }) };
}

/** The document passes the contract's own schema for its id. */
function valid(artifact, document) {
  const r = contract.marketingSchemaFor(artifact).safeParse(document);
  assert.ok(r.success, JSON.stringify(r.error?.issues, null, 1));
}

test('the four documents pass the contract schema', async () => {
  const ctx = ctxOf(tmp());
  valid('website-brief', websiteBrief(ORDER, FACTS).document);
  valid('measurement-plan', measurementPlan(ORDER, FACTS).document);
  valid('arabic-brand-sheet',
    (await arabicSheet(ORDER, FACTS, ctx)).document);
  const copy = (await websiteCopy(ORDER, FACTS, ctx)).document;
  valid('website-copy', copy);
  assert.deepEqual(copy.body.pages.map((p) => p.path), ['/', '/contact']);
  assert.equal(copy.body.pages[0].heading, FACTS.concept.headline.en);
});

test('no figure appears in the brief unless it was signed', () => {
  const { body, envelope } = websiteBrief(ORDER, FACTS).document;
  for (const v of [body.goals[0].target, body.limits.budget,
    body.limits.deliveryWeeks, body.launchAndApproval.launchDate]) {
    assert.match(v.notGiven, /no signed document states/);
  }
  assert.deepEqual(envelope.openItems, []);
  const paid = { ...ORDER, payments: [{ amount: '900.00' }] };
  assert.ok(websiteBrief(paid, FACTS).document.body.limits.budget.notGiven);
  const signed = websiteBrief(ORDER, { ...FACTS, targetValue: 40,
    launch: 'Launch on 2027-02-01.' }).document;
  assert.deepEqual(signed.body.goals[0].target,
    { value: 40, unit: 'count' });
  assert.equal(signed.body.launchAndApproval.launchDate, '2027-02-01');
  valid('website-brief', signed);
});

test('no baseline or target is invented in the plan', () => {
  const body = measurementPlan(ORDER, FACTS).document.body;
  assert.ok(body.kpiMap[0].target.notKnown);
  assert.equal(body.baselineAudit.baseline[0].value.value, 2);
});

test('the copy gates refuse what must not be said', () => {
  for (const [text, fault] of [['Only AED 99 a month', /price/i],
    ['Our ERP for bakeries', /CRM or ERP/i],
    ['Demo Later is coming soon', /coming soon/i],
    ['ISO certified and compliant', /compliance|certification/i],
    ['Loved by 500 shops', /figure/i]]) {
    const out = copyFaults({ english: text }, FACTS);
    assert.match(out.map((f) => f.fault).join(' '), fault, text);
  }
  assert.deepEqual(copyFaults({ english: 'Smart orders for bakeries.' },
    FACTS), []);
});

test('a copy run that dies pays only the missing calls again', async () => {
  const dir = tmp();
  const first = ctxOf(dir, 'website-copy-contact-ar');
  await assert.rejects(websiteCopy(ORDER, FACTS, first), /died at/);
  const again = ctxOf(dir);
  await websiteCopy(ORDER, FACTS, again);
  assert.deepEqual(again.calls, ['website-copy-contact-ar']);
});

test('a held sign-off names the entry it waits for', () => {
  const loop = { reviewHold: { held: true, lifts: [] } };
  const why = holdReason(ORDER, 'website-copy', 1,
    { job: 'INT-demo' }, { loop });
  assert.match(why, /"order":"demo","artifact":"website-copy","version":1/);
  assert.match(why, /"agent":"creative-director"/);
  assert.equal(holdReason(ORDER, 'website-copy', 1, { job: 'INT-demo' },
    { loop: { reviewHold: { held: false } } }), null);
});

test('facts and pages come from the signed intake', () => {
  assert.deepEqual(pagesOf({ floor: { pages: { value:
    'Home, About and Contact. Terms later.' } } }),
  ['Home', 'About', 'Contact']);
  assert.equal(slugOf('Insurance Brokers'), '/insurance-brokers');
  assert.match(factsProblems({ ...FACTS, live: [],
    stocked: true }).join(),
    /no live product/);
});

const orderFile = (order) => {
  const f = path.join(tmp(), 'order.json');
  fs.writeFileSync(f, JSON.stringify(order));
  return f;
};

test('a step waits cleanly for a held or unapproved document', async () => {
  const file = orderFile({ signed: ['website-brief'] });
  const made = [];
  const flow = { main: async ([, , artifact]) => {
    made.push(artifact);
    const o = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (artifact === 'website-copy') process.exitCode = 1;
    else o.waits = { ...o.waits, [artifact]: 'held (4ua)' };
    fs.writeFileSync(file, JSON.stringify(o));
  } };
  const out = await makePre(flow, file, 'website-design', 'INT-demo');
  assert.deepEqual(made, ['measurement-plan', 'arabic-brand-sheet',
    'website-copy']);
  assert.equal(out.code, 'not-connected');
  assert.match(out.message, /arabic-brand-sheet: held/);
  assert.doesNotMatch(out.message, /one client approval is due/);
  const done = orderFile({ signed: ['website-brief', 'measurement-plan',
    'arabic-brand-sheet', 'website-copy'] });
  assert.equal(await makePre(flow, done, 'website-build', 'INT-demo'), null);
});

test('three documents awaiting the client ask for one approval', async () => {
  const awaiting = ['website-brief', 'arabic-brand-sheet', 'website-copy']
    .map((artifact) => ({ artifact }));
  const file = orderFile({ signed: ['measurement-plan'], awaiting });
  const out = await makePre({ main: async () => {} }, file,
    'website-design', 'INT-demo');
  assert.equal(out.code, 'not-connected');
  assert.equal(out.message.match(/one client approval is due/g).length, 1);
  assert.match(out.message, /signoff <order> website-documents/);
});
