// The made-up order of the card path's tests: an invented UAE software
// company, every fact stated by it, none assumed. Its documents are in
// tools/fixtures/made-order; each test takes its own copy of them.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { ROOT, tempDir } from './cards-test-kit.mjs';
import { keepOrderFile } from './order-profile.mjs';
import { recordMade } from './picture-record.mjs';
import { confirmedReadBack } from './readback-testkit.mjs';
import { payOrder } from './paid-order.fixture.mjs';
import { standInPng } from './social-pictures.mjs';

const FROM = path.join(ROOT, 'tools/fixtures/made-order');
export const STOCK = 'Nakhla - Stock';
export const BOOKINGS = 'Nakhla - Bookings';
export const CARD = 'card-p-1';

/** The brief and assessment are filed with long lines split. */
const joined = (k, v) => (v?.$lines ? v.$lines.join(' ') : v);

function join(file) {
  const v = JSON.parse(fs.readFileSync(file, 'utf8'), joined);
  fs.writeFileSync(file, `${JSON.stringify(v, null, 1)}\n`);
}

/** The list of the order's screens: plain pictures kept in the
 * repository, as a list the flow takes must point inside it. */
export const SCREEN_LIST = 'tools/fixtures/made-order/screens/assets.json';

/** A copy of the order under `top` (or a new temporary folder), with its
 * own plain pictures. */
export function madeOrder(top = tempDir('made-order-')) {
  const dir = path.join(top, 'nakhla-site');
  fs.cpSync(FROM, dir, { recursive: true });
  for (const f of ['docs/client-brief.json', 'docs/assessment-website.json',
    'docs/concept-cards.json']) join(path.join(dir, f));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8')
    .replaceAll('{dir}', dir).replaceAll('{root}', ROOT));
  payOrder(file);
  const order = confirmedReadBack(file);
  // what the client stated is on their profile, as any order's is (4zq)
  keepOrderFile(file, order);
  fs.mkdirSync(path.join(dir, 'runs'));
  const png = standInPng();
  for (const id of [CARD, 'card-b-1']) {
    const picture = path.join(dir, 'docs/card-preview', id, 'preview.png');
    fs.writeFileSync(picture, png);
    recordMade(picture, { model: 'stand-in' });
  }
  const pick = JSON.parse(fs.readFileSync(path.join(dir,
    'docs/card-pick.json'), 'utf8'));
  return { top, dir, file, order, pick };
}

/** Files the picked concept in the order's store, as a maker's first
 * version: a test of its review starts from one already made. */
export async function fileConcept(file, order) {
  const { submission } = await import('./cards-expand-standin.mjs');
  const { cardConcept, pickedCard, sealCardLines } = await import(
    './concept-expand.mjs');
  const { brandHeader } = await import('./make-concept.mjs');
  const { openMakeHost } = await import('./make-util.mjs');
  const rule = await import('../../packages/contract/src/index.ts');
  const brand = brandHeader(order);
  const concept = cardConcept(order, pickedCard(order), brand, rule);
  const { document } = submission(order, concept, brand, 1)();
  // a first version's own words, which a later one does not repeat
  document.body.landingConcepts[0].pagePicture.prompt +=
    ' The screens are composited in.';
  sealCardLines(order, document.body);
  const w = await openMakeHost(file, order);
  try {
    await fileSources(w, document.envelope.builtFrom);
    const made = await w.store.create(w.client, 'document',
      { client: w.client, ...document });
    if (!made.ok) throw new Error(JSON.stringify(made));
  } finally { await w.close(); }
}

/** What the stand-in concept cites is put on file: the store refuses a
 * document built on a source that is not. */
export async function fileSources(w, builtFrom) {
  const kit = await import(
    '../../packages/marketing/tests/marketing/services/inputs-kit.ts');
  await kit.fileCited(w.store, w.client,
    { jobNumber: w.job, envelope: { builtFrom } });
}

/** The made order as an agency's own site: its screens are a family and
 * it shows no readiness mark. */
export const madeOwnSite = () => ({ ...madeOrder().order, ownSite: true });

/** Files a document in the order's store as the client first sees it. */
async function fileUnapproved(file, order, doc) {
  const { openMakeHost } = await import('./make-util.mjs');
  const { envelope, body } = JSON.parse(fs.readFileSync(doc, 'utf8'));
  const { clientApproval, ...unapproved } = envelope;
  // the file says what the store says: nobody has approved it yet
  writeAtomic(doc, `${JSON.stringify({ envelope: unapproved, body },
    null, 1)}\n`);
  const w = await openMakeHost(file, order);
  try {
    const made = await w.store.create(w.client, 'document',
      { client: w.client, envelope: unapproved, body });
    if (!made.ok) throw new Error(JSON.stringify(made));
  } finally { await w.close(); }
}

/** What the client asked for after first reading the brief. */
const ASKED = ['Name Nakhla - Stock first and Nakhla - Bookings second.',
  'Say that we are based in Sharjah.',
  'The one thing a visitor should do is book a demo.'];

/** The made order waiting for the owner's word on its brief: the brief
 * filed in the order's store without the client's approval, the client's
 * dated changes on the order, no Arabic draft yet. The brief's path is
 * absolute, so the order is read from anywhere. */
export async function madeAwaitingBrief(top) {
  const made = madeOrder(top);
  const was = JSON.parse(fs.readFileSync(made.file, 'utf8'));
  const order = { ...was,
    signed: was.signed.filter((a) => a !== 'client-brief'),
    awaiting: [{ artifact: 'client-brief', version: 1,
      since: '2026-12-20T11:00:00.000+04:00',
      doc: path.join(made.dir, 'docs/client-brief.json') }],
    // dated as the brief: a brief older than a change is refused
    amendments: ASKED.map((said) => ({ date: '2026-12-01', by: 'Nakhla',
      said, changes: [] })),
    // the read-back page was made before the brief was signed
    readBack: { status: 'awaiting-client', seat: 'quality-reviewer',
      at: '2026-12-20T05:00:00.000Z' } };
  delete order.briefArabic;
  delete order.briefYes;
  writeAtomic(made.file, `${JSON.stringify(order, null, 2)}\n`);
  await fileUnapproved(made.file, order, path.join(made.dir,
    'docs/client-brief.json'));
  return { ...made, order };
}
