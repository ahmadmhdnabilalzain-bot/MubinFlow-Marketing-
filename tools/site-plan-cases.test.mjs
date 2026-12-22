// The measurement plan for other clients than the one it was written on:
// a filed text that allows cookies, none filed, a stated holding period,
// a fixed launch date, an Arabic-first site; and what the free check
// refuses beyond the signer's ten points.
import test from 'node:test';
import assert from 'node:assert/strict';
import { measurementPlan } from './lib/site-plan-doc.mjs';
import { planFaults } from './lib/site-plan-checks.mjs';
import { valid } from './lib/site-testkit.mjs';

const filed = (en) => ({ privacy: { en } });
const facts = (over = {}) => ({ client: 'Demo Bakery',
  pages: ['Home', 'Contact'], live: ['Demo Box'], notLive: [],
  action: 'Send the form', metric: 'Contact requests sent',
  lead: 'A completed Contact form.', deliverables: ['landing page'],
  baseline: [], products: [{ name: 'Demo Box', short: 'Box',
    kind: 'form', label: 'Ask about Demo Box' }], legal: {},
  versions: {}, ...over });
const made = async (f) => (await measurementPlan({ client: 'demo' }, f))
  .document;
const sound = async (f) => {
  const doc = await made(f);
  assert.deepEqual(planFaults(doc, f), []);
  valid('measurement-plan', doc);
  return doc;
};
const items = (doc) => doc.envelope.openItems.map((o) => o.item).join('\n');

test('a text that allows analytics cookies is not called cookieless',
  async () => {
    const f = facts({ legal: filed('We use analytics cookies. Your '
      + 'message is kept for 24 months, then deleted.') });
    const c = (await sound(f)).body.consentPrivacy;
    assert.doesNotMatch(c.banner, /no cookies/i);
    assert.match(c.banner, /analytics cookie/i);
    assert.equal(c.retentionMonths, 24);
  });

test('with no filed text the plan proposes and says so', async () => {
  const doc = await sound(facts());
  assert.match(doc.body.consentPrivacy.personalDataRule,
    /^No personal[^]*Proposed/);
  assert.match(items(doc), /No Privacy text is filed/);
});

test('the holding time is quoted, not shortened', async () => {
  const said = 'Your message stays in our mailbox for 12 months after our '
    + 'last message with you, then we delete it.';
  const doc = await sound(facts({ legal: filed(`No cookies. ${said}`) }));
  assert.ok(doc.body.consentPrivacy.personalDataRule.includes(said));
});

test('a fixed launch date is used and the build comes before it',
  async () => {
    const day = new Date(Date.now() + 5 * 86_400_000).toISOString()
      .slice(0, 10);
    const doc = await sound(facts({ launch: day }));
    assert.doesNotMatch(items(doc), /No launch date/);
    assert.ok(doc.body.buildList.every((t) => t.due < day));
  });

test('an Arabic-first site is tested in Arabic first', async () => {
  const doc = await sound(facts({ language: 'Arabic first, then English' }));
  assert.match(JSON.stringify(doc.body.buildList), /Arabic and English/);
});

test('invented or unlawful additions are refused', async () => {
  const f = facts({ legal: filed('This site sets no cookies.') });
  const doc = await made(f);
  const cases = [
    [(b) => b.baselineAudit.baseline.push({ figure: 'Visits' }), /baseline/],
    [(b) => { b.kpiMap[0].target = { value: 50 }; }, /target/],
    [(b) => { b.events.list[0].valueAed = '500.00'; }, /value/],
    [(b) => { b.events.list[0].parameters.push('email'); }, /parameter/],
    [(b) => { b.consentPrivacy.personalDataRule += ' A cookie is set.'; },
      /cookie/],
    [(b) => { b.buildList[0].due = '2020-01-01'; }, /past/],
    [(b) => { b.growthTargets.rows.push({}); }, /target/]];
  for (const [cut, what] of cases) {
    const copy = structuredClone(doc);
    cut(copy.body);
    assert.match(planFaults(copy, f).join('\n'), what);
  }
});
