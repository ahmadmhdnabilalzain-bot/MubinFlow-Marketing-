// Recorded stand-ins for the card path's three kinds of call (the
// rehearsal, USD 0; LEDGER 4sm: no paid call is made to prove a flow's
// wiring). The replies are canned but real in form: twelve cards from
// three writers, of which one breaks a fact gate, one a stock-look gate
// and one repeats another card; a reader that misreads one card; and a
// ranker that scores by letter. Facts are slots, so they fit any order.
import { knownScreenIds } from './card-preview.mjs';
import { withInkAndGround } from './brand-pair.mjs';
import { brandKept } from './brand-source.mjs';
import { MEND } from './card-meaning.mjs';
import { toTalk } from './had-testkit.mjs';
import { HAVE_ASK, RULE_ASK } from './talks.mjs';
import { HOLDS } from './talk-seats.mjs';
import { noes } from './talk-standin.mjs';
import { hasArabic } from './card-text-rules.mjs';
import { slotTable } from './concept-slots.mjs';
import { ruleAnswer } from './rule-read-standin.mjs';
import { contrastRatio } from './make-concept-design.mjs';

const C = (idea, firstScreen, headline, lead, look, motion, pattern) => ({
  idea, firstScreen, headline, lead, look, suits: 'live-3d',
  motion: `Arrival: nothing, ${motion} phone same. Pointer: nothing, `
    + `${motion} phone same. Hover: nothing, ${motion} phone same. `
    + `Press: nothing, ${motion} phone same.`,
  sectorPattern: pattern });
const INK = (k) => `Ink ground #${k.ink}; headline #${k.paper} on #${k.ink}`
  + `; lead #${k.mist} on #${k.ink}; action #${onGold(k)} on #${k.gold}`;

/** The action's words: the ink or the paper, whichever reads better. */
const onGold = (k) => (contrastRatio(k.ink, k.gold)
  >= contrastRatio(k.paper, k.gold) ? k.ink : k.paper);

/** The colour roles of the kept palette: darkest, lightest, a mid
 * grey and the last (accent), whatever the order's colours are. */
export function rolesOf(order) {
  // as a writer does from the sheet: one colour brings its ink and ground
  const own = brandKept(order)?.colours;
  const cs = own ? withInkAndGround(own) : ['10151C', 'F4F6F8', 'AEB7C4',
    'F7C948'];
  const by = [...cs].sort((a, b) => parseInt(a, 16) - parseInt(b, 16));
  const [ink, paper] = [by[0], by.at(-1)];
  const grey = by[Math.floor(by.length * 0.6)];
  return { ink, paper, mist: contrastRatio(grey, ink) < 4.5 ? paper : grey,
    gold: (own ?? cs).at(-1) };
}

const wordsOf = (o, n) => (o.sectorPatterns?.names ?? [])[n]
  ?? 'suite-first';

function product(o) {
  const k = INK(rolesOf(o));
  const p = (n) => `${wordsOf(o, n)}: a visitor expects it first`;
  return [
    C('Two live systems on one stage: {product:1} and {product:2}',
      'The real broker home screen fills the left two thirds in a slim '
      + 'frame; the real company overview screen overlaps from the right; '
      + 'wordmark top left, {action:primary} top right.',
      'One platform. Every system your company runs on.',
      '{product:1} and {product:2} run sales, service and approvals in '
      + 'one place, built for UAE businesses. {action:primary}.',
      `${k}; fine grain.`, 'The two screens slide together and lock.',
      p(0)),
    C('The claims desk, live: {product:1} beside {product:2}',
      'A tall client claims screen rises from the bottom edge, a '
      + 'narrow approvals card to its right, the wordmark centred above.',
      'Claims settled. Campaigns approved. One system.',
      '{product:1} and {product:2} give owners one place to follow the '
      + 'work and approve it. {action:secondary}.',
      `${k}; matt paper edges.`, 'The claims screen scrolls itself.',
      p(0)),
    C('A fleet, a policy, a post: {product:1} and {product:2} at work',
      'The real company fleet screen sits centre on a slate plinth; a '
      + 'small marketing approvals card floats at its right edge.',
      'Software that runs your whole company',
      'Systems for UAE businesses of every size: {product:1} and '
      + '{product:2}. {action:primary}.',
      `${k}; soft shadow under the plinth.`,
      'A cursor-less highlight steps along the fleet rows.', p(1)),
    C('Straight to the work: {product:2} typed into the first screen',
      'Types out the name MubinFlow - Marketing beside the broker '
      + 'screen, wordmark above.',
      'The platform for UAE business systems',
      'Built for UAE businesses: {product:1} and {product:2}.',
      `${k}.`, 'Slow fade.', p(0))];
}

function sector(o) {
  const k = INK(rolesOf(o));
  return [
    C('Sector chapters: {product:1} first, {product:2} beside it',
      'A single row of two large sector cards, each holding a real '
      + 'screen and its own {action:primary} style action below.',
      'A system for every sector you run',
      'Pick your sector: {product:1} or {product:2}, built for UAE '
      + 'owners and managers.',
      `${k}; calm hairline rules.`, 'Each card lifts as the page lands.',
      `${wordsOf(o, 1)}: sectors named before features`),
    C('The product shelf: a catalogue of two systems',
      'A shelf of two framed product cards on pale paper, a screen in '
      + 'each, a status mark {status:1} and {status:2} in the corner.',
      'Choose the system that fits your business',
      'Every system comes with its own screens and workflow: '
      + '{product:1}, {product:2}. {action:secondary}.',
      `${k}; paper tone.`, 'Cards settle onto the shelf one by one.',
      `${wordsOf(o, 2)}: a list of products with a screen each`),
    C('Proof first: real screens, as shipped, for {product:1}',
      'Three real screens in a staggered row: claims, cover, home; a '
      + 'plain caption under each; {product:2} named at the right.',
      'See the work before you read about it',
      'Real screens of {product:1} and {product:2}, for UAE business '
      + 'owners who want to see the system. {action:primary}.',
      `${k}; thin captions.`, 'The row drifts a few pixels with scroll.',
      `${wordsOf(o, 3)}: evidence first`),
    C('A Dubai skyline at dusk behind both products',
      'A glowing skyline fills the background; the screens float in '
      + 'front.',
      'Systems for UAE business, now',
      'Run your company on {product:1} and {product:2}.',
      `${k}.`, 'Gold glow pulses.', `${wordsOf(o, 0)}: expected`)];
}

function brand(o) {
  const k = INK(rolesOf(o));
  return [
    C('Calm and clear: one screen, one line, two systems',
      'The wordmark alone at top left; one real screen centred under '
      + 'a single line; two small marks for {product:1} and '
      + '{product:2} in the lower corners.',
      'A calm system for the whole company',
      'Clear in seconds: {product:1} and {product:2}, for UAE business '
      + 'owners. {action:primary}.',
      `${k}; generous space.`, 'One slow settle, nothing else moves.',
      `${wordsOf(o, 4)}: standing said plainly`),
    C('Quiet luxury: dark glass over a real screen',
      'A smoked panel sits over the lower half of the broker screen; '
      + 'the headline floats on the panel; {action:primary} at its '
      + 'right edge.',
      'Premium software for UAE company systems',
      'Built for owners who value calm: {product:1} and {product:2}.',
      `${k}; smoked glass.`, 'The panel rises with a slow ease.',
      `${wordsOf(o, 0)}: the family at once`),
    C('The offer in a breath: platform, sector, screen',
      'The headline spans the width; under it two framed screens '
      + 'side by side, one per product, each with its status {status:1} '
      + 'and {status:2}.',
      'The system for every sector, made clear',
      'See {product:1} and {product:2} at work; built in the UAE for '
      + 'UAE businesses. {action:secondary}.',
      `${k}; fine hairlines.`, 'The frames draw themselves.',
      `${wordsOf(o, 1)}: sectors named`),
    C('Calm and clear again: one screen, one line, two systems',
      'The wordmark alone at top left; one real screen centred under '
      + 'a single line; two small marks for {product:1} and '
      + '{product:2} in the lower corners.',
      'A calm system for the whole company',
      'Clear in seconds: {product:1} and {product:2}, for UAE business '
      + 'owners. {action:primary}.',
      `${k}; generous space.`, 'One slow settle, nothing else moves.',
      `${wordsOf(o, 4)}: standing said plainly`)];
}

/** A first screen that does not yet name both products is labelled. */
const fit = (cards) => cards.map((c) => (c.firstScreen.includes(
  '{product:2}') && c.firstScreen.includes('{product:1}') ? c : {
  ...c, firstScreen: `${c.firstScreen} Labelled {product:1} and `
    + '{product:2}.' }));

/** 5bk: our own site has no status slot; the stand-in drops it. */
const STATUS_SAID = new RegExp(String.raw`,? (?:each with its status )?`
  + String.raw`\{status:\d\}(?: and \{status:\d\})?`, 'g');
const unmarked = (order, cards) => (order.ownSite ? JSON.parse(
  JSON.stringify(cards).replace(STATUS_SAID, '')) : cards);

/** A client with no screen on file is promised none (4yh). */
const promised = (order, cards) => (knownScreenIds(order).length ? cards
  : JSON.parse(JSON.stringify(cards).replace(/\b([Rr])eal /g,
    (_, r) => (r === 'R' ? 'Drawn ' : 'drawn '))));

const SETS = { 'product-led': (o) => fit(product(o)),
  'sector-led': (o) => fit(sector(o)), 'brand-led': (o) => fit(brand(o)) };

/** A line of the pool's own study notes, quoted word for word. */
const STUDY = 'Business and audience: buyers of electric trucks and SUVs';

/** What each card says beside its seven fields. */
const beside = (order, cards) => cards.map((c) => ({ ...c,
  reaches: 'A real model and a directed camera, as its sector leads do.',
  studyLines: STUDY, phone: 'The same scene upright, moved by swipe.',
  carries: '3D made in advance', ...(hasArabic(order) ? {
    headlineAr: named('\u0646\u0638\u0627\u0645 '
      + '\u0648\u0627\u062d\u062f', c.headline),
    leadAr: named('\u0646\u0638\u0627\u0645 \u0644\u0643\u0644 '
      + '\u0642\u0637\u0627\u0639', c.lead) } : {}) }));

/** The Arabic names the country where its English does, as a writer's
 * would: the two are read as a pair. */
const named = (ar, en) => (/\bUAE\b/.test(en)
  ? `${ar} \u0641\u064a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a` : ar);

/** A concept carries the whole brief (4xs): an order with a third
 * live product names it in every card. */
const withThird = (order, cards) => (slotTable(order).products.length < 3
  ? cards : cards.map((c) => ({ ...c,
    firstScreen: `${c.firstScreen} {product:3} beside them, {status:3}.`,
    lead: `${c.lead} Also {product:3}.` })));

/** The shared reader's stand-in, plus one card it cannot correct: the
 * skyline one. */
function standInRead(task) {
  const got = JSON.parse(ruleAnswer(task));
  const parts = task.split(/^--- (?:draft (.+)|the draft) ---$/m).slice(1);
  (got.drafts ?? [got]).forEach((row, i) => {
    if (/skyline/i.test(parts[2 * i + 1])) row.setAside = {
      reason: 'a stock look is the whole idea' };
  });
  return JSON.stringify(got);
}

/** The ranker's yes on a card shown with its own note. */
function confirmed(task, letter) {
  const card = task.split(`\n[${letter}]\n`)[1]?.split('\n\n')[0] ?? '';
  return card.includes('\nYour note on it: ') ? { confirmation:
    { confirmed: true, words: 'The note is answered.' } } : {};
}

/** The stand-in `ask`: answers by the kind of call it is given. */
export const standInAsk = (order) => async (q) => {
  const model = q.model;
  const lens = /## Your lens: (\S+)/.exec(q.task)?.[1];
  // a dropped card's writer agrees, and the dropper has the agreement
  if (q.channel === 'cards-drop') {
    return { costUsd: 0, model, text: JSON.stringify({ agrees: true,
      confirmed: true, stands: true, words: 'The drop is right.' }) };
  }
  // a ruling on a card drops it; whoever is ruled says they have it
  const asked = `${q.system}${q.task}`;
  if (asked.includes(RULE_ASK) || asked.includes(HAVE_ASK)) return {
    costUsd: 0, model,
    text: toTalk(asked, 'The card is dropped.', false) };
  if (q.task.startsWith(HOLDS)) return { costUsd: 0, model,
    text: noes(q.task, 'This fault still stands.') };
  // a correction: the stand-in writer hands the card back as it was
  if (MEND.test(q.task)) return { costUsd: 0, model, text: JSON.stringify({
    card: JSON.parse(q.task.slice(q.task.indexOf('{'), q.task.indexOf(
      '\n\n## What to correct'))) }) };
  if (/^Rule read\./.test(q.system ?? '')) return { costUsd: 0, model,
    text: standInRead(q.task) };
  if (lens && SETS[lens]) {
    return { text: JSON.stringify({ cards: promised(order, unmarked(order,
      withThird(order, beside(order, SETS[lens](order))))) }),
    costUsd: 0, model };
  }
  if (/never heard of the/.test(q.system ?? '')) {
    const ids = [...q.task.matchAll(/^\[([^\]]+)\]$/gm)].map((m) => m[1]);
    const out = Object.fromEntries(ids.map((id) => [id,
      id === 'card-s-3' ? { sector: 'a restaurant', offer: 'meals' }
        : { sector: 'software company', offer: 'a platform of systems' }]));
    return { text: JSON.stringify(out), costUsd: 0, model };
  }
  const letters = [...q.task.matchAll(/^\[([A-Z])\]$/gm)].map((m) => m[1]);
  const scores = Object.fromEntries(letters.map((l, i) => [l, {
    reads: 5, hero: 5, whole: 5, differs: 5 - (i % 3 === 2),
    builds: 4, why: `stand-in score ${l}`, ...confirmed(q.task, l) }]));
  const pairs = letters.flatMap((b, j) => letters.slice(0, j)
    .map((a) => ({ a, b, same: false })));
  return { text: JSON.stringify({ scores, pairs }), costUsd: 0, model };
};
