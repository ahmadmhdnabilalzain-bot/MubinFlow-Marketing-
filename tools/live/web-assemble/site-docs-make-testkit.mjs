// A stand-in order's brief, assessment and site documents (those it has
// not signed), made by the flow's own `make` and the client's approval,
// with free stand-ins (USD 0). It opens the review loop in code, so it
// runs only as its own process (4tr, 4ua):
//   node --import tsx <this file> <order.json> <jobs root>
//     [job number] [documents, comma-separated]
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
    const said = [];
    const { log, error } = console;
    const hear = (out) => (...words) => { said.push(words.join(' '));
      out(...words); };
    console.log = hear(log);
    console.error = hear(error);
    try {
      await makeDispatch('make', file, artifact,
        { 'job-number': jobNumber }, { ...flow.makeDeps(), root, ...deps });
    } finally {
      Object.assign(console, { log, error });
    }
    if (process.exitCode) {
      throw new Error(`${artifact} was refused: ${said.slice(-12)
        .join(' | ')}`);
    }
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
  if (!signedOn(file).includes('client-brief')) {
    await make('client-brief', scripted(unsaid(kit.briefInput),
      'client-brief'));
    await flow.main(['signoff', file, 'client-brief', '--typed',
      'Confirmed', '--client', order.client]);
  }
  if (!signedOn(file).includes('assessment-website')) {
    await make('assessment-website',
      scripted(kit.assessInput, 'assessment-website'));
  }
}

const signedOn = (file) =>
  JSON.parse(fs.readFileSync(file, 'utf8')).signed;

/** A concept document the store takes, led by the seed's concept. */
async function conceptDoc(order, seeded) {
  const { conceptInput } = await import('../../lib/concept-testkit.mjs');
  const { keptOf } = await import('../../lib/concept-flow-kit.mjs');
  const { body, envelope } = conceptInput(order, await keptOf(),
    'website-concept-bench.json').document;
  const [first, ...rest] = body.landingConcepts;
  const { id, headline, centralIdea } = seeded.landingConcepts[0];
  return { envelope, body: { ...body,
    landingConcepts: [{ ...first, id, headline, centralIdea }, ...rest] } };
}

/** The concept the seed marks signed, filed in the store: the site
 * documents cite it, and a citation must be on file. */
async function fileConcept(file) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const { openMakeHost, docOf } = await import('../../lib/make-host.mjs');
  const w = await openMakeHost(file, order);
  try {
    if (await docOf(w, 'website-concept')) return;
    const made = order.records.find((r) => r.artifact === 'website-concept');
    const seeded = JSON.parse(fs.readFileSync(made.files[0], 'utf8')).body;
    const put = await w.store.create(order.client, 'document',
      { client: order.client, ...await conceptDoc(order, seeded) });
    if (!put.ok) throw new Error(`concept not filed: ${put.message}`);
  } finally {
    await w.close();
  }
}

async function makeSiteDocs(file, jobsRoot, jobNumber, wanted) {
  process.env.MF_JOBS_ROOT = jobsRoot;
  process.env.MF_SPEND_ROOT = path.join(jobsRoot, 'spend');
  await import('../../lib/gen-loop-open-testkit.mjs');
  const flow = await import('../../visual-flow.mjs');
  const { makeDispatch } = await import('../../lib/visual-flow-make.mjs');
  const { config } = await import('../../lib/gen-loop-testkit.mjs');
  const stand = await import('../../lib/site-standins-testkit.mjs');
  const { standInPageGate } = await import('../../lib/site-arabic-gate.mjs');
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const make = maker(flow, makeDispatch, file,
    jobNumber ?? order.jobNumber);
  await makeBriefs(flow, make, file, order);
  await fileConcept(file);
  const site = (artifact) => make(artifact, { seat: stand.standInSeat([]),
    pageGate: standInPageGate, loop: config(false),
    session: stand.reviewingSession(order.client,
      { artifact, version: 1, open: () => [] }, []) });
  const asked = wanted?.split(',') ?? DOCS;
  const due = asked.filter((a) => !signedOn(file).includes(a));
  for (const a of due) await site(a);
  // the client's approval covers what waits for them: the copy; a
  // shorter list approves each of its own that waits
  const alone = asked.length < DOCS.length;
  for (const a of alone ? asked : ['website-documents']) {
    if (signedOn(file).includes(a)) continue;
    await flow.main(['signoff', file, a, '--typed', 'yes',
      '--client', order.client]);
  }
  const missed = asked.filter((a) => !signedOn(file).includes(a));
  if (missed.length > 0) throw new Error(`not signed: ${missed.join()}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await makeSiteDocs(...process.argv.slice(2));
}
