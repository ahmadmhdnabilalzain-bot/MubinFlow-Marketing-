// website-copy (W-SITE-DOCS): every confirmed page, English first, then
// Arabic through the Arabic gate. Pages are written side by side from
// one fact sheet, so they agree; each answer is checked and kept.
import path from 'node:path';
import { pageFacts } from './site-product-page.mjs';
import { conceptOf } from './website-makers.mjs';
import { rivalsOf } from './concept-rivals.mjs';
import { copyRecord } from './site-copy-record.mjs';
import { englishOfScreen } from './site-first-screen.mjs';
import { legalChanges, legalOpenItems } from './site-legal-offer.mjs';
import { envelopeOf, openItem, today } from './site-doc-frame.mjs';
import { LEGAL, slugOf } from './site-facts.mjs';
import {
  arabicItem, englishOnly, legalItem, legalLines, legalRow, missingLegal,
} from './site-legal.mjs';
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { gateGroups, gateOnce } from './site-gate-lines.mjs';
import { seatRepaired } from './site-seat.mjs';
import { headlineAr } from './site-sheet-doc.mjs';
import { glossesOf } from './site-copy-gloss.mjs';
import { withFixed } from './site-copy-fixed.mjs';
import { lineParts } from './site-copy-parts.mjs';
import { actionsOn } from './site-cta.mjs';
import {
  HOME_STEP, ROLE, RULES, arabicFaults, arabicFirstTask,
  arabicTask, englishFaults,
  englishTask, isHome, keyFor, pageGroup, pageRow, stepOf,
} from './site-copy-page.mjs';
import { wants } from './scope-languages.mjs';
import { passedPages } from './copy-passed.mjs';
import { editedPage } from './copy-edits.mjs';

/** `asks`: what a review found wrong with the page as it was. */
export async function writePage(ctx, f, name, englishOnlyNow, asks) {
  const why = asks ? ` The director's review of your last text asks for `
    + `this, fix every point: ${asks.replace(/\s+/g, ' ')}` : '';
  const step = stepOf(name);
  // answers kept before pages had their own facts are still found (`was`)
  const { productFacts: _own, ...was } = f;
  const spec = { role: ROLE, system: RULES, facts: pageFacts(f, name), was };
  // the run's pages, when there are several: see `sharedStable`
  const shared = ctx.run && { shared: ctx.run.map((p) => englishTask(p, f)) };
  if (!wants(f, 'en')) return arabicPage(ctx, f, name, spec);
  const faults = englishFaults(name, f);
  // the order's docs folder holds the site's cache folder
  const had = !asks && ctx.cacheDir
    && passedPages(path.dirname(ctx.cacheDir)).get(name);
  const en = had && !faults(had).length ? had : await seatRepaired(ctx,
    { ...spec, ...shared, step: `${step}-en`,
      task: englishTask(name, f) + why }, faults);
  // pages written in turn are English; Arabic waits its own gate
  if (englishOnlyNow || !wants(f, 'ar')) {
    return editedPage({ name, en }, ctx.order?.textEdits);
  }
  const ar = await seatRepaired(ctx, { ...spec, step: `${step}-ar`,
    task: arabicTask(name, en, f) }, arabicFaults(f, name,
    { ...en, arabicHeadline: f.concept.headline.ar }));
  return { name, en, written: ar.arabic, group: { key: keyFor(name),
    step, ...pageGroup(f, step, en, ar) } };
}

/** A page written in Arabic from the brief: no English is made. */
async function arabicPage(ctx, f, name, spec) {
  const step = stepOf(name);
  const seed = { arabicHeadline: f.concept.headline.ar };
  const ar = await seatRepaired(ctx, { ...spec, step: `${step}-ar`,
    task: arabicFirstTask(name, f) }, arabicFaults(f, name, seed));
  return { name, written: ar.arabic, group: { key: keyFor(name), step,
    ...pageGroup(f, step, seed, ar) } };
}

/** Which field of the page each legal label becomes. */
const LABEL = { title: 'titleAr', cta: 'ctaLabelAr', notice: 'arabic',
  description: 'descriptionAr' };

/** Every label sent comes back, and meets an ordinary page's rules. */
const labelFaults = (f, sent) => (back) => {
  const said = Object.fromEntries(sent.map(({ id }) => [LABEL[id],
    String(back.find((l) => l.id === id)?.ar ?? '').trim()]));
  return [...Object.entries(said).filter(([, v]) => !v)
    .map(([k]) => `${k}: did not come back`),
  ...faultLines(copyFaults(said, f))];
};

/** A legal page's group: the client's text as filed, our Arabic labels. */
function legalGroup(ctx, f, name) {
  if (!wants(f, 'ar')) return { name };
  const sent = legalLines(f, name);
  return { name, group: { key: keyFor(name), step: stepOf(name),
    lines: sent, check: labelFaults(f, sent) } };
}

/** The legal rows `body` holds, to be made again: the client's text as
 * filed, with our labels and search text through the gate. */
export const legalRows = (ctx, f, body) => f.pages
  .filter((p) => LEGAL.test(p) && !missingLegal(f, p)
    && body.pages.some((r) => r.path === slugOf(p)))
  .map((name) => ({ group: legalGroup(ctx, f, name).group,
    build: (lines) => legalRow(f, name, lines) }));

/** A legal page alone through the gate. */
export async function legalPage(ctx, f, name) {
  const { group } = legalGroup(ctx, f, name);
  return { name, lines: await gateOnce(ctx, stepOf(name), group.lines,
    group.check) };
}

/** Every page's Arabic in one gate call. */
async function gatedPages(ctx, drafts) {
  const said = await gateGroups(ctx, 'website-copy-pages',
    drafts.map((d) => d.group).filter(Boolean));
  return new Map(drafts.map(({ name, en, written, group }) => {
    const lines = said.get(group?.key);
    return [name, { name, en, written, lines, ar: group?.rebuilt?.(lines),
      key: group?.key }];
  }));
}

/** A gloss the gate's corrections left behind is written again. */
async function reglossed(ctx, f, byName) {
  const stale = [...byName.values()].filter((p) => p.ar
    && p.ar.arabic !== p.written);
  const said = await glossesOf(ctx, f, stale.map((p) =>
    ({ key: p.key, arabic: p.ar.arabic })));
  for (const p of stale) p.ar.gloss = said.get(p.key);
  return byName;
}

const claimsOf = (f, claim) => (claim ? [{ id: 'c1', claim,
  type: 'fact', evidence:
  'The concept the client picked, built on the signed brief',
checked: today(), confidence: 'confirmed', status: 'supported',
approver: 'client' }] : []);

/** The writer's brief as the document keeps it, whole. */
function briefOf(f) {
  const acts = actionsOn('home', f).map((p) => `${p.label} (${p.name}).`);
  return { concept: f.concept.centralIdea,
    reader: f.offerWords || f.sector,
    singleAction: acts.join(' ') || f.action,
    ...(wants(f, 'ar') ? { arabic: { register: 'msa', digits: 'western',
      address: 'Plural, to the business.' } } : {}) };
}

/** What the form's product field offers: a document has no place for it. */
const formChoices = (f) => (f.live.length > 1 ? ' The contact form\'s '
  + `product field offers ${f.live.join(' and ')}, and a product\'s own `
  + 'button opens it with that product chosen.' : '');

const said = (f) => (!wants(f, 'ar') ? 'in English' : !wants(f, 'en')
  ? 'in Arabic' : 'both languages, Arabic mirrored');

/** The body in its envelope, with what still waits for the client. */
export function framed(order, f, body, changes, extra = []) {
  const items = [
    ...f.pages.filter((p) => missingLegal(f, p)).map(legalItem),
    ...f.pages.filter((p) => wants(f, 'ar') && englishOnly(f, p))
      .map(arabicItem),
    ...legalOpenItems(f, changes), ...extra];
  const envelope = envelopeOf('website-copy', order,
    items.map((x) => openItem(x)), f.versions);
  return { envelope: { ...envelope, handOff: [{ to: 'web-developer',
    by: today(), next: 'Build the pages and the first screen from this '
    + `copy, ${said(f)}.` + formChoices(f) }] }, body };
}

/** The facts every page is written from. One maker of them, so a page
 * written in turn is the same call as in the whole run, and is kept. */
export async function copyFacts(ctx, order, given) {
  // a line the concept lacks is refused before any seat is paid
  const concept = conceptOf(order);
  englishOfScreen(concept);
  const f = { ...given, concept: { ...given.concept, headline:
    { ...given.concept.headline, ...(wants(given, 'ar')
      ? { ar: await headlineAr(ctx, given) } : {}) } } };
  return { concept, f };
}

export async function websiteCopy(order, given, seats) {
  const ctx = { ...seats, gateRecords: new Set() };
  const { concept, f } = await copyFacts(ctx, order, given);
  // every page at once; a failure waits for the others, so none is paid
  // for again on the next run
  const wanted = f.pages.filter((p) => !missingLegal(f, p));
  ctx.run = wanted.filter((p) => !LEGAL.test(p));
  const done = await Promise.allSettled(wanted.map((p) =>
    (LEGAL.test(p) ? legalGroup : writePage)(ctx, f, p)));
  const bad = done.filter((d) => d.status === 'rejected');
  if (bad.length > 0) throw new Error(bad.map((b) => b.reason.message)
    .join(' | '));
  const byName = await reglossed(ctx, f,
    await gatedPages(ctx, done.map((d) => d.value)));
  const claim = f.concept.message && f.pages.some(isHome)
    ? f.concept.message : '';
  const pages = wanted.map((p) => (LEGAL.test(p)
    ? legalRow(f, p, byName.get(p).lines) : pageRow(byName.get(p), f)));
  const h1 = /^# (.+)$/m.exec(pages.find((p) => p.path === '/')?.text
    ?.ar?.body ?? '')?.[1];
  const { screen, turns, form, home, faqs } = await lineParts(ctx, f,
    concept, h1);
  const changes = await legalChanges(ctx, f);
  const brief = { ...briefOf(f),
    ...copyRecord(order, f, rivalsOf(order), ctx.gateRecords) };
  const body = { brief, pages: pages.map((p) => (faqs.has(p.path)
    ? { ...p, faq: faqs.get(p.path) } : p)),
    ...(home ? { home } : {}),
    ...(turns ? { turns } : {}),
    ...(screen ? { firstScreen: screen } : {}),
    ...(form ? { contactForm: form } : {}),
    ...(changes.length ? { legalChanges: changes } : {}),
  claimsList: claimsOf(f, claim), selfCheck: { preHandoffChecklistResult:
    'Code checked every page: facts, live products, prices, names, AI '
    + `mention, claims, UAE${wants(f, 'ar')
      ? '; Arabic passed the Arabic gate' : ''}.` } };
  return { document: framed(order, f, withFixed(f, body), changes) };
}
