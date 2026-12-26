// The live run of the picture makers on a SCRATCH copy of the own-site
// order (never under jobs/): one real maker call per maker type, under
// a USD 3 cap, a writer seat on Sonnet 5.6, pictures by Nano Banana 3
// on fal, all through the metered gateway. Motion, the build and the
// floor guidelines are named gaps and are not called.
//   node --import tsx tools/w-makers-live.mjs <scratch-dir> [--live]
// Without --live nothing is called (dry).
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { main as flowMain } from './visual-flow.mjs';
import { GAPS, makersFor, PICTURE_MAKERS } from './lib/website-makers.mjs';
import { runBound } from './lib/website-steps.mjs';
import { stateOf } from './lib/website-state.mjs';
import { conceptFingerprint } from './lib/step-loop.mjs';
import { confirmedReadBack } from './lib/readback-testkit.mjs';
import { jobDir, readUsage, spentUsd, writeCap } from './lib/usage.mjs';
import { testPayment } from './lib/social-order-pay.mjs';
import { modelOfAgent }
  from './lib/seat-model.mjs';

const dir = path.resolve(process.argv[2] ?? 'scratch-makers');
const live = process.argv.includes('--live');
const SRC = 'jobs/mubinflow-ae-site';
const JOB = 'INT-scratch-makers';
const CAP = 3;
fs.mkdirSync(dir, { recursive: true });
const jobsRoot = path.join(dir, 'jobs');
const jd = jobDir(jobsRoot, JOB);
fs.mkdirSync(jd, { recursive: true });
writeCap(jd, CAP);
const file = path.join(dir, 'order.json');
const o = JSON.parse(fs.readFileSync(path.join(SRC, 'order.json'), 'utf8'));
const doc = `${SRC}/docs/website-concept.json`;
const rec = (artifact, kind) => ({ artifact, role: 'creative-director',
  kind, model: 'scratch', round: 1, started: '2026-12-20T08:00:00.000+04:00',
  finished: '2026-12-20T08:00:01.000+04:00', files: [doc], findings: 0,
  points: [], talks: [], returns: 0,
  decidedBy: null, done: true, costUsd: 0,
  orderFileVersion: 1 });
const cdoc = JSON.parse(fs.readFileSync(doc, 'utf8'));
const pdoc = path.join(dir, 'concept-preview.json');
fs.writeFileSync(pdoc, JSON.stringify({ body: { fingerprint:
  conceptFingerprint(cdoc.body.landingConcepts) } }));
o.records.push(rec('website-concept', 'make'),
  { ...rec('concept-preview', 'make'), files: [path.relative(
    process.cwd(), pdoc)] });
o.signed.push('website-concept', 'concept-preview');
o.ownerGo = true;
// scratch only: a recorded payment so the pay-first hold (4re) opens
o.payments = [testPayment({ client: o.client ?? 'scratch',
  order: o.orderId, amount: 100, id: 'makers-live' })];
o.scratch = 'a scratch copy for the maker live run; never a client order';
fs.writeFileSync(file, `${JSON.stringify(o, null, 2)}\n`);
// 4sr: a signed-intake order waits for the client's read-back
try { confirmedReadBack(file); } catch (e) {
  console.log(`read-back: ${e.message}`);
}
const o2 = JSON.parse(fs.readFileSync(file, 'utf8'));
console.log(`scratch order ${file}, state ${
  stateOf(o2, file).step}, live ${live}`);
const makers = makersFor({ live, jobsRoot,
  brandDir: 'site-v2/public/brand',
  model: modelOfAgent('creative-director') });
const only = process.argv.find((a) => a.startsWith('--only='))
  ?.slice(7).split(',');
const want = (k) => !only || only.includes(k);
const flow = { main: (a) => flowMain(a) };
const order0 = JSON.parse(fs.readFileSync(file, 'utf8'));
if (want('pictures')) {
  const r = await runBound('website-concept-pictures', { file, flow,
    makers, jobNumber: JOB });
  console.log('website-concept-pictures (engine path):', JSON.stringify(r));
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log('state after:', stateOf(order, file).step);
  for (const s of PICTURE_MAKERS.slice(1)) {
    // later steps need the earlier ones signed, which the held judging
    // forbids: the maker is called directly, its record is not filed
    const m = await makers[s]({ order, file, jobNumber: JOB });
    console.log(`${s} (maker called directly):`, m.ok === false
      ? JSON.stringify({ ...m, plan: undefined })
      : `made ${m.records[0].files[0]}, USD ${m.cost}`);
  }
}
if (want('build')) {
  // the web-developer seat builds the chosen concept as one page; the
  // record is not filed (the earlier steps are unjudged), the page is kept
  const m = await makers['website-build']({ order: order0, file,
    jobNumber: JOB });
  console.log('website-build (maker called directly):', m.ok === false
    ? JSON.stringify({ ...m, plan: undefined })
    : `made ${m.records[0].files[0]}, USD ${m.cost}`);
}
if (want('floor')) {
  const f = await makers['floor-guidelines']({ jobNumber: JOB });
  console.log('floor-guidelines (preflight, cap USD 3):',
    JSON.stringify(f));
}
for (const s of Object.keys(GAPS)) {
  console.log(`${s}:`, JSON.stringify(await makers[s]({})));
}
const lines = readUsage(jd);
console.log(`usage lines ${lines.length}, spent USD ${
  spentUsd(lines).toFixed(4)} of cap ${CAP}`);
