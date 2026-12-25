// The one sheet of facts every page and document of a website order is
// written from (W-SITE-DOCS), read from the order's signed documents
// only: the signed intake, the signed client brief, the suite record and
// the picked concept. Nothing here is guessed; what is absent stays so.
import { overLong } from './client-bounds.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { OWN_POSITIONING } from './positioning-own.mjs';
import { withWording } from './client-wording.mjs';
import { conceptOf } from './concept-of.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { currentWords } from './site-current.mjs';
import { needSentences, shortOf, sourceOf } from './site-source.mjs';
import { legalOf } from './site-legal.mjs';
import { usableUploads } from './client-pictures.mjs';
import { intakeFile } from './need-sources.mjs';
import { proofOf } from './site-proof.mjs';
import { hostOf } from './host-settings.mjs';
import { mentionedIn } from './site-legal-offer.mjs';
import { sourceText } from './site-product-sources.mjs';
import { dossierOfOrder } from './client-dossier.mjs';
import { withoutGone } from './client-dossier-gone.mjs';
import {
  marketingDossierFor,
} from '../../packages/contract/src/marketing-dossier-read.ts';
import { answeredLanguages, wants } from './scope-languages.mjs';
import { enquiryWaysOf } from './enquiry-ways.mjs';

const PROFILE_ROOM = 12_000;

const list = (v) => (Array.isArray(v) ? v : []);
const val = (i, k) => i?.floor?.[k]?.value ?? '';

/** What the pages may show, and the confirmed ways to the business. */
function waysFacts(order, intake) {
  const { whatsapp, phone } = enquiryWaysOf(order);
  return { publicDetails: intake?.floor?.publicDetails?.value,
    enquiryWhatsapp: whatsapp, callPhone: phone };
}

/** The pages the client confirmed: the first sentence of `pages`. */
export function pagesOf(intake) {
  return val(intake, 'pages').split(/\.\s|\.$/)[0]
    .split(/,| and /).map((p) => p.trim()).filter(Boolean);
}

export const slugOf = (name) => (name.toLowerCase() === 'home' ? '/'
  : `/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`);

export const LEGAL = /^(privacy|terms)/i;

const fileOf = (order, artifact) => list(order.records).findLast((r) =>
  r.artifact === artifact && r.files?.[0]
  && fs.existsSync(r.files[0]))?.files[0];

function docFrom(order, artifact) {
  const file = fileOf(order, artifact);
  return file ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
}

/** The versions of the signed documents, as their files state them. */
export const versionsOf = (order) => Object.fromEntries(
  ['assessment-website', 'client-brief', 'website-concept',
    'arabic-brand-sheet'].map((a) =>
    [a, docFrom(order, a)?.envelope?.version]).filter(([, v]) => v));

/** A product's screens: every picture the client sent, when the signed
 * brief's inventory files screenshots under that product. */
function screensIn(src, product, uploads, assets) {
  const own = list(assets).filter((a) => a.product === product)
    .map((a) => path.basename(a.file));
  if (!src.screensFor.some((a) => a.includes(shortOf(product)))) return own;
  return [...new Set([...own, ...uploads.map((u) => u.name)
    .filter((n) => /\.(webp|jpe?g|png)$/i.test(n)
      && !/icon|logo|wordmark/i.test(n))])];
}

/** The screen files the picked concept names, in its own words. */
function usedIn(concept, screens) {
  const { corrections: _old, ...own } = concept ?? {};
  const text = JSON.stringify(own);
  return screens.filter((n) => new RegExp(`(?<![\\w-])${
    n.replace(/\.\w+$/, '')}(?![\\w-])`).test(text));
}

/** Pages, products and actions by the one source rule; the intake fills
 * only what the signed documents do not say. */
function sourced(order, intake, brief, live, concept) {
  const src = sourceOf({ brief, order, live,
    deliverables: list(intake?.deliverables?.list) });
  const products = src.products.map((p) => {
    const screens = screensIn(src, p.name, usableUploads(intake?.uploads),
      order.screenAssets);
    return { ...p, screens, used: usedIn(concept, screens) };
  });
  return { ...src, products,
    proof: proofOf(products, intake, order.screenAssets),
    pages: src.pages.length ? src.pages : pagesOf(intake) };
}

/** The brand as the live products write it, when they share it. */
function brandName(order, live) {
  const heads = new Set(live.map((n) => n.split(' - ')[0]));
  return order.names?.en ?? (live.length && heads.size === 1
    ? [...heads][0] : order.client);
}

/** "English / Arabic" as the two parts. */
export function headlineOf(concept) {
  const [en, ...ar] = String(concept?.headline ?? '').split(' / ');
  return { en: en.trim(), ar: ar.join(' / ').trim() };
}

/** Each product's own features, as its brief section lists them. */
function featuresOf(order) {
  const file = order.productFeatures?.file;
  if (!file || !fs.existsSync(file)) return {};
  return JSON.parse(fs.readFileSync(file, 'utf8')).features ?? {};
}

/** The brief lists price quotes as a feature (4xr). */
const quotesListed = (features, live) => live.some((p) =>
  list(features[p]).some((x) => /quot/i.test(x)));

// who the site is written for (4zd): the signed brief's, else, for our
// own site, the lines filed from the owner's rules
const positioningOf = (order, brief) => brief?.positioning
  ?? (order.ownSite ? OWN_POSITIONING.brand : undefined);

/** What the client's profile holds for this website (4zq): every writer
 * of the site's documents is given it with the signed facts. */
function profileOf(order) {
  const g = marketingDossierFor(dossierOfOrder(order),
    { product: order.product, every: !order.product, task: 'build',
      room: PROFILE_ROOM });
  return g.facts.length ? { clientProfile: g.facts.map((f) =>
    `${f.area}${f.product ? ` (${f.product})` : ''}: ${f.say}`),
  ...(g.left.length ? { clientProfileLeftOut: g.left } : {}) } : {};
}

export function factsOf(order) {
  // what the client removed is not read from the older intake or brief
  return withoutGone(dossierOfOrder(order), signedFacts(order));
}

/** Named only when the client chose one: facts without it are two. */
const oneLanguage = (order) => {
  const said = answeredLanguages(order);
  return said.length === 1 ? { languages: said } : {};
};

function signedFacts(order) {
  const intake = intakeFile(order);
  const brief = docFrom(order, 'client-brief')?.body ?? null;
  const concept = conceptOf(order);
  const suite = suiteRecordOf(order);
  const goal = brief?.goalTargetCeilingLeadDefinition ?? {};
  const notLive = [...list(suite?.next), ...list(suite?.coming)];
  const now = currentWords(brief, val(intake, 'offer'), { notLive });
  const positioning = positioningOf(order, brief);
  const src = sourced(order, intake, brief, list(suite?.live), concept);
  return { ...src, ...oneLanguage(order),
    // parts of a product that exist only as example pages (5cb)
    ...(order.unbuilt ? { unbuilt: order.unbuilt } : {}),
    ...(order.productFacts ? { productFacts: order.productFacts } : {}),
    client: brandName(order, list(suite?.live)),
    legal: legalOf(order), versions: versionsOf(order),
    names: order.names, sector: order.sector,
    live: list(suite?.live),
    stocked: list(brief?.offerAndSalesProcess?.heroStock).length > 0,
    notLive, audience: now.audience,
    offer: brief?.offerAndSalesProcess ?? null,
    offerWords: needSentences(now.need).need,
    approvalPromise: needSentences(now.need).approval, action: val(intake,
    'action'),
    whyUs: val(intake, 'whyUs'), feel: val(intake, 'feel'),
    ...(positioning ? { positioning } : {}),
    // our own brand: its words are checked, its products told (4zf, 4zg)
    ...(order.ownSite ? { ownBrand: true, productPositioning: {
      'Insurance Brokers': OWN_POSITIONING['Insurance Brokers'],
      Marketing: OWN_POSITIONING.Marketing,
      Projects: OWN_POSITIONING.Projects } } : {}),
    language: val(intake, 'language'),
    licence: val(intake, 'licence'), domain: val(intake, 'domain'),
    ...waysFacts(order, intake),
    contact: val(intake, 'contact'), launch: val(intake, 'launch'),
    deliverables: list(intake?.deliverables?.list),
    ...profileOf(order),
    rivals: list(brief?.competitors).filter((c) => c.kind === 'direct')
      .flatMap((c) => String(c.name).replace(/\(.*?\)/g, '').split(','))
      .map((n) => n.trim()).filter(Boolean),
    forbidden: list(brief?.brandAndAssets?.forbiddenClaims),
    restrictions: list(brief?.constraintsAndPermits?.claimsRestrictions),
    baseline: list(brief?.baseline?.numbers),
    quotes: quotesListed(featuresOf(order), list(suite?.live)),
    features: featuresOf(order),
    sourced: mentionedIn(sourceText(order)),
    lead: goal.leadDefinition?.counts ?? '',
    metric: goal.metric ?? '', targetValue: goal.targetValue ?? null,
    // movement is for the design, not for the words
    amendments: list(order.amendments).filter((a) => !a.changes?.every((c) =>
      c.kind === 'opening')).map((a) => a.said),
    host: hostOf(order),
    concept: concept ? { id: concept.id,
      headline: headlineOf(withWording(concept, order)),
      message: concept.message, leadBelief: concept.leadBelief,
      centralIdea: concept.centralIdea, layout: list(concept.layout),
      motion: concept.motion, sectorPattern: concept.sectorPattern,
      lookAndFeel: concept.lookAndFeel } : null };
}

/** An Arabic-only site publishes no notice: the client sends the text. */
const arabicAsks = (f) => (wants(f, 'en') ? [] : f.pages
  .filter((p) => LEGAL.test(p) && !f.legal?.[slugOf(p).slice(1)]?.ar)
  .map((p) => `site-facts: send the Arabic text of the ${p} page`));

/** Why the facts cannot carry the documents; [] when they can. */
export function factsProblems(f) {
  const out = [];
  out.push(...list(f.host?.problems), ...list(f.conflicts), ...list(f.products)
    .filter((p) => !p.kind).map((p) => `site-source: no signed document `
      + `states the action of ${p.name}`));
  if (f.pages.length === 0) out.push('site-facts: no confirmed pages');
  if (!f.concept) out.push('site-facts: no picked concept');
  if (f.stocked && f.live.length === 0) out.push('site-facts: no live product');
  if (!f.action) out.push('site-facts: the brief holds no action');
  out.push(...arabicAsks(f));
  // the client's legal text has its own, higher bound
  // the profile is chosen to its own room, and says what it left out
  const { legal: _own, clientProfile: _held, ...said } = f;
  out.push(...overLong(said, 'site-facts'));
  return out;
}
