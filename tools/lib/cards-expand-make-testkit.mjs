// `cards-expand --rehearse`, run only as its own process: it opens the
// test gate (4tr), so nothing that can pay may import it. It runs the
// flow's own `make website-concept` on a throwaway copy of the job
// folder with stand-ins at USD 0; the real order is not written.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cardPickOf } from './card-pick.mjs';

const ART = 'website-concept';
const JOB_NUMBER = 'INT-rehearsal';

/** A throwaway copy of the job folder and a jobs root. */
function sandbox(file) {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), 'cards-expand-'));
  const dir = path.join(top, 'order');
  fs.cpSync(path.dirname(path.resolve(file)), dir, { recursive: true });
  const jobs = path.join(top, 'jobs');
  fs.mkdirSync(path.join(jobs, 'internal', JOB_NUMBER), { recursive: true });
  process.env.MF_JOBS_ROOT = jobs;
  // a rehearsal writes no line in the repository's spend record
  process.env.MF_SPEND_ROOT = path.join(jobs, 'spend');
  return { file: path.join(dir, path.basename(file)), jobs };
}

async function rehearse(file) {
  await import('./gate-testkit.mjs');
  // a rehearsal is no real order: it reads stand-in guides (5af)
  await import('./sector-bar-testkit.mjs');
  const flow = await import('../visual-flow.mjs');
  const { plantBrief } = await import('./brief-fixture.mjs');
  const { cardConcept, pickedCard } = await import('./concept-expand.mjs');
  const { brandHeader } = await import('./make-concept.mjs');
  const { docOf } = await import('./make-host.mjs');
  const { openMakeHost } = await import('./make-util.mjs');
  const { makeDispatch } = await import('./visual-flow-make.mjs');
  const stand = await import('./cards-expand-standin.mjs');
  const rule = await import('../../packages/contract/src/index.ts');
  const deps = flow.makeDeps();
  const order = deps.read(file);
  if (!cardPickOf(order)) throw new Error('no card is picked');
  const s = sandbox(file);
  plantBrief(s.jobs, order.orderId);
  const brand = brandHeader(order);
  const concept = cardConcept(order, pickedCard(order), brand, rule);
  const w = await openMakeHost(s.file, order);
  const had = await docOf(w, ART);
  const next0 = stand.submission(order, concept, brand, 1)();
  await fileSources(w, order, next0.document.envelope.builtFrom);
  await w.close();
  const { sealCardLines } = await import('./concept-expand.mjs');
  const { refiled } = await import('./seal-version.mjs');
  // a filed text that would change takes a version before the maker
  const taken = had && refiled((b) => sealCardLines(order, b), had,
    path.join(path.dirname(s.file), 'docs', `${ART}.json`)) ? 2 : 1;
  const next = (had?.record.envelope.version ?? 0) + taken;
  await makeDispatch('make', s.file, ART, { 'job-number': JOB_NUMBER,
    'jobs-root': s.jobs }, { ...deps, ask: stand.standInReview(concept.id),
    captureProbe: async () => [], ensure: async () => {},
    session: stand.standInSession(stand.submission(order, concept, brand,
      next)) });
  console.log(`REHEARSAL (USD 0) in ${path.dirname(s.file)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await rehearse(process.argv[2]);
}

/** What the stand-in concept cites is put on file, with the yes to the
 * brief on the order: the store refuses a document built on neither. */
async function fileSources(w, order, builtFrom) {
  const kit = await import(
    '../../packages/marketing/tests/marketing/services/inputs-kit.ts');
  const yes = await import(
    '../../packages/marketing/tests/marketing/services/yes-kit.ts');
  await kit.fileCited(w.store, w.client,
    { jobNumber: w.job, envelope: { builtFrom } });
  const id = order.orderId;
  if (!id || (await w.store.get(w.client, 'signup-order', id)).ok) return;
  await yes.fileOrderYes(w.store, w.client, id);
  await yes.sayYes(w.store, w.client, id,
    builtFrom.find((r) => r.artifact === 'client-brief').version);
}
