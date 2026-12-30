// What the gateway (usage.mjs) asks about the order of a website call
// (LEDGER 5af): a paid picture or film is refused before the concept has
// passed, and what the last comparison sent back to a seat is told to
// that seat. No guide or study page is read or carried.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import { currentScope } from './judging-hold.mjs';
import { unjudged } from './unjudged.mjs';
import { tellHeld } from './people-takes.mjs';

export class BarRefusal extends Error {
  constructor(m) { super(`sector bar refused: ${m}`); }
}

const store = new AsyncLocalStorage();
const list = (v) => (Array.isArray(v) ? v : []);
/** Runs that are not a client's order: the owner's lifted scopes. */
const MODEL_PROVIDERS = ['anthropic', 'google', 'fal', 'elevenlabs'];
const NOT_ORDERS = ['arabic-gate'];
/** Steps that make a picture or film before the concept is written:
 * the concept's own pictures, which the client picks from (4yh). */
const CONCEPT_PICTURES = /preview|card|concept/i;

/** Runs `fn` with the order its website calls are about. `read` gives
 * the order as it stands now, or null when there is none. */
export const withSectorBar = (read, fn) => store.run(read, fn);

/** The same, over an order file; a website call in it is refused when
 * the file cannot be read. */
export const withOrderFile = (file, fn) => orderFiles.run(file,
  () => withSectorBar(() => readOrderAt(file), fn));

const orderFiles = new AsyncLocalStorage();
/** The file of the order in hand, where the caller named one. */
export const orderFileInHand = () => orderFiles.getStore()
  ?? process.env.MF_ORDER_FILE;

function readOrderAt(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    throw new BarRefusal(`the order file ${file} cannot be read (${
      e.code ?? e.name})`);
  }
}

/** The order of this call: the one in hand, else a command-line
 * caller's MF_ORDER_FILE. */
export const orderInHand = () => store.getStore()?.()
  ?? (process.env.MF_ORDER_FILE
    ? readOrderAt(process.env.MF_ORDER_FILE) : null);

const isWebsite = (c) => c.service === 'website'
  || list(c.services).includes('website');

/** True for every website call but the brief's own and the owner's exam
 * scopes: the calls an order stands behind. */
export const barApplies = (c) => isWebsite(c) && !c.preBrief
  && !NOT_ORDERS.includes(currentScope());

<<<<<<< HEAD
function barOfCall(c) {
  const order = orderInHand();
  if (!order) throw new BarRefusal(`this website call (step ${c.step
    ?? 'unnamed'}, role ${c.role ?? 'unnamed'}) carries no order file, `
    + 'so it opens no sector guide: run it through withOrderFile(<the '
    + 'order.json>) or set MF_ORDER_FILE');
  const bar = barFor(order);
  if (!bar.ok) throw new BarRefusal(bar.why);
  return { order, bar };
}

const JUDGING = /(^|[-_ :])(judge|review|reviewer|sign-off)([-_ :]|$)/i;
/** The blind ranking is of several sites at once: it reads the bar but
 * answers no point; each point is answered of our site alone. */
const ranking = (c) => c.askStep === 'rank';
const judges = (c) => !ranking(c) && (c.barJudge || c.stepKind === 'review'
  || c.askStep === 'review' || JUDGING.test(c.step ?? ''));
const studies = (c) => !GUIDE_ONLY.includes(c.role);

const HOW = ['After your answer, even where you are told to answer with '
  + 'JSON or the text alone, add a block (taken off before the answer is '
  + 'read), one line for every point number, saying how this work meets '
  + 'it (or where it does not apply to this task). One line for each '
  + 'point, only the ids listed, no heading, nothing after the last point:',
'<bar>',
'any-1: how', '...', '</bar>'];
const JUDGE_HOW = ['After your answer, even where you are told to answer '
  + 'with JSON alone, add a block (taken off before the answer is read), '
  + 'one line for every point number: yes or no, and what you saw. A '
  + 'maker saying it met a point is a claim; only your own look counts. '
  + 'On a no, name the aspect it is about, one of concept, pictures, '
  + 'motion, design, build, words, sound, arabic. One line for each point, '
  + 'only the ids listed, no heading, nothing after the last point:', '<bar>',
'any-1: yes - what you saw', 'any-2: no (motion) - what you saw', '...',
'</bar>'];

const studyText = (bar) => ['### The studies of the sector\'s sites, whole '
  + '(recipes included)', '', ...bar.studies.flatMap((s) =>
  [`#### From ${s.rel}`, withoutHousekeeping(s.text).trim(), ''])];

/** The text a website seat receives: the guides, whole, the studies for
 * every seat but the account manager's, and how to say what was met. */
export function barBlock(bar, { judging = false, silent = false,
  studied = false, returns = [] } = {}) {
  const ask = judging ? 'You judge: return any work that would not reach a '
    + 'point below. ' : 'Your work must reach every point below. ';
  return [`## The sector bar of this order: ${bar.row.id}`
    + (bar.row.how === 'nearest' ? ' (the nearest row)' : ''), '',
  `${ask}Study, never copy: no scene, text or layout of any site.`, '',
  ...(returns.length ? ['### The last comparison sent these back to you',
    ...returns.map((r) => `- ${r.why}`), ''] : []),
  ...bar.guides.flatMap((g) => [`### From ${g.rel}`, g.text.trim(), '']),
  ...(studied ? studyText(bar) : []),
  '### The points, by number',
  ...bar.points.map((p) => `- ${p.id}: ${p.text}`), '',
  ...(silent ? [] : judging ? JUDGE_HOW : HOW)].join('\n');
}

const TAG = /\n?\s*<bar>([\s\S]*?)<\/bar>\s*/g;
const textHolder = (a) => (typeof a?.text === 'string' ? a
  : typeof a?.answer?.text === 'string' ? a.answer : null);

/** A line that begins with a point's id, after marks alone. */
const POINT = /^[^\p{L}\p{N}]*([a-z0-9-]+-\d+)\s*:\s*(.*)$/iu;
/** The only headings a block may stand under. */
const HEADINGS = ['points', 'bar', 'the bar'];
const heading = (l) => HEADINGS.includes(l.trim().toLowerCase()
  .replace(/\s*:$/, ''));

/** A block's points, or null where it is not the door's: one line a
 * point, each under an id that was asked for (of `ids`, where the caller
 * knows them), under one of HEADINGS at most. Any other line, and it is
 * not: nothing a seat said is taken off with the block. */
function points(block, ids) {
  const all = block.split('\n').filter((l) => l.trim());
  const got = [];
  for (const [n, line] of all.entries()) {
    const [, id, words] = /^\s/.test(line) && got.length ? []
      : POINT.exec(line) ?? [];
    if (id && (!ids || ids.includes(id))) got.push([id, words.trim()]);
    else if (n > 0 || !heading(line)) return null;
  }
  return got.length ? got : null;
}

/** Takes the door's block off the answer: { id: how }. Anything that is not
 * the door's stays with the answer, for its reader to see. */
export function takeBar(a, ids) {
  const at = textHolder(a);
  if (!at) return {};
  const said = [];
  at.text = at.text.replace(TAG, (all, block) => {
    const got = points(block, ids);
    if (!got) return all;
    said.push(...got);
    return '\n';
  }).trim();
  return Object.fromEntries(said.filter(([, words]) => words.length >= 8
    && !unjudged(words)));
}

/** The point ids a run's own messages list; none listed, none; a run that
 * carries no message of its own (undefined) is not asked to know them. */
function askedIn(r) {
  if (r.system === undefined) return undefined;
  return [r.system, r.first].filter((t) => typeof t === 'string')
    .flatMap((t) => t.split('### The points, by number\n').slice(1))
    .flatMap((part) => [...part.split('\n\n')[0]
      .matchAll(/^- ([a-z0-9-]+-\d+):/gm)].map((m) => m[1]));
}

/** An agent's session with the block taken off its messages and kept in
 * `said`: its run returns no text of its own. */
export function barless(session, said) {
  return { run: (r) => session.run({ ...r, emit: (e) => {
    if (e.kind !== 'message') return r.emit(e);
    const at = { text: e.text };
    const got = takeBar(at, askedIn(r));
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

function agentTake({ a, bar, c, dir, judging }) {
  const said = answered(takeBar({ text: `<bar>\n${a.barSaid}\n</bar>` },
    bar.points.map((p) => p.id)), judging);
  file(dir, c.step, bar.row, said);
  const no = judging ? Object.keys(said).filter((id) => !said[id].yes) : [];
  if (judging) a.barAnswers = said;
  return { answer: a, met: { row: bar.row.id, how: bar.row.how,
    points: Object.keys(said), unsaid: unsaid(bar, said),
    ...(no.length ? { no } : {}) } };
}

/** For a paid seat call. Null when the call needs no bar; else
 * { into(k), take(a, again, dir) }. Throws the refusal. */
export function barDoor(c) {
  if (!barApplies(c)) return null;
  const { order, bar } = barOfCall(c);
  const judging = judges(c);
  const studied = studies(c);
  const lacking = studied && studiesProblem(bar);
  if (lacking) throw new BarRefusal(lacking);
  // a blind ranking and a chat with the client owe no line per point
  const silent = ranking(c) || GUIDE_ONLY.includes(c.role);
  const block = barBlock(bar, { judging, studied, silent,
    returns: list(order.barReturns).filter((r) => r.seat === c.role) });
  return {
    into: (k) => ({ ...barFirst(k, block), bar: { ...bar, judging } }),
    /** Reads what the answer said; asks once more when a point is
     * missing. Returns the answer and the points met. */
    take: (a, again, dir) => (silent ? { answer: a, met: { row:
      bar.row.id, how: bar.row.how, points: [] } }
      : readAnswer({ a, again, dir, c, bar, judging })),
  };
}

const answered = (said, judging) => (judging ? judged(said) : said);

/** The refusal of an answer still short after the re-ask. On an order it
 * carries the one row that holds it: no clock, so nothing is bought again
 * until a person answers it. */
function unsaidRefusal(c, left) {
  const why = `the answer does not say how it meets: ${left.join(', ')}`;
  const e = new BarRefusal(why);
  const file = orderFileInHand();
  if (file && c.job) {
    e.held = tellHeld(path.dirname(path.resolve(file)),
      `${c.job}/bar-unsaid`, `The step ${c.step ?? 'in hand'} of job ${
        c.job} is held: asked twice, ${why}. Nothing more is bought. Answer `
      + 'this row to have the step run again.', c.job, 'quality-reviewer');
  }
  return e;
}

async function readAnswer({ a, again, dir, c, bar, judging }) {
  // an agent run is never run twice: it has already filed its work,
  // so what it left unsaid is recorded (its document is gated)
  if (a.barSaid !== undefined) {
    return agentTake({ a, bar, c, dir, judging });
||||||| merged common ancestors
function barOfCall(c) {
  const order = orderInHand();
  if (!order) throw new BarRefusal(`this website call (step ${c.step
    ?? 'unnamed'}, role ${c.role ?? 'unnamed'}) carries no order file, `
    + 'so it opens no sector guide: run it through withOrderFile(<the '
    + 'order.json>) or set MF_ORDER_FILE');
  const bar = barFor(order);
  if (!bar.ok) throw new BarRefusal(bar.why);
  return { order, bar };
}

const JUDGING = /(^|[-_ :])(judge|review|reviewer|sign-off)([-_ :]|$)/i;
/** The blind ranking is of several sites at once: it reads the bar but
 * answers no point; each point is answered of our site alone. */
const ranking = (c) => c.askStep === 'rank';
const judges = (c) => !ranking(c) && (c.barJudge || c.stepKind === 'review'
  || c.askStep === 'review' || JUDGING.test(c.step ?? ''));
const studies = (c) => !GUIDE_ONLY.includes(c.role);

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
 * every seat but the account manager's, and how to say what was met. */
export function barBlock(bar, { judging = false, silent = false,
  studied = false, returns = [] } = {}) {
  const ask = judging ? 'You judge: return any work that would not reach a '
    + 'point below. ' : 'Your work must reach every point below. ';
  return [`## The sector bar of this order: ${bar.row.id}`
    + (bar.row.how === 'nearest' ? ' (the nearest row)' : ''), '',
  `${ask}Study, never copy: no scene, text or layout of any site.`, '',
  ...(returns.length ? ['### The last comparison sent these back to you',
    ...returns.map((r) => `- ${r.why}`), ''] : []),
  ...bar.guides.flatMap((g) => [`### From ${g.rel}`, g.text.trim(), '']),
  ...(studied ? studyText(bar) : []),
  '### The points, by number',
  ...bar.points.map((p) => `- ${p.id}: ${p.text}`), '',
  ...(silent ? [] : judging ? JUDGE_HOW : HOW)].join('\n');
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

function agentTake({ a, bar, c, dir, judging }) {
  const said = answered(takeBar({ text: `<bar>\n${a.barSaid}\n</bar>` }),
    judging);
  file(dir, c.step, bar.row, said);
  const no = judging ? Object.keys(said).filter((id) => !said[id].yes) : [];
  if (judging) a.barAnswers = said;
  return { answer: a, met: { row: bar.row.id, how: bar.row.how,
    points: Object.keys(said), unsaid: unsaid(bar, said),
    ...(no.length ? { no } : {}) } };
}

/** For a paid seat call. Null when the call needs no bar; else
 * { into(k), take(a, again, dir) }. Throws the refusal. */
export function barDoor(c) {
  if (!barApplies(c)) return null;
  const { order, bar } = barOfCall(c);
  const judging = judges(c);
  const studied = studies(c);
  const lacking = studied && studiesProblem(bar);
  if (lacking) throw new BarRefusal(lacking);
  // a blind ranking and a chat with the client owe no line per point
  const silent = ranking(c) || GUIDE_ONLY.includes(c.role);
  const block = barBlock(bar, { judging, studied, silent,
    returns: list(order.barReturns).filter((r) => r.seat === c.role) });
  return {
    into: (k) => ({ ...barFirst(k, block), bar: { ...bar, judging } }),
    /** Reads what the answer said; asks once more when a point is
     * missing. Returns the answer and the points met. */
    take: (a, again, dir) => (silent ? { answer: a, met: { row:
      bar.row.id, how: bar.row.how, points: [] } }
      : readAnswer({ a, again, dir, c, bar, judging })),
  };
}

const answered = (said, judging) => (judging ? judged(said) : said);

async function readAnswer({ a, again, dir, c, bar, judging }) {
  // an agent run is never run twice: it has already filed its work,
  // so what it left unsaid is recorded (its document is gated)
  if (a.barSaid !== undefined) {
    return agentTake({ a, bar, c, dir, judging });
=======
/** Refuses a website call that has no order in hand: nothing is spent on
 * work no order stands behind. */
export function needsOrder(c) {
  if (barApplies(c) && !orderInHand()) {
    throw new BarRefusal(`this website call (step ${c.step
      ?? 'unnamed'}, role ${c.role ?? 'unnamed'}) carries no order file: `
      + 'run it through withOrderFile(<the order.json>) or set '
      + 'MF_ORDER_FILE');
>>>>>>> origin/claude/w-fourth-join
  }
<<<<<<< HEAD
  let got = a;
  const ids = bar.points.map((p) => p.id);
  let said = answered(takeBar(got, ids), judging);
  if (unsaid(bar, said).length > 0) {
    const b = await again();
    const costs = [got.costUsd, b.costUsd];
    got = { ...b, costUsd: costs.every(Number.isFinite)
      ? costs[0] + costs[1] : null };
    said = answered(takeBar(got, ids), judging);
  }
  const left = unsaid(bar, said);
  if (left.length > 0) throw unsaidRefusal(c, left);
  file(dir, c.step, bar.row, said);
  const no = judging ? Object.keys(said).filter((id) => !said[id].yes) : [];
  if (judging) got.barAnswers = said;
  return { answer: got, met: { row: bar.row.id, how: bar.row.how,
    points: Object.keys(said), ...(no.length ? { no } : {}) } };
||||||| merged common ancestors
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
=======
>>>>>>> origin/claude/w-fourth-join
}

/** What the last comparison sent back to this seat, or ''. */
export function returnsNote(c) {
  if (!barApplies(c)) return '';
  const own = list(orderInHand()?.barReturns)
    .filter((r) => r.seat === c.role);
  return own.length ? ['## The last comparison sent these back to you',
    ...own.map((r) => `- ${r.why}`)].join('\n') : '';
}

/** For a paid HTTP call (a picture, a film): the order must be in hand
 * and the concept must have passed. Throws the refusal. */
export function barHttp(c, provider) {
  // a rented machine sends no work to a model
  if (!MODEL_PROVIDERS.includes(provider) || !barApplies(c)) return;
  needsOrder(c);
  const order = orderInHand();
  if (provider !== 'fal' || CONCEPT_PICTURES.test(c.step ?? '')) return;
  if (!list(order.signed).includes('website-concept')) {
    throw new BarRefusal('no media is made before the concept has passed');
  }
}
