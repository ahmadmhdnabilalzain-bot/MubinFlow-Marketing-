// Live rehearsal (4kg): "changes-asked" through the real flow's `step`
// on a copy, in $S, of our own site's order. The review, the two pictures
// and the Arabic editor's gate are stand-ins (no model call); the maker
// asked for another model is the real one, which has no seam for it. No
// hold is touched. Every picture refused: the step is composed and signed.
// Run from the repository root: S=<dir> node --import tsx <this file>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const S = process.env.S;
const at = (f) => import(pathToFileURL(path.resolve(f)).href);
const flow = await at('tools/visual-flow.mjs');
const { afterChanges, roundOf } = await at('tools/lib/picture-remake.mjs');
const { stateOf } = await at('tools/lib/website-state.mjs');
const { heldWhy, signStep } = await at('tools/lib/picture-judge.mjs');
const { approveHeadlines, standInGate } = await at(
  'tools/lib/arabic-headlines.mjs');
const { conceptOf } = await at('tools/lib/website-makers.mjs');

const STEP = 'website-visuals';
const file = path.join(S, 'order.json');
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
const picture = (name) => {
  const f = path.join(S, name);
  fs.writeFileSync(f, name);
  return f;
};
const record = (name) => ({ artifact: STEP,
  role: 'generation-specialist', kind: 'make', round: 1, design: 'card-s-3',
  files: [picture(name)], findings: 0, points: [], returns: 0,
  decidedBy: null, done: true, orderFileVersion: 1 });
// the copy stands where the first picture of this step was just made
const own = JSON.parse(fs.readFileSync(
  'jobs/mubinflow-ae-site/order.json', 'utf8'));
const later = [STEP, 'website-design', 'website-motion', 'website-build'];
const before = (x) => !later.includes(x.artifact ?? x);
fs.writeFileSync(file, JSON.stringify({ ...own,
  records: [...own.records.filter(before), record('p1.png')],
  signed: own.signed.filter(before),
  approvals: (own.approvals ?? []).filter(before) }));
await approveHeadlines(file, conceptOf(read()), standInGate,
  { jobNumber: 'rehearsal' });
console.log(`state ${JSON.stringify(stateOf(read()).step)}`);

const review = 'VERDICT: changes-asked\nVersion: stand-in\n'
  + '- the sky is flat\n';
const { makersFor } = await at('tools/lib/website-makers.mjs');
const real = makersFor({})[STEP];
const make = async (ctx) => (ctx.model ? real(ctx)
  : { records: [record('p2.png')] });
const judge = async () => {
  const order = read();
  const made = order.records.findLast((r) => r.artifact === STEP);
  const sign = (m) => signStep({ file, step: STEP, flow }, m,
    { model: m.model, reviewFile: m.files[0] });
  const r = await afterChanges({ file, step: STEP, order, made, review,
    flow, deps: { make }, sign });
  const st = stateOf(read());
  console.log(`round ${roundOf(read(), STEP)} state ${st.step} `
    + `signed=${read().signed.includes(STEP)}\n  ${r.message}`);
  if (r.composed) console.log('  made without the picture');
};
console.log(`holds in force: ${heldWhy()}`);
await judge();
await judge();
console.log(`models tried ${JSON.stringify(read().modelsTried?.[STEP])}`);
console.log(fs.readFileSync(path.join(S, 'docs', `${STEP}-composed.md`),
  'utf8'));
process.exitCode = 0;
