// Diagnosis only: why the rehearsal's drafts are all dropped (no flow code
// is changed; same calls as tools/lib/visual-flow-council.mjs).
import fs from 'node:fs';
import { councilInput } from '../../../tools/lib/visual-flow-council.mjs';
const order = JSON.parse(fs.readFileSync('jobs/mubinflow-ae-site/order.json', 'utf8'));
const input = await councilInput(order, { 'job-number': 'INT-mubinflow-ae-site',
  screens: 'lab/w-site-mubinflow/council/screens.json' });
const m = await import('../../../packages/marketing/src/marketing/index.ts');
const members = m.marketingCouncilRehearsalMembers(input);
const run = await m.marketingRunCouncil(input, members, { rng: () => 0.5 });
console.log(run.status, run.refusedWhy);
console.log(JSON.stringify(run.dropped ?? run.rounds ?? Object.keys(run), null, 1).slice(0, 3000));
