// Proof on the filed order, read only: the two host settings are added in
// memory, the brief and plan are built by the real makers (stand-in
// writer, no paid call) and nothing is written to the order.
//   node --import tsx lab/w-site-docs/proof-host.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { factsOf, factsProblems } from '../../tools/lib/site-facts.mjs';
import { websiteBrief } from '../../tools/lib/site-brief-doc.mjs';
import { measurementPlan } from '../../tools/lib/site-plan-doc.mjs';

const ROWS = [
  { setting: 'SITE_FORM_INBOX', for: 'contact-inbox', given: true,
    on: '2026-12-21', ledger: '4xg' },
  { setting: 'SITE_APP_URL', for: 'client-app', given: true,
    on: '2026-12-21', ledger: '4xh' }];

const order = { ...JSON.parse(fs.readFileSync(
  'jobs/mubinflow-ae-site/order.json', 'utf8')), hostSettings: ROWS };
const facts = factsOf(order);
const ctx = { cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'h-')),
  seat: async ({ task }) => JSON.stringify({
    text: `${task.split('\n').at(-1).slice(0, 100)}.` }) };

console.log('facts problems:', factsProblems(facts));
for (const make of [websiteBrief, measurementPlan]) {
  const { document: doc } = await make(order, facts, ctx);
  const { body, envelope } = doc;
  console.log(`\n== ${envelope.artifact}`);
  for (const i of envelope.openItems) console.log('open:', i.owner, i.item);
  for (const h of envelope.handOff) console.log('next:', h.to, h.next);
  for (const g of body.goals ?? []) console.log('counted:', g.measure);
  for (const a of body.audienceAndProof?.audiences ?? []) {
    console.log('need:', a.need);
  }
  for (const p of body.audienceAndProof?.proof ?? []) {
    console.log('proof:', p.item);
  }
  if (body.limits) console.log('tech:', body.limits.tech);
  for (const s of body.dataSources?.sources ?? []) {
    console.log('source:', s.source, '-', s.accountId.notKnown);
  }
}
