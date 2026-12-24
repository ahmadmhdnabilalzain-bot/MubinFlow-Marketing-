// The gates of `make <order> website-concept` as data (am-40; LEDGER
// 4lc, 4pt): each names what it checks, the limits and lists the code
// reads (the code's own constants and the order's own fields, never a
// copy), how its refusal begins, and the function that runs it. The
// list is the step's only one: tools/lib/concept-gates.mjs runs it.
import fs from 'node:fs';
import { AMBITION_NOTE, conceptAmbitionFaults } from './ambition-gate.mjs';
import { briefItemsOf, coverageFaults } from './brief-coverage.mjs';
import { brandKept } from './brand-source.mjs';
import {
  changeListFaults, changeListOf, changeListProblems,
} from './change-list.mjs';
import { clientNoveltyFaults } from './client-novelty-gate.mjs';
import { benchProblems } from './concept-bench.mjs';
import { conceptCopyProblems } from './concept-copy.mjs';
import { cardExpandFaults, countsOf } from './concept-expand.mjs';
import { cardPickOf } from './card-pick.mjs';
import { benchOfFive } from './concept-set.mjs';
import { judgeProblems } from './concept-distinct-judge.mjs';
import {
  DISTINCT_NOTE, distinctProblems, HERO_DEVICES,
  IDEA_SAME, STRUCTURES, VISUAL_WORLDS,
} from './concept-distinct.mjs';
import { elementAskFaults, neededFields } from './concept-elements.mjs';
import {
  adjustDocProblems, adjustedIds, earlierOf, moreSetDocProblems,
} from './concept-more.mjs';
import {
  SIGNED_NOTE, signedFactsOf, signedProblems,
} from './concept-signed.mjs';
import { productsOf, wholeOfferFaults } from './concept-whole-offer.mjs';
import { patternFaults } from './fresh-eyes.mjs';
import { ownerJudges } from './judge-by.mjs';
import { liveOnly, liveOnlyFaults } from './live-only.mjs';
import {
  AA, ARABIC_LINE_MIN, designProblems,
} from './make-concept-design.mjs';
import {
  FIXED, IDEA, keptProblems, OVERLAP_FLOOR,
} from './make-concept-kept.mjs';
import { producedFaults } from './make-facts.mjs';
import { sectorBarFaults, sectorBarLists } from './sector-bar-concept.mjs';
import { intakeOf } from './order-context.mjs';
import { readText } from './read-text.mjs';
import {
  CITED, citeProblems, conceptFingerprint,
  conceptLoopProblems, conceptProblems, conceptReviewProblems,
} from './step-loop.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const approvedOf = (body) => list(body?.landingConcepts)
  .filter((c) => c.status === 'approved');

/** The distinctness gates of the five (LEDGER 4rf): each concept's
 * fields differ from every other's, from the first set's when the
 * client asked for another, and a blind judge rates each pair at the
 * bar. `read`: the reader of the judge's file. */
export function conceptDistinctFaults(order, body, read = readText) {
  // the card path keeps one concept: nothing to compare it with
  if (cardPickOf(order)) return [];
  const approved = approvedOf(body);
  const adj = adjustedIds(order);
  const fields = [...distinctProblems(approved, earlierOf(body), adj),
    ...clientNoveltyFaults(order, approved),
    ...moreSetDocProblems(order, body), ...adjustDocProblems(order, body)];
  // the judge rates the five only once their fields say they differ
  if (ownerJudges(order)) return fields;
  return fields.length > 0 ? fields : judgeProblems(
    body?.conceptReview?.distinct, read, approved,
    adj.length > 0 ? undefined : conceptFingerprint(approved), adj);
}

/** The whole-offer rule (4xr) on the order's approved concepts: all of
 * them, or only the ids `order.wholeOffer.ids` names (concepts the owner
 * kept stay as they are). The product features are the order's data. */
export function wholeOfferGate(order, body) {
  const suite = suiteRecordOf(order);
  if (!suite) return [];
  let features = {};
  try {
    features = JSON.parse(fs.readFileSync(order.productFeatures?.file,
      'utf8')).features ?? {};
  } catch { /* none recorded: the other checks still run */ }
  const ids = order.wholeOffer?.ids;
  return approvedOf(body).filter((c) => !ids || ids.includes(c.id))
    .flatMap((c) => wholeOfferFaults(c, suite, features));
}

/** Brief coverage (4xs) on every approved concept: the items the signed
 * brief lists, from the order or the suite record. */
export function coverageGate(order, body) {
  const items = briefItemsOf(order, suiteRecordOf(order));
  const only = liveOnly(suiteRecordOf(order));
  return approvedOf(body).flatMap((c) => coverageFaults(c, items,
    { liveOnly: only }));
}

/** The sector patterns (4xt): each concept names one the CD's study of
 * the client's sector leaders recorded on the order. */
export const patternGate = (order, body) => approvedOf(body).flatMap(
  (c) => patternFaults(c, order.sectorPatterns?.names ?? []));

/** Live products only (4ya): no roadmap or coming-soon line when the
 * order's suite record holds nothing but live products. */
export const liveOnlyGate = (order, body) => approvedOf(body).flatMap(
  (c) => liveOnlyFaults(c, suiteRecordOf(order)));

const pct = (n) => `${Math.round(n * 100)}%`;
const facts = (order) => { try { return signedFactsOf(order); } catch {
  return {}; } };

/** Every gate of the step, in the order `make` tells its faults. ctx:
 * { m, order, body, kept }. */
export const CONCEPT_GATES = [
  { id: 'kept-idea', ledger: '4lc, 4qh', by: 'code',
    checks: 'Every concept of the council is present. Its idea fields '
      + 'stay the council\'s (wording may be tightened: of the content '
      + 'words of the shorter text, the other must hold the floor share; '
      + 'a concept marked `narrow` is exempt). Its fixed fields and '
      + 'palette are exactly as given. Any other field that differs '
      + 'from the council\'s is listed in that concept\'s `corrections` '
      + 'with all four keys, on rejected concepts too.',
    limits: { 'idea fields': IDEA, 'word-overlap floor': pct(OVERLAP_FLOOR),
      'fixed fields': [...FIXED, 'palette'],
      'corrections keys': ['field', 'was', 'now', 'rule'] },
    refusals: ['concept <id>: <field> is not the council\'s idea (shares '
      + `N% of its words, ${pct(OVERLAP_FLOOR)} is the floor)`,
    'concept <id>: <field> is not the council\'s; it is kept as given',
    'concept <id>: <field> differs from the council\'s and is not '
      + 'listed in `corrections` (field, was, now, rule)',
    'concept <id>: corrections[i] has no <key>',
    'concept <id> is missing'],
    run: (c) => keptProblems(c.body, c.kept) },
  { id: 'card-pick', ledger: '4yg, 4yo', by: 'code',
    checks: 'Only on an order whose owner picked a card: the document '
      + 'holds that one concept and names it in `cardPick`, writes none '
      + 'of the pick\'s banned words, and puts no figure beside a product '
      + 'with no screens on file.',
    run: (c) => cardExpandFaults(c.order, c.body) },
  { id: 'change-list', ledger: '4py', by: 'code',
    checks: 'On an upgrade order: the order records a change list, and '
      + 'no item it marks removed appears anywhere in the document.',
    run: (c) => [...changeListProblems(c.order, intakeOf(c.order)),
      ...changeListFaults(c.order, JSON.stringify(c.body ?? {}), {},
        intakeOf(c.order))],
    lists: (c) => ({ 'removed items': changeListOf(c.order,
      intakeOf(c.order)).filter((x) => x.action === 'remove')
      .map((x) => x.name) }) },
  { id: 'five', ledger: '4lk', by: 'code',
    checks: 'The approved concepts are exactly the count below, each '
      + 'its own.',
    lists: (c) => ({ 'approved concepts': countsOf(c.order).approved }),
    run: (c) => conceptProblems(approvedOf(c.body),
      countsOf(c.order).approved) },
  { id: 'concept-set', ledger: '4le, S2, S7', by: 'code',
    checks: 'The whole set holds: at least the count below of written '
      + 'concepts (approved and rejected), each with every field; each '
      + 'approved concept carries the signed suite facts (every product '
      + 'named as the suite record has it, each live one with a Live '
      + 'mark said in `suite.how`, each coming one shown, the count of '
      + 'coming ones as signed), makes no claim of approval, and keeps '
      + 'the brand.',
    lists: (c) => {
      const suite = suiteRecordOf(c.order) ?? {};
      return { 'written concepts, at least': countsOf(c.order).written,
        'live products': suite.live, 'next': suite.next,
        'coming soon': suite.coming, 'coming count': suite.comingCount };
    },
    run: (c) => conceptLoopProblems(c.body, { whole: true,
      job: c.order.job, counts: countsOf(c.order), brand: brandKept(c.order),
      suite: suiteRecordOf(c.order) }) },
  { id: 'cites', ledger: '4lc', by: 'code',
    checks: '`sourcesRead` cites every signed input of the list below.',
    limits: { 'cited inputs': CITED },
    run: (c) => citeProblems(c.body, c.order.signed) },
  { id: 'concept-review', ledger: '4ld, 4qp', by: 'code',
    checks: '`conceptReview` is exactly as the task gives it: no person '
      + 'of ours sees or approves a concept, and there is no go yet.',
    run: (c) => conceptReviewProblems(c.body, c.order.job, true) },
  { id: 'signed-facts', ledger: 'am-19, 4mq', by: 'code',
    checks: SIGNED_NOTE,
    lists: (c) => ({ 'signed languages': list(facts(c.order).languages),
      'signed pages': list(facts(c.order).pages) }),
    refusals: ['concept <id>: layout names no language switch; the '
      + 'signed brief has <languages>'],
    run: (c) => signedProblems(c.body, c.order, suiteRecordOf(c.order)) },
  { id: 'design', ledger: 'am-23', by: 'code',
    checks: 'Every text colour is written `#RRGGBB on #RRGGBB` and '
      + 'meets the contrast below; Arabic display type has at least the '
      + 'line height below and no negative tracking.',
    limits: { 'contrast, at least': `${AA}:1`,
      'Arabic line height, at least': ARABIC_LINE_MIN },
    run: (c) => designProblems(approvedOf(c.body)) },
  { id: 'first-screen-copy', ledger: '4qm', by: 'code',
    checks: 'On our own site, each approved concept\'s headline and '
      + 'message read as a first screen: the headline has a word for '
      + 'the offer, the audience or the outcome, and the headline or '
      + 'the lead says who it is for and what they get.',
    run: (c) => conceptCopyProblems(c.body, c.order.job) },
  { id: 'bench', ledger: '4lk', by: 'code',
    applies: (o) => !cardPickOf(o),
    checks: '`conceptReview.bench` names the bench file the task gives, '
      + 'unchanged; the five are not beaten in it.',
    run: (c) => (!benchOfFive(c.order) ? []
      : benchProblems(c.body?.conceptReview?.bench, readText)) },
  { id: 'produced', ledger: '4pt', by: 'code',
    checks: 'The document agrees with the record of the client\'s '
      + 'uploads, says nothing of your tools or session, and keeps the '
      + 'brand as the order holds it.',
    run: (c) => producedFaults(c.m, c.order, c.body) },
  { id: 'ambition', ledger: '4rb', by: 'code',
    checks: AMBITION_NOTE,
    run: (c) => conceptAmbitionFaults(c.body) },
  { id: 'elements', ledger: '4rf', by: 'code',
    checks: 'Each approved concept fills every element field below.',
    lists: (c) => ({ 'element fields': neededFields(c.order) }),
    run: (c) => elementAskFaults(approvedOf(c.body), c.order) },
  { id: 'distinct', ledger: '4rf', by: 'code',
    applies: (o) => !cardPickOf(o),
    checks: DISTINCT_NOTE,
    limits: { 'visual worlds': VISUAL_WORLDS, structures: STRUCTURES,
      'hero devices': HERO_DEVICES,
      'two ideas are the same at word overlap': pct(IDEA_SAME) },
    run: (c) => conceptDistinctFaults(c.order, c.body) },
  { id: 'whole-offer', ledger: '4xr', by: 'code',
    checks: 'Each concept presents every product of the brief: the '
      + 'headline, `centralIdea` and `message` speak for the family; a '
      + 'feature of one product is said of that product by name; each '
      + 'hero note and proof line names the product it comes from; the '
      + 'first screen names every coming-soon product or shows "+N '
      + 'coming soon".',
    lists: (c) => ({ 'products of the brief': productsOf(
      suiteRecordOf(c.order)) }),
    refusals: ['concept <id>: the concept rests on one product\'s '
      + 'features (<product>); it must present the whole offer (4xr)',
    'concept <id>: a feature of <product> is claimed for the family',
    'concept <id>: a note rests on one product\'s feature (<product>) '
      + 'without naming it'],
    run: (c) => wholeOfferGate(c.order, c.body) },
  { id: 'brief-coverage', ledger: '4xs', by: 'code',
    checks: 'Every approved concept carries every item the signed brief '
      + 'lists: a priority sets emphasis, never scope.',
    lists: (c) => ({ 'brief items': briefItemsOf(c.order,
      suiteRecordOf(c.order)).map((i) => i?.name ?? i?.label ?? i) }),
    run: (c) => coverageGate(c.order, c.body) },
  { id: 'sector-pattern', ledger: '4xt', by: 'code',
    checks: 'Each approved concept\'s `sectorPattern` is, word for '
      + 'word, one of the order\'s list below; no other name passes.',
    lists: (c) => ({ 'sector patterns': list(
      c.order.sectorPatterns?.names) }),
    refusals: ['concept <id>: "<value>" is not one of the sector '
      + 'patterns: <list> (4xt)'],
    run: (c) => patternGate(c.order, c.body) },
  { id: 'sector-bar', ledger: '5af', by: 'code',
    checks: 'Each approved concept records its `depth`, one of live-3d, '
      + 'film or pre-made-3d, and states `scenes`, one per scene, each '
      + 'with its subject, its model or picture `source`, the `camera` '
      + 'path and what the `visitor` can do; and `barPoints`, one '
      + '{point, how} for every point of the sector bar listed below. '
      + 'The order\'s sector guide and any-site.md must be studied.',
    lists: (c) => sectorBarLists(c.order),
    run: (c) => sectorBarFaults(c.order, c.body) },
  { id: 'live-only', ledger: '4ya', by: 'code',
    checks: 'When the suite record holds only live products, no '
      + 'concept carries a roadmap, a "coming soon" mark or a "+N '
      + 'more" count.',
    refusals: ['concept <id>: the site shows only its live products '
      + 'and this line shows more (<line>) (4ya)'],
    run: (c) => liveOnlyGate(c.order, c.body) },
  { id: 'fresh-eyes', ledger: '4xt', by: 'host',
    checks: 'Only on an order that records what to expect: a reader who '
      + 'has not seen the brief reads each concept\'s first screen '
      + '(headline, message, hero) and must name the client\'s sector '
      + 'and offer from it alone.' },
];
