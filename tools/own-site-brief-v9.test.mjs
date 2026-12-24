// LEDGER 4ya, 4yb: the mubinflow.ae brief in force (version 9 or later)
// shows the live products only, states the Vision as an aim, names the
// two actions and the rival set, and its change came through the flow's
// own amendments. Rivals are never for the site.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const at = (f) => JSON.parse(fs.readFileSync(new URL(
  `../jobs/fixtures-own-site/${f}`, import.meta.url), 'utf8'));

export function briefFaults(brief, order) {
  const b = brief.body;
  const stock = b.offerAndSalesProcess.heroStock;
  const rules = b.constraintsAndPermits.claimsRestrictions.join(' ');
  const rival = b.competitors.find((c) => c.name === 'Odoo');
  const out = [];
  if (!(brief.envelope.version >= 9)) out.push('brief older than v9');
  if (stock.length !== 2 || stock.some((s) => s.inStock !== true)) {
    out.push('a product that is not live is listed');
  }
  if (!/Vision.*an aim, never a claim of fact/.test(rules)) {
    out.push('the Vision is not held to an aim');
  }
  if (!/contact form/.test(rules) || !/opens the client app/.test(rules)) {
    out.push('the two actions are missing');
  }
  if (!/Smart leads/.test(rules)) out.push('the AI wording is missing');
  if (!rival || !/Never named on the site/.test(rival.whyListed)) {
    out.push('the rival set is missing or could be named');
  }
  if (!(order.amendments ?? []).some((a) => a.changes?.some((c) =>
    c.kind === 'product' && c.action === 'remove'))) {
    out.push('no amendment removed the coming-soon products');
  }
  return out;
}

const brief = () => at('docs/client-brief.json');

test('4ya, 4yb: the brief in force holds the v9 rules', () => {
  assert.deepEqual(briefFaults(brief(), at('order.json')), []);
});

test('4ya: a coming-soon product put back is caught', () => {
  const b = brief();
  b.body.offerAndSalesProcess.heroStock.push({ product: 'Legal',
    inStock: false });
  assert.match(briefFaults(b, at('order.json')).join(), /not live/);
});
