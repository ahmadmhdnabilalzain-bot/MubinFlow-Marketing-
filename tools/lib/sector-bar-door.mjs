// The door of the sector bar (LEDGER 5af, 5ag): every website call that
// plans, makes or judges opens any-site.md and its sector's guide, and
// its answer says point by point how it meets them. The gateway
// (usage.mjs) asks here: a call without its order, its row or a studied
// guide is refused before anything is spent, a paid picture or film is
// refused before the concept has passed, and an answer that leaves a
// point unsaid is asked once more, then refused. Only the point numbers
// are kept in the usage line; the words are filed beside the job.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { barFor } from './sector-bar.mjs';
import { barFirst } from './sector-bar-wins.mjs';
import { MAKING_ROLES, studiesProblem, withoutHousekeeping }
  from './sector-bar-studies.mjs';
import { currentScope } from './judging-hold.mjs';

export class BarRefusal extends Error {
  constructor(m) { super(`sector bar refused: ${m}`); }
}

const store = new AsyncLocalStorage();
const list = (v) => (Array.isArray(v) ? v : []);
/** Runs that are not a client's order: the owner's lifted scopes. */
const NOT_ORDERS = ['pool-exam', 'door-ab', 'arabic-gate'];
/** Steps that make a picture or film before the concept is written:
 * the concept's own pictures, which the client picks from (4yh). */
const CONCEPT_PICTURES = /preview|card|concept/i;

/** Runs `fn` with the order its website calls are about. `read` gives
 * the order as it stands now, or null when there is none. */
export const withSectorBar = (read, fn) => store.run(read, fn);

/** The same, over an order file; a file that cannot be read gives
 * none, so a website call in it is refused. */
export const withOrderFile = (file, fn) => withSectorBar(() => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return null;
  }
}, fn);

const isWebsite = (c) => c.service === 'website'
  || list(c.services).includes('website');

/** True when this call must carry the bar: a website call of a real
 * order, one run through the flow or the engine's port, which put the
 * order in hand (`withSectorBar`). The brief and its questions come
 * before the study. A call of no order (a gateway check, an exam) has
 * no sector to open. */
export const barApplies = (c) => isWebsite(c) && !c.preBrief
  && Boolean(store.getStore()) && !NOT_ORDERS.includes(currentScope());

function barOfCall() {
  const order = store.getStore()?.();
  if (!order) throw new BarRefusal('this website call carries no order, '
    + 'so it opens no sector guide');
  const bar = barFor(order);
  if (!bar.ok) throw new BarRefusal(bar.why);
  return { order, bar };
}

const JUDGING = /(^|[-_ :])(judge|review|reviewer|sign-off)([-_ :]|$)/i;
/** The blind ranking is of several sites at once: it reads the bar but
 * answers no point; each point is answered of our site alone. */
const ranking = (c) => c.askStep === 'rank';
const judges = (c) => !ranking(c) && (c.stepKind === 'review'
  || c.askStep === 'review' || JUDGING.test(c.step ?? ''));
const makes = (c) => !judges(c) && !ranking(c)
  && MAKING_ROLES.includes(c.role);

const HOW = ['After your answer, even where you are told to answer with '
  + 'JSON or the text alone, add a block (taken off before the answer is '
  + 'read), one line for every point number, saying how this work meets '
  + 'it (or where it does not apply to this task):', '<bar>',
'any-1: how', '...', '</bar>'];
const JUDGE_HOW = ['After your answer, even where you are told to answer '
  + 'with JSON alone, add a block (taken off before the answer is read), '
  + 'one line for every point number: yes or no, and what you saw. A '
  + 'maker saying it met a point is a claim; only your own look counts. '
  + 'On a no, name the aspect it is about, one of concept, pictures, '
  + 'motion, design, build, words, sound, arabic:', '<bar>',
'any-1: yes - what you saw', 'any-2: no (motion) - what you saw', '...',
'</bar>'];

const studyText = (bar) => ['### The studies of the sector\'s sites, whole '
  + '(recipes included)', '', ...bar.studies.flatMap((s) =>
  [`#### From ${s.rel}`, withoutHousekeeping(s.text).trim(), ''])];

/** The text a website seat receives: the guides, whole, the studies for
 * a making seat, and how to say what was met. */
export function barBlock(bar, { judging = false, rank = false,
  making = false, returns = [] } = {}) {
  const ask = judging ? 'You judge: return any work that would not reach a '
    + 'point below. ' : 'Your work must reach every point below. ';
  return [`## The sector bar of this order: ${bar.row.id}`
    + (bar.row.how === 'nearest' ? ' (the nearest row)' : ''), '',
  `${ask}Study, never copy: no scene, text or layout of any site.`, '',
  ...(returns.length ? ['### The last comparison sent these back to you',
    ...returns.map((r) => `- ${r.why}`), ''] : []),
  ...bar.guides.flatMap((g) => [`### From ${g.rel}`, g.text.trim(), '']),
  ...(making ? studyText(bar) : []),
  '### The points, by number',
  ...bar.points.map((p) => `- ${p.id}: ${p.text}`), '',
  ...(rank ? [] : judging ? JUDGE_HOW : HOW)].join('\n');
}

const TAG = /\n?\s*<bar>([\s\S]*?)<\/bar>\s*/g;
const textHolder = (a) => (typeof a?.text === 'string' ? a
  : typeof a?.answer?.text === 'string' ? a.answer : null);

/** Takes the block off the answer: { id: how }. */
export function takeBar(a) {
  const at = textHolder(a);
  if (!at) return {};
  const said = [...at.text.matchAll(TAG)].map((m) => m[1]).join('\n');
  if (said) at.text = at.text.replace(TAG, '\n').trim();
  return Object.fromEntries(said.split('\n').map((l) =>
    /^\W*([a-z0-9-]+-\d+)\s*:\s*(.{8,})$/i.exec(l.trim()))
    .filter(Boolean).map((m) => [m[1], m[2].trim()]));
}

/** An agent's session with the block taken off its messages and kept in
 * `said`: its run returns no text of its own. */
export function barless(session, said) {
  return { run: (r) => session.run({ ...r, emit: (e) => {
    if (e.kind !== 'message') return r.emit(e);
    const at = { text: e.text };
    const got = takeBar(at);
    said.push(...Object.entries(got).map(([k, v]) => `${k}: ${v}`));
    return at.text === '' ? undefined : r.emit({ ...e, text: at.text });
  } }) };
}

/** The points the answer leaves unsaid. */
export const unsaid = (bar, said) => bar.points.map((p) => p.id)
  .filter((id) => !said[id]);

const VERDICT = /^(yes|no)\b\s*(?:\(([a-z]+)\))?\s*[-:\u2013]\s*(.{8,})$/i;

/** A judge's lines as yes or no with what was seen: { id: { yes,
 * aspect, saw } }. A line with neither is no answer. */
export function judged(said) {
  return Object.fromEntries(Object.entries(said).map(([id, how]) =>
    [id, VERDICT.exec(how)]).filter(([, m]) => m).map(([id, m]) =>
    [id, { yes: m[1].toLowerCase() === 'yes',
      aspect: m[2]?.toLowerCase(), saw: m[3].trim() }]));
}

function file(dir, step, row, said) {
  if (!dir) return;
  const f = path.join(dir, 'sector-bar.jsonl');
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(f, `${JSON.stringify({ at: new Date().toISOString(),
    step, row: row.id, how: row.how, points: said })}\n`);
}

function agentTake(a, bar, step, dir) {
  const said = takeBar({ text: `<bar>\n${a.barSaid}\n</bar>` });
  file(dir, step, bar.row, said);
  return { answer: a, met: { row: bar.row.id, how: bar.row.how,
    points: Object.keys(said), unsaid: unsaid(bar, said) } };
}

/** For a paid seat call. Null when the call needs no bar; else
 * { into(k), take(a, again, dir) }. Throws the refusal. */
export function barDoor(c) {
  if (!barApplies(c)) return null;
  const { order, bar } = barOfCall();
  const judging = judges(c);
  const making = makes(c);
  const lacking = making && studiesProblem(bar);
  if (lacking) throw new BarRefusal(lacking);
  const block = barBlock(bar, { judging, making, rank: ranking(c),
    returns: list(order.barReturns).filter((r) => r.seat === c.role) });
  return {
    into: (k) => ({ ...barFirst(k, block), bar: { ...bar, judging } }),
    /** Reads what the answer said; asks once more when a point is
     * missing. Returns the answer and the points met. */
    take: (a, again, dir) => (ranking(c) ? { answer: a, met: { row:
      bar.row.id, how: bar.row.how, points: [] } }
      : readAnswer({ a, again, dir, c, bar, judging })),
  };
}

const answered = (said, judging) => (judging ? judged(said) : said);

async function readAnswer({ a, again, dir, c, bar, judging }) {
  // an agent run is never run twice: it has already filed its work,
  // so what it left unsaid is recorded (its document is gated)
  if (a.barSaid !== undefined) return agentTake(a, bar, c.step, dir);
  let got = a;
  let said = answered(takeBar(got), judging);
  if (unsaid(bar, said).length > 0) {
    const b = await again();
    const costs = [got.costUsd, b.costUsd];
    got = { ...b, costUsd: costs.every(Number.isFinite)
      ? costs[0] + costs[1] : null };
    said = answered(takeBar(got), judging);
  }
  const left = unsaid(bar, said);
  if (left.length > 0) throw new BarRefusal('the answer does not say '
    + `how it meets: ${left.join(', ')}`);
  file(dir, c.step, bar.row, said);
  const no = judging ? Object.keys(said).filter((id) => !said[id].yes) : [];
  if (judging) got.barAnswers = said;
  return { answer: got, met: { row: bar.row.id, how: bar.row.how,
    points: Object.keys(said), ...(no.length ? { no } : {}) } };
}

/** For a paid HTTP call (a picture, a film): the guides must stand and
 * the concept must have passed. Throws the refusal. */
export function barHttp(c, provider) {
  if (!barApplies(c)) return;
  const { order } = barOfCall();
  if (provider !== 'fal' || CONCEPT_PICTURES.test(c.step ?? '')) return;
  if (!list(order.signed).includes('website-concept')) {
    throw new BarRefusal('no media is made before the concept has passed');
  }
}
