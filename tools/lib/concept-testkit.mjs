// Kit for the tests of `make website-concept` (LEDGER 4lc, 4ld): a
// fictional council run for our own site's order, the document its
// creative director's team submits, and scripted answers for the blind
// bench and the director's review. Nothing here is paid.
import { JUDGE_SYSTEM } from './bar-judge.mjs';
import { had } from './had-testkit.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { session } from './make-testkit.mjs';
import { MODEL } from './concept-bench.mjs';
import { gatedCommand } from './usage.mjs';
import './open-hold-for-tests.mjs';
import { barAnswer, barLines, withSector } from './sector-bar-testkit.mjs';

const SUITE = { live: ['Marketing', 'Insurance Brokers'],
  coming: ['Projects', 'Legal', 'F&B', 'Event Management',
    'Facilities Management', 'Factories'],
  how: 'Both live products by name, then the six coming ones in a row.' };

const WORDS = ['velvet harbour', 'copper ledger', 'quiet orchard',
  'lantern atlas', 'granite meadow', 'saffron compass'];

/** One council draft: its own words, the kept logo and brand colour. */
function draft(n, drafter) {
  const w = WORDS[n - 1];
  return { id: `${drafter}-${n}`, drafter,
    headline: `Software for ${w} businesses`,
    message: `One platform that runs sales, service and operations for `
      + `${w} businesses, built around idea number ${n}.`,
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
  const seats = [['m-one', 'anthropic', 'claude-opus-5-6'],
    ['m-two', 'anthropic', 'claude-sonnet-5-6'],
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

const WORLDS = ['photography', 'illustration', 'type-led', '3d',
  'motion-led'];
const STRUCTS = ['single-screen', 'long-scroll-story', 'split-screen',
  'horizontal-gallery', 'product-tour'];
const HEROES = ['photograph', 'illustration', 'headline-only', '3d-object',
  'looping-motion'];
const FAMILIES = ['warm', 'cool', 'mono', 'dark-neon', 'earthy'];

/** The `distinct` record of the concept at `i` of the five: every field
 * of it differs from the other four (LEDGER 4rf). */
export const distinctOf = (c, i) => ({
  name: ['Velvet gate', 'Copper ledger', 'Quiet orchard', 'Lantern atlas',
    'Granite meadow'][i],
  idea: ['a doorway that opens as the visitor scrolls',
    'one ledger line that grows into the whole suite',
    'an orchard where each product ripens on its own branch',
    'a night map lit by every product in use',
    'a quarry carved into one clear block of proof'][i],
  story: ['arrive, step inside, meet the suite room by room',
    'start with one figure, follow the money to every module',
    'plant a seed, watch the seasons turn, harvest results',
    'fly over the region at dusk, land on a single street',
    'cut the stone, polish each face, hold the finished block'][i],
  structure: STRUCTS[i], visualWorld: WORLDS[i], heroDevice: HEROES[i],
  paletteFamily: FAMILIES[i], differsFrom: `Unlike the other four it is `
  + `built on ${WORDS[i]}, ${WORLDS[i]} and ${STRUCTS[i]}` });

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
  landingConcepts: [corrected(kept[0]), ...kept.slice(1), ...extra]
    .map((c) => ({ ...c, elementFamily: 'buttons', elementMood: 'calm' }))
    .map((c, i) => (i < 5 ? { ...c, distinct: distinctOf(c, i) } : c))
    .map((c) => ({ ...c, ...barLines(withSector(order)) })),
  conceptComments: [],
  conceptReview: { job: 'agency-only', bench,
    distinct: bench.replace('-bench.json', '-distinct.json') } };
  return { as: 'for-review', document: { body: change(body),
    envelope: { artifact: 'website-concept', client: order.client,
      version: 1, date: new Date().toISOString().slice(0, 10),
      author: 'creative-director', status: 'in-review',
      openItems: [], handOff: [],
      builtFrom: [{ artifact: 'client-brief', version: 1 },
        { artifact: 'assessment-website', version: 1 }], reviews: [] } } };
}

/** The wire's five directions, as a model would answer the create pass:
 * the council run's own concepts, in the directions' shape. */
export function wireFive(run = councilRun()) {
  return run.picks.map((p) => ({ headline: p.draft.headline,
    lead: p.draft.message, idea: p.draft.centralIdea,
    buttons: ['Book a demo', 'See the suite'], proof: 'Two live products.',
    heroVisual: p.draft.heroTreatment, layout: p.draft.layout,
    differsFrom: 'Its own world.' }));
}

/** The bar test's answers for the wire: a fresh set of three, and a
 * judge that ranks ours first unless `lost` rounds are still to lose. */
function wireAnswer(task, o) {
  if (task.startsWith('[THE CLIENT IN THEIR OWN WORDS')) {
    o.created.push(task);
    return JSON.stringify({ concepts: o.five() });
  }
  if (task.startsWith('Apply every rule')) {
    o.edited.push(task);
    const m = /\[CONCEPTS to edit\]\n([\s\S]*)\n\[END CONCEPTS\]/.exec(task);
    return JSON.stringify({ concepts: JSON.parse(m[1]).map((c, i) => ({
      ...c, changes: [], ...(o.narrow.includes(i + 1) ? { narrow: true,
        narrowWhy: 'a sector list' } : {}) })) });
  }
  if (task.startsWith('My website is')) {
    return [1, 2, 3].map((n) => `${n}. Operating system ${n}\nA plain `
      + 'lead\nButtons\nProof\nHero').join('\n');
  }
  const sets = task.split('## Set ').slice(1).map((x) => ({ label: x[0],
    ids: [...x.matchAll(/### ([A-Z]\d)/g)].map((m) => m[1]),
    ours: /Proof: Two live products/.test(x) }));
  const lose = o.lose > 0;
  if (lose) o.lose -= 1;
  const first = sets.find((x) => x.ours !== lose) ?? sets[0];
  const rest = sets.filter((x) => x !== first);
  const ids = [first, ...rest].flatMap((x) => x.ids);
  o.judged.push(task);
  return JSON.stringify({ setRanks: [first, ...rest].map((x) => x.label),
    conceptRanks: ids, reasons: Object.fromEntries(sets.map((x) => [
      x.label, x.ours ? 'ours reads narrow' : 'fresh reads big'])) });
}

const WIRE = new RegExp('^(\\[THE CLIENT IN THEIR OWN WORDS|Apply every '
  + 'rule|My website is|The client\'s site:)');

/** Scripted answers of the director's model: the bench scores (ours
 * ahead unless `behind`), a review with the given verdicts in turn, and
 * the wire's passes (`wire.lose` bar rounds are lost, `wire.narrow` are
 * the directions the editor marks narrow). */
export function scriptedAsk(verdicts = ['approved'], behind = false,
  wire = {}) {
  const left = [...verdicts];
  const seen = [];
  const judged = [];
  const o = { created: [], edited: [], judged: [], lose: wire.lose ?? 0,
    narrow: wire.narrow ?? [], five: wire.five ?? (() => wireFive()) };
  const ask = async ({ task, system }) => gatedCommand({ provider:
    'anthropic', model: MODEL, estimateUsd: 0.3 }, async (k) => {
    const base = { model: MODEL, costUsd: 0.01, requestId: 'r-1',
      units: { tokensIn: 5, tokensOut: 5 } };
    o.systems.push(system);
    // the seat says how it met each point the door carried (5af)
    const answered = (a) => ({ ...a, text: `${a.text}${barAnswer(k)}` });
    o.doors.push({ agent: k.agent, prefix: k.prefix, task });
    o.calls.push(/^Confirm or not\./.test(task) ? 'take'
      : /^\[THE CLIENT/.test(task) ? 'create'
      : /^Apply every/.test(task) ? 'edit' : /^My website/.test(task)
        ? 'fresh' : /^The client's site/.test(task) ? 'judge'
          : /^Ten/.test(task) ? 'bench' : /^Read the five/.test(task)
            ? 'independent' : /^\[DATA concept/.test(task) ? 'distinct'
              : 'review');
    // and confirms the narrowed concepts it then reads as the one who asked
    if (task.startsWith('Confirm or not.') && task.includes(' on site"')) {
      return answered({ ...base,
        text: '{"settled":true,"words":"they read narrowed now"}' });
    }
    // the blind judge keeps its narrowing to the end, and is upheld
    if (system === JUDGE_SYSTEM && task.startsWith('Confirm or not.')) {
      return answered({ ...base,
        text: '{"settled":false,"words":"they still read narrow"}' });
    }
    if (task.startsWith('Rule on this talk')) {
      return answered({ ...base,
        text: '{"stands":false,"words":"the concepts must be narrowed"}' });
    }
    // ruled against: the maker narrows each concept it is shown
    if (task.startsWith('The manager ruled that these concepts')) {
      const { concepts } = JSON.parse(/<data>(.*)<\/data>/s.exec(task)[1]);
      return answered({ ...base, text: JSON.stringify({ concepts: concepts
        .map((c) => ({ ...c, headline: `${c.headline} on site` })) }) });
    }
    if (task.startsWith('Say whether you have this ruling')) {
      return answered({ ...base, text: had('I have the ruling.') });
    }
    // the director takes what the editor changed
    if (task.startsWith('Confirm or not.')) {
      return answered({ ...base,
        text: '{"settled":true,"words":"taken"}' });
    }
    if (WIRE.test(task)) {
      return answered({ ...base, text: wireAnswer(task, o) });
    }
    if (task.startsWith('Read the five concepts below')) {
      o.independent.push(task);
      return answered({ ...base,
        text: `VERDICT: ${wire.independent ?? 'approved'}\nSCORE: 95/100` });
    }
    if (task.startsWith('[DATA concept X]')) {
      judged.push(task);
      return answered({ ...base,
        text: '{"difference": 9, "reason": "unlike"}' });
    }
    seen.push(task);
    if (!task.startsWith('Ten landing-page')) {
      const v = left.shift() ?? verdicts.at(-1);
      return answered({ ...base, text:
        `VERDICT: ${v}\nSCORE: 95/100\nThe five differ.` });
    }
    const rows = [...task.matchAll(/^([A-J])\. (.+)$/gm)];
    const s = Object.fromEntries(rows.map(([, l, title]) => {
      const ours = /^Software for .+ businesses$/.test(title);
      const v = ours === behind ? 3 : 9;
      return [l, { idea: v, suite: v, distinct: v, premium: v }];
    }));
    return answered({ ...base, text: JSON.stringify(s) });
  });
  o.systems = [];
  o.independent = [];
  o.doors = [];
  o.calls = [];
  return { ask, seen, judged, wire: o };
}

/** A maker's session that submits `inputs` in turn, one for each run. */
export function makerSession(call) {
  return session(async (r) => {
    const input = call();
    await r.dispatch('artifact_check', input);
    const out = (await r.dispatch('artifact_submit', input)).text;
    if (!/"ok":\s*true/.test(out)) throw new Error(`refused: ${out}`);
    r.emit({ kind: 'message', text: 'Submitted for review.' });
  });
}

export const fileText = (p) => fs.readFileSync(p, 'utf8');
export const rel = (p) => path.relative(process.cwd(), p);
