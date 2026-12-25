// Recorded stand-ins for the expansion's two kinds of call (the
// rehearsal, USD 0; LEDGER 4sm): a maker session that submits the
// picked concept filled out as a maker would, and a review that
// approves. They prove the wiring and the gates, not the writing.
import { answered } from './make-testkit.mjs';
import { cardPickOf } from './card-pick.mjs';
import { barFor } from './sector-bar.mjs';
import { reviewOf } from './make-concept.mjs';
import { figureScreens } from './concept-expand.mjs';
import { FRESH_SYSTEM } from './fresh-eyes.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';

// the review's record is checked for the director's model and a cost
import { MODEL } from './concept-bench.mjs';
const AR = 'أنظمة أعمال متكاملة لما تعملون عليه';
const END = { reason: 'finished', turns: 1, costMicros: 0,
  usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 } };

const cite = (source) => ({ source, cited: `The ${source} was read.` });

/** A scene line and every point of the order's bar, as a maker states
 * them (5af). */
function standInLines(order) {
  return { depth: 'film', scenes: [{ subject: 'The product on its own screen',
    source: 'the screens on file', camera: 'eases closer as the page '
      + 'scrolls', visitor: 'reads each screen and books a demo' }],
  barPoints: barFor(order).points.map((p) => ({ point: p.id,
    how: 'The first screen states the offer and the action.' })) };
}

/** The fields the maker writes around the card, the fixes applied. */
function written(order, c, suite) {
  // a pick made on the client's own page carries no owner fixes
  const bare = cardPickOf(order).fixes.noFigures ?? [];
  const none = bare.join(', ');
  const screens = c.screenIds.join(', ');
  const live = (suite.live ?? []).join(' and ');
  const shown = (suite.live ?? []).filter((n) => !bare.includes(n)).join(', ');
  const hero = `Real screens (${screens}) labelled ${shown}, Live, `
    + `with Book a demo; beside them ${none} by name with its Start action.`;
  const corrections = [{ field: 'heroTreatment', was: c.heroTreatment,
    now: hero, rule: `no invented figures beside ${none} (4yo)` }];
  return { ...c, headline: `${c.headline} / ${AR}`, heroTreatment: hero,
    type: { families: 'Inter Display; IBM Plex Sans Arabic',
      scale: 'Display 64 px, Arabic line height 1.4, body 18 px' },
    suite: { live: suite.live, coming: suite.coming ?? [],
      how: `${live}, each with its action.` },
    productAndWork: figureScreens(order).length > 0
      ? `The screens as filed (${screens}), ${none} among them.`
      : `The broker screens as filed; ${none} by name and action only, `
        + 'no screens are on file.',
    pagePicture: { target: 'full landing page', prompt: 'A full landing '
      + `page: header, first screen (${hero}), products, footer.` },
    angle: 'The working software shown first.',
    ...standInLines(order),
    elementFamily: 'buttons', elementMood: 'calm', corrections };
}

export function standInBody(order, concept, brand) {
  const suite = suiteRecordOf(order);
  return { theIdea: { bigIdea: concept.centralIdea,
    whyItFits: 'The owner picked this card.',
    swapTest: 'No other business could show these screens.' },
  business: { sector: 'software', software: true,
    reactionWanted: 'They book a demo.' },
  sourcesRead: ['client-brief', 'assessment-website',
    'product-screen-inventory'].map(cite), lessonsShown: [], brand,
  landingConcepts: [written(order, concept, suite)], conceptComments: [],
  cardPick: { id: cardPickOf(order).id },
  conceptReview: reviewOf(undefined, undefined, order.job) };
}

/** The maker's session: checks the document the order's facts give, as
 * the submit gate demands, then submits that exact document. */
export const standInSession = (doc) => ({ async run(r) {
  const made = doc();
  // the hand-in's own words on what it used, as the engine asks
  const dispatch = answered(r);
  const seen = (await dispatch('artifact_check', made)).text;
  r.emit({ kind: 'message', text: seen });
  const out = (await dispatch('artifact_submit', made)).text;
  r.emit({ kind: 'message', text: /"ok":\s*true/.test(out)
    ? 'Submitted for review.' : out });
  return END;
} });

/** Answers the fresh reader in its shape, then the review. */
export const standInReview = (id) => async (q) => ({ model: MODEL,
  costUsd: 0.0001, requestId: 'stand-in', units: { tokensIn: 0, tokensOut: 0 },
  // asked in a talk whether its point is met, the director says so itself
  text: String(q.task).includes('"settled"')
    ? JSON.stringify({ settled: true,
      words: 'The remade page answers my point.' })
    : q.system === FRESH_SYSTEM
    ? JSON.stringify({ [id]: { sector: 'software company',
      offer: 'a platform of systems' } })
    : 'VERDICT: approved\nSCORE: 95/100\nStand-in review.' });

/** `version`: the next one the store takes. */
export const submission = (order, concept, brand, version) => () => ({
  as: 'for-review', document: { body: standInBody(order, concept, brand),
    envelope: { artifact: 'website-concept', client: order.client,
      version, date: new Date().toISOString().slice(0, 10),
      author: 'creative-director', status: 'in-review', openItems: [],
      handOff: [], builtFrom: [
        { artifact: 'client-brief', version: 9 },
        { artifact: 'assessment-website', version: 2 }], reviews: [] } } });
