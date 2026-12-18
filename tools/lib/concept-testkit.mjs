// Kit for the tests of `make website-concept` (LEDGER 4lc, 4ld): a
// fictional council run for our own site's order, the document its
// creative director's team submits, and scripted answers for the blind
// bench and the director's review. Nothing here is paid.
import fs from 'node:fs';
import path from 'node:path';
import { session } from './make-testkit.mjs';
import { MODEL } from './concept-bench.mjs';
import { gatedCommand } from './usage.mjs';

const SUITE = { live: ['Marketing', 'Insurance Brokers'],
  coming: ['Projects Management', 'Legal', 'F&B', 'Event Management',
    'Facilities Management', 'Factories'],
  how: 'Both live products by name, then the six coming ones in a row.' };

const WORDS = ['velvet harbour', 'copper ledger', 'quiet orchard',
  'lantern atlas', 'granite meadow', 'saffron compass'];

/** One council draft: its own words, the kept logo and brand colour. */
function draft(n, drafter) {
  const w = WORDS[n - 1];
  return { id: `${drafter}-${n}`, drafter, headline: `The ${w} way`,
    message: `Every page is built around the ${w} idea number ${n}.`,
    leadBelief: `A reader trusts what the ${w} shows plainly.`,
    centralIdea: `The ${w} organises the page: ${w} first, then proof.`,
    layout: [`Header ${w}, language switch`, `Hero ${w}`,
      `Products ${n}`, `Close ${w}`],
    palette: ['C9A227', '10151C', `${n}${n}55AA`.slice(0, 6)],
    lookAndFeel: `Calm ${w} look with generous space.`,
    type: { families: `Family ${n}`, scale: `Scale ${n}` },
    heroTreatment: `Hero shows the ${w} with one clear action.`,
    suite: { ...SUITE, how: `${SUITE.how} (${w})` },
    productAndWork: `Product screen ${n} and the ${w} work.`,
    motion: `Motion of the ${w}, still under reduced motion.`,
    statement: `S${n}`, shows: 'product', screenIds: [`screen-${n}`],
    sampleLabelled: true, pagePicturePrompt: `Landing page, ${w}, 1440 px.`,
    logo: 'logo.svg', cites: [] };
}

/** An accepted council run: six drafts, five picked, three seats. */
export function councilRun() {
  const seats = [['m-one', 'anthropic', 'claude-opus-5-5'],
    ['m-two', 'anthropic', 'claude-sonnet-5-5'],
    ['m-three', 'google', 'gemini-test']];
  const drafts = [1, 2, 3, 4, 5, 6].map((n) => draft(n, seats[n % 3][0]));
  return { job: 'INT-make-test', status: 'accepted', coreHash: 'a'.repeat(64),
    seats: seats.map(([id, vendor, model]) => ({ id, vendor, model })),
    notes: seats.map(([id]) => ({ member: id, sector: 's',
      attractive: 'a', extraValue: 'v' })),
    drafts, picks: drafts.slice(0, 5).map((d, i) => ({ draft: d,
      backers: [seats[(i + 2) % 3][0]] })), elapsedMs: 100_000,
    costUsd: 1 };
}

/** A concept as a maker corrects it: one changed field, listed in
 * `corrections`. The store's schema must keep that list (am-14): a
 * schema that strips it makes the flow refuse the change. */
const corrected = (c) => ({ ...c, heroTreatment: `${c.heroTreatment} `
  + 'Book a demo is the only action.', corrections: [{ field:
  'heroTreatment', was: c.heroTreatment, now: 'one action only',
  rule: 'no action the brief does not hold' }] });

/** The document a maker submits: the council's concepts as `kept`, and
 * the further rejected ones; `change(body)` plants a fault. */
export function conceptInput(order, kept, bench, change = (b) => b) {
  const extra = [7, 8].map((n) => ({ ...kept[5], id: `direction-${n}`,
    headline: `Another way ${n}`, centralIdea: `Other idea ${n} alone`,
    message: `Other message ${n} entirely`, heroTreatment: `Hero ${n} x`,
    leadBelief: `Other belief ${n} wholly`,
    layout: [`a${n}`, `b${n}`, `c${n}`], rejectedWhy: 'Too like a brochure.',
    status: 'rejected', fit: 'not fit' }));
  const cite = (source) => ({ source, cited: `The ${source} was read.` });
  const body = { theIdea: { bigIdea: 'One suite, shown plainly.',
    whyItFits: 'The owner wants the suite seen whole.',
    swapTest: 'No other business could carry this page.' },
  business: { sector: 'software', software: true,
    reactionWanted: 'They book a demo.' },
  sourcesRead: ['client-brief', 'assessment-website',
    'product-screen-inventory'].map(cite), lessonsShown: [],
  brand: { logo: 'logo.svg', files: ['logo.svg'],
    colours: ['C9A227', '10151C'] },
  landingConcepts: [corrected(kept[0]), ...kept.slice(1), ...extra],
  conceptComments: [],
  conceptReview: { job: 'agency-only', awaitingGo: true, bench } };
  return { as: 'for-review', document: { body: change(body),
    envelope: { artifact: 'website-concept', client: order.client,
      version: 1, date: new Date().toISOString().slice(0, 10),
      author: 'creative-director', status: 'in-review',
      openItems: [], handOff: [],
      builtFrom: [{ artifact: 'client-brief', version: 1 },
        { artifact: 'assessment-website', version: 1 }], reviews: [] } } };
}

/** Scripted answers of the director's model: the bench scores (ours
 * ahead unless `behind`) and a review with the given verdicts in turn. */
export function scriptedAsk(verdicts = ['approved'], behind = false) {
  const left = [...verdicts];
  const seen = [];
  const ask = async ({ task }) => gatedCommand({ provider: 'anthropic',
    model: MODEL, estimateUsd: 0.3 }, async () => {
    seen.push(task);
    const base = { model: MODEL, costUsd: 0.01, requestId: 'r-1',
      units: { tokensIn: 5, tokensOut: 5 } };
    if (!task.startsWith('Ten landing-page')) {
      const v = left.shift() ?? verdicts.at(-1);
      return { ...base, text: `VERDICT: ${v}\nThe five differ.` };
    }
    const rows = [...task.matchAll(/^([A-J])\. (.+)$/gm)];
    const s = Object.fromEntries(rows.map(([, l, title]) => {
      const ours = /^The .+ way$/.test(title);
      const v = ours === behind ? 3 : 9;
      return [l, { idea: v, suite: v, distinct: v, premium: v }];
    }));
    return { ...base, text: JSON.stringify(s) };
  });
  return { ask, seen };
}

/** A maker's session that submits `inputs` in turn, one for each run. */
export function makerSession(call) {
  return session(async (r) => {
    const out = (await r.dispatch('artifact_submit', call())).text;
    if (!/"ok":\s*true/.test(out)) throw new Error(`refused: ${out}`);
    r.emit({ kind: 'message', text: 'Submitted for review.' });
  });
}

export const fileText = (p) => fs.readFileSync(p, 'utf8');
export const rel = (p) => path.relative(process.cwd(), p);
