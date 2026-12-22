// The stand-in order's brief, assessment and four site documents, made
// by the flow's own `make` and its one client approval, with free
// stand-ins (USD 0). It opens the review loop in code, so it runs only
// as its own process (4tr, 4ua):
//   node --import tsx <this file> <order.json> <jobs root>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(import.meta.dirname, '..', '..', '..');
const DOCS = ['website-brief', 'measurement-plan', 'arabic-brand-sheet',
  'website-copy'];

/** One `make` with the deps given; a refusal stops the seed. */
function maker(flow, makeDispatch, file, jobNumber) {
  return async (artifact, deps) => {
    process.exitCode = 0;
    await makeDispatch('make', file, artifact,
      { 'job-number': jobNumber }, { ...flow.makeDeps(), root, ...deps });
    if (process.exitCode) throw new Error(`${artifact} was refused`);
  };
}

/** The fixture's answers are not this client's: the brief asks for the
 * budget, and states the phone the stand-in intake states. */
const unsaid = (input) => (order) => {
  const made = input(order);
  const ask = { notKnown: 'The client has not said it yet',
    askedOf: 'the decision-maker' };
  const { body } = made.document;
  const q = { field: 'budget.mediaMonthly', group: 'business',
    ask: 'What do you spend on media a month?',
    why: 'It sets what we can plan.' };
  const questions = body.questionsForClient.questions
    .filter((x) => x.field !== 'snapshot.phone');
  made.document.body = { ...body,
    snapshot: { ...body.snapshot, phone: '+971 4 000 0000' },
    budget: { ...body.budget, mediaMonthly: ask },
    questionsForClient: { ...body.questionsForClient,
      questions: [...questions, q] } };
  return made;
};

/** The signed brief and assessment, by scripted maker and signer. */
async function makeBriefs(flow, make, file, order) {
  const kit = await import('../../lib/make-testkit.mjs');
  const scripted = (input, artifact) => ({ session: kit.inOrder(
    kit.submits(input(order)), kit.signs(order.client, artifact)) });
  await make('client-brief', scripted(unsaid(kit.briefInput),
    'client-brief'));
  await flow.main(['signoff', file, 'client-brief', '--typed', 'Confirmed']);
  await make('assessment-website',
    scripted(kit.assessInput, 'assessment-website'));
}

async function makeSiteDocs(file, jobsRoot) {
  process.env.MF_JOBS_ROOT = jobsRoot;
  process.env.MF_SPEND_ROOT = path.join(jobsRoot, 'spend');
  await import('../../lib/gen-loop-open-testkit.mjs');
  const flow = await import('../../visual-flow.mjs');
  const { makeDispatch } = await import('../../lib/visual-flow-make.mjs');
  const { config } = await import('../../lib/gen-loop-testkit.mjs');
  const stand = await import('../../lib/site-standins-testkit.mjs');
  const { standInPageGate } = await import('../../lib/site-arabic-gate.mjs');
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const make = maker(flow, makeDispatch, file, order.jobNumber);
  await makeBriefs(flow, make, file, order);
  const site = (artifact) => make(artifact, { seat: stand.standInSeat([]),
    pageGate: standInPageGate, loop: config(false),
    session: stand.reviewingSession(order.client,
      { artifact, version: 1, open: () => [] }, []) });
  for (const a of DOCS) await site(a);
  // one client approval covers the documents that wait for it
  await flow.main(['signoff', file, 'website-documents', '--typed', 'yes']);
  const signed = JSON.parse(fs.readFileSync(file, 'utf8')).signed;
  const missed = DOCS.filter((a) => !signed.includes(a));
  if (missed.length > 0) throw new Error(`not signed: ${missed.join()}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await makeSiteDocs(process.argv[2], process.argv[3]);
}
