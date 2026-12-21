// The one sheet of facts every page and document of a website order is
// written from (W-SITE-DOCS), read from the order's signed documents
// only: the signed intake, the signed client brief, the suite record and
// the picked concept. Nothing here is guessed; what is absent stays so.
import fs from 'node:fs';
import { conceptOf } from './website-makers.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { currentWords } from './site-current.mjs';
import { legalOf } from './site-legal.mjs';
import { intakeFile } from './need-sources.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const val = (i, k) => i?.floor?.[k]?.value ?? '';

/** The pages the client confirmed: the first sentence of `pages`. */
export function pagesOf(intake) {
  return val(intake, 'pages').split(/\.\s|\.$/)[0]
    .split(/,| and /).map((p) => p.trim()).filter(Boolean);
}

export const slugOf = (name) => (name.toLowerCase() === 'home' ? '/'
  : `/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`);

export const LEGAL = /^(privacy|terms)/i;

function briefBody(order) {
  const rec = list(order.records).findLast((r) =>
    r.artifact === 'client-brief' && r.files?.[0]
    && fs.existsSync(r.files[0]));
  return rec ? JSON.parse(fs.readFileSync(rec.files[0], 'utf8')).body
    : null;
}

/** "English / Arabic" as the two parts. */
export function headlineOf(concept) {
  const [en, ...ar] = String(concept?.headline ?? '').split(' / ');
  return { en: en.trim(), ar: ar.join(' / ').trim() };
}

export function factsOf(order) {
  const intake = intakeFile(order);
  const brief = briefBody(order);
  const concept = conceptOf(order);
  const suite = suiteRecordOf(order);
  const goal = brief?.goalTargetCeilingLeadDefinition ?? {};
  const notLive = [...list(suite?.next), ...list(suite?.coming)];
  const now = currentWords(brief, val(intake, 'offer'), { notLive });
  return { client: order.names?.en ?? order.client, legal: legalOf(order),
    names: order.names, sector: order.sector,
    pages: pagesOf(intake), live: list(suite?.live),
    stocked: list(brief?.offerAndSalesProcess?.heroStock).length > 0,
    notLive, audience: now.audience,
    offer: brief?.offerAndSalesProcess ?? null,
    offerWords: now.need, action: val(intake, 'action'),
    whyUs: val(intake, 'whyUs'), feel: val(intake, 'feel'),
    tools: val(intake, 'tools'), language: val(intake, 'language'),
    licence: val(intake, 'licence'), domain: val(intake, 'domain'),
    enquiries: val(intake, 'enquiries'),
    contact: val(intake, 'contact'), launch: val(intake, 'launch'),
    deliverables: list(intake?.deliverables?.list),
    forbidden: list(brief?.brandAndAssets?.forbiddenClaims),
    lead: goal.leadDefinition?.counts ?? '',
    metric: goal.metric ?? '', targetValue: goal.targetValue ?? null,
    amendments: list(order.amendments).map((a) => a.said),
    concept: concept ? { id: concept.id, headline: headlineOf(concept),
      message: concept.message, leadBelief: concept.leadBelief,
      centralIdea: concept.centralIdea, layout: list(concept.layout),
      lookAndFeel: concept.lookAndFeel } : null };
}

/** Why the facts cannot carry the documents; [] when they can. */
export function factsProblems(f) {
  const out = [];
  if (f.pages.length === 0) out.push('site-facts: no confirmed pages');
  if (!f.concept) out.push('site-facts: no picked concept');
  if (f.stocked && f.live.length === 0) out.push('site-facts: no live product');
  if (!f.action) out.push('site-facts: the brief holds no action');
  return out;
}
