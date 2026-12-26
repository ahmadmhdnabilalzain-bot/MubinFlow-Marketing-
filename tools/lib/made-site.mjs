// The made order as a website order: its signed brief names one page of
// each kind and an action for each product, and the picked concept is
// filed. Each test takes its own copy.
import './ts-load.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { BOOKINGS, madeOrder, STOCK } from './made-order.mjs';
import { tempDir } from './cards-test-kit.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, v) => fs.writeFileSync(f, `${JSON.stringify(v, null, 1)}\n`);
export const PAGES = 'Pages: Home, Stock, About (with a Vision section), '
  + 'Contact, Privacy';

export const AIM = 'We aim to be the first name shops think of.';
/** The client added a section after signing, in their own words. */
const VISION = { date: '2026-12-11', by: 'The client', said: 'Add our aim.',
  changes: [{ kind: 'page', action: 'change',
    name: `Vision (a section of About): ${AIM}` }] };

const PRIVACY = {
  en: '# Privacy\n\nNakhla Software is a made-up business in Sharjah, used '
    + 'for tests. It keeps the name and the number you send, to answer you.',
  ar: '# الخصوصية\n\nنخلة للبرمجيات نشاط متخيل في الشارقة للاختبار. '
    + 'نحفظ الاسم والرقم لنرد عليكم.' };

/** The client's own legal page, filed with its fingerprint. */
function legalOfSite(made) {
  const dir = path.join(made.dir, 'docs/legal');
  fs.mkdirSync(dir, { recursive: true });
  const filed = (lang) => {
    const file = path.join(dir, `privacy.${lang}.txt`);
    fs.writeFileSync(file, `${PRIVACY[lang]}\n`);
    return { file, date: '2026-12-10', source: 'https://nakhla.example/',
      sha256: crypto.createHash('sha256').update(PRIVACY[lang])
        .digest('hex') };
  };
  return { privacy: { en: filed('en'), ar: filed('ar') } };
}

/** The brief says which pages and which action each product has. */
function briefOfSite(file) {
  const doc = read(file);
  const b = doc.body;
  b.snapshot.business = `${PAGES}. ${STOCK} (covers the stock of a shop) and `
    + `${BOOKINGS} (covers the diary of a clinic).`;
  b.constraintsAndPermits.claimsRestrictions.push(
    `${STOCK} leads to a contact form for a demo or an inquiry`,
    `${BOOKINGS} Start opens the client app`,
    'Privacy and Terms are re-edited for language only');
  write(file, doc);
}

async function fileCard(made) {
  const { cardPickRecord } = await import('./card-pick.mjs');
  const { submission } = await import('./cards-expand-standin.mjs');
  const { cardConcept, pickedCard, sealCardLines } = await import(
    './concept-expand.mjs');
  const { brandHeader } = await import('./make-concept.mjs');
  const rule = await import('../../packages/contract/src/index.ts');
  made.order.ownerPick = cardPickRecord(made.file, made.pick, 'owner',
    '2026-12-20T06:00:00.000Z');
  const brand = brandHeader(made.order);
  const concept = cardConcept(made.order, pickedCard(made.order), brand,
    rule);
  const { document } = submission(made.order, concept, brand, 1)();
  sealCardLines(made.order, document.body);
  const file = path.join(made.dir, 'docs/website-concept.json');
  write(file, document);
  return file;
}

/** The logo file the client uploaded, where the build looks for it. */
function brandOfSite(made) {
  const dir = path.join(made.dir, 'brand');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'nakhla-logo.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 30">'
    + '<text y="22" font-size="22">Nakhla</text></svg>\n');
  return dir;
}

/** The order's screens in its own folder, with the record of who made
 * them, and the picked card's movement naming each. */
function screensOfSite(made) {
  const dir = path.join(made.dir, 'screens');
  const list = read(path.join(dir, 'assets.json')).map((a) => ({ ...a,
    demo: true, file: path.join(dir, `${a.id}.png`) }));
  write(path.join(dir, 'record.json'), { madeBy: 'the agency',
    on: '2026-12-10', bringer: 'web-developer' });
  const file = path.join(made.dir, 'docs/concept-cards.json');
  const cards = read(file);
  cards.kept.find((k) => k.id === made.pick.ids[0]).filled.motion =
    `Screens rise in turn: ${list.map((a) => a.id).join(', ')}.`;
  write(file, cards);
  return list;
}

/** A copy of the made order as a website order; `patch` changes it. */
export async function madeSiteOrder(patch = {}) {
  const made = madeOrder();
  briefOfSite(path.join(made.dir, 'docs/client-brief.json'));
  const intake = path.join(made.dir, 'signed-intake.json');
  const said = read(intake);
  said.deliverables.list.push(`"Book a ${STOCK} demo" on ${STOCK}`,
    `"Start ${BOOKINGS}" on ${BOOKINGS}`);
  write(intake, said);
  const added = { amendments: [...(made.order.amendments ?? []), VISION],
    screenAssets: screensOfSite(made),
    legalTexts: legalOfSite(made), brandDir: brandOfSite(made), ...patch };
  Object.assign(made.order, added);
  const concept = await fileCard(made);
  const order = { ...read(made.file), ownerPick: made.order.ownerPick,
    ...added };
  order.records = [...order.records, { artifact: 'website-concept',
    role: 'creative-director', kind: 'make', done: true, round: 1,
    files: [concept] }];
  write(made.file, order);
  return { ...made, order };
}

/** The seats of one writing run, all free stand-ins. */
export async function siteCtx(order, extra = {}) {
  const { standInSeat } = await import('./site-standins-testkit.mjs');
  return { seat: standInSeat([]), cacheDir: tempDir('made-site-run-'),
    screenAssets: order.screenAssets,
    pageGate: async (lines) => ({ approved: true, lines }), ...extra };
}

/** The four website documents of a made order, as the makers write them. */
export async function madeSiteDocs(order) {
  const { factsOf } = await import('./site-facts.mjs');
  const { websiteBrief } = await import('./site-brief-doc.mjs');
  const { websiteCopy } = await import('./site-copy-doc.mjs');
  const { measurementPlan } = await import('./site-plan-doc.mjs');
  const { arabicSheet } = await import('./site-sheet-doc.mjs');
  const made = async (build) => (await build(order, factsOf(order),
    await siteCtx(order))).document;
  return { 'website-brief': await made(websiteBrief),
    'website-copy': await made(websiteCopy),
    'measurement-plan': await made(measurementPlan),
    'arabic-brand-sheet': await made(arabicSheet) };
}
