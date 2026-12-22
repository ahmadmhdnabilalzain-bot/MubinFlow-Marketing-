// The measurement plan against the signer's ten returned points, for any
// website order: each is filled from signed facts, and the free check
// refuses a plan without it before a paid review.
import test from 'node:test';
import assert from 'node:assert/strict';
import { measurementPlan } from './lib/site-plan-doc.mjs';
import { planFaults } from './lib/site-plan-checks.mjs';
import { valid } from './lib/site-testkit.mjs';

const FACTS = { client: 'Demo Bakery', pages: ['Home', 'Contact'],
  live: ['Demo Box', 'Demo Club'], notLive: [], action: 'Send the form',
  metric: 'Contact requests sent through the site form, by product',
  lead: 'A completed Contact form.', deliverables: ['landing page'],
  baseline: [{ number: 'Contact requests per month', sourceAndWindow:
    'Not known: taken after access', value: { askedOf: 'client',
    notKnown: 'Not known: none stated.' } }],
  products: [{ name: 'Demo Box', short: 'Box', kind: 'form',
    label: 'Ask about Demo Box' }, { name: 'Demo Club', short: 'Club',
    kind: 'app', label: 'Start Demo Club' }],
  legal: { privacy: { en: 'This website sets no cookies. Only what you '
    + 'send through the form. Kept for 12 months.' } }, versions: {} };
const made = async () => (await measurementPlan({ client: 'demo' },
  FACTS)).document;
const text = (v) => JSON.stringify(v);

/** The plan passes; `cut` makes a hole the free check names. */
async function held(cut, what) {
  const doc = await made();
  assert.deepEqual(planFaults(doc, FACTS), []);
  cut(doc.body, doc.envelope);
  assert.match(planFaults(doc, FACTS).join('\n'), what);
}

test('1 the baseline is the brief\'s, not known, never pages', async () => {
  const [row] = (await made()).body.baselineAudit.baseline;
  assert.equal(row.figure, 'Contact requests per month');
  assert.ok(row.value.notKnown);
  await held((b) => { b.baselineAudit.baseline[0].value = { value: 7,
    unit: 'count' }; }, /baseline/);
});

test('2 an app product is not a form product', async () => {
  const said = (await made()).body.events.expected;
  assert.match(said, /form, by product: Demo Box\./);
  assert.match(said, /client app: Demo Club\./);
  await held((b) => { b.events.expected = b.events.expected
    .replace('Demo Box.', 'Demo Box, Demo Club.'); }, /form product/);
});

test('3 no decision without data for it', async () => {
  const { body } = await made();
  assert.doesNotMatch(text(body.decisions), /page|losing/i);
  assert.match(text(body.baselineAudit.faults), /Not measured.*page/);
  await held((b) => { b.decisions[1].decision = 'Which page the requests '
    + 'come from'; }, /no data/);
});

test('4 the click count is named, and is no sign-in', async () => {
  const { body, envelope } = await made();
  assert.equal(body.dataSources.sources.length, 2);
  assert.match(text(body.kpiMap), /not app sign-ins/);
  assert.match(text(envelope.openItems), /client app address is not known/);
  await held((b) => { b.dataSources.sources.pop(); }, /counted by nothing/);
});

test('5 source and link are said to be not captured', async () => {
  const at = (await made()).body.attributionStance;
  assert.match(at.channelQuestion, /Not answered/);
  assert.match(at.campaignQuestion, /Not answered/);
  await held((b) => { b.attributionStance.channelQuestion =
    'Which source sent them?'; }, /source/);
});

test('6 link tags: source, medium and campaign; no unused paid', async () => {
  const rows = (await made()).body.utmRules.allowedValues;
  assert.deepEqual(rows.map((r) => r.parameter),
    ['utm_source', 'utm_medium', 'utm_campaign']);
  assert.doesNotMatch(text(rows), /cpc/);
  await held((b) => { b.utmRules.allowedValues.shift(); }, /utm_source/);
});

test('7 events are matched to the inbox, tests left out', async () => {
  assert.match((await made()).body.attributionStance.tolerances,
    /inbox number wins.*[Tt]ests.*spam.*twice/);
  await held((b) => { b.attributionStance.tolerances = 'As they arrive.'; },
    /reconcil/);
});

test('8 the build list covers every event, after today', async () => {
  const { body } = await made();
  const tasks = text(body.buildList);
  assert.match(tasks, /contact_request_sent/);
  assert.match(tasks, /club_start_clicked/);
  assert.match(tasks, /English and Arabic.*staging.*before launch/);
  assert.ok(body.buildList.every((t) => t.due
    > new Date().toISOString().slice(0, 10)));
  await held((b) => { b.buildList = b.buildList.filter((t) =>
    !t.task.includes('club_start')); }, /club_start_clicked/);
});

test('9 cookies and holding time name their basis', async () => {
  const c = (await made()).body.consentPrivacy;
  assert.equal(c.retentionMonths, 12);
  assert.match(c.personalDataRule, /filed Privacy text.*company mailbox/);
  await held((b) => { b.consentPrivacy.personalDataRule = 'None.'; },
    /basis/);
});

test('10 each measure has an owner and a rhythm; hand-off', async () => {
  const doc = await made();
  assert.ok(doc.body.kpiMap.every((k) =>
    /Owner: [a-z-]+; read (weekly|monthly)\./.test(k.dataSource)));
  assert.equal(doc.envelope.handOff[0].to, 'web-developer');
  assert.match(text(doc.envelope.openItems), /signed client brief only/);
  await held((_b, e) => { e.handOff = []; }, /hand-off/);
  await held((b) => { b.kpiMap[0].dataSource = 'The inbox'; }, /owner/);
});

test('the plan passes the contract', async () => {
  valid('measurement-plan', await made());
});
