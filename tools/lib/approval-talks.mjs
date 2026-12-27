// The talks of an approval (org/talk-channels.json: approval-return,
// approval-consult, second-read). The seat that sends a document back,
// asks a colleague or hands a matter up is the opener; it confirms with
// its own reading, never code. What it is still not content with goes
// back to the answerer, and after three rounds to the manager above both.
import { liftSeat } from './talk-seats.mjs';
import fs from 'node:fs';
import { LATER, settle, unsettled } from './talks.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { later, sameWork } from './talk-outcome.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { otherWork } from './talk-second.mjs';
import { ruledText, sentBack } from './talk-state.mjs';
import { printsOf } from './work-print.mjs';

const ROOT = new URL('../../', import.meta.url);
let producers;
/** The agent that makes `artifact` (org/artifacts.json), or undefined. */
export function makerOf(artifact) {
  producers ??= new Map(JSON.parse(fs.readFileSync(new URL(
    'org/artifacts.json', ROOT), 'utf8')).artifacts
    .map((a) => [a.id, a.producer]));
  return producers.get(artifact);
}

/** The unfinished talks of `artifact` (its id is in each talk's id):
 * not confirmed, or ruled against and not yet acted on. */
export const heldTalks = (talks, artifact) => (talks ?? []).filter((t) =>
  unsettled(t) && t.id.split(':')[1] === artifact);

/** Those a ruling waits on: the maker has confirmed it, not acted. */
export const waiting = (run) => heldTalks(run.talks, run.artifact)
  .filter((t) => t.state === 'confirmed');

/** A seat's reasons as one line; '' where it gave none. */
export const said = (reasons) => (reasons ?? []).join('; ').trim();

/** No words are silence: the seat is asked three times in all, then the
 * talk is held. Code never gives a seat a view. */
async function spoken(ask) {
  for (let n = 0; n < 3; n += 1) {
    const got = await ask();
    if (got) return got;
  }
  return LATER;
}
const log = (t) => (t.turns ?? []).map((x) => ({ seat: x.by, kind: x.kind,
  reasons: [x.text] }));

// the seat's answer comes back parsed
const asText = (r) => (typeof r === 'string' ? r : JSON.stringify(r));
/** A seat's answer without what the code adds to it (approval-seats.mjs):
 * the two seats of a "stands" are read key by key. */
const seatsOwn = (r) => {
  if (typeof r !== 'object' || r === null) return r;
  const { costUsd: _cost, handed: _print, ...said } = r;
  return said;
};

/** What a ruling is asked about: the work, and its files where it has any,
 * so their prints are kept at the ruling. */
const materialOf = (run) => {
  const files = run.files?.() ?? [];
  const work = run.work?.() ?? run.artifact;
  return files.length ? { text: work, files } : work;
};

const specOf = (run, t, over) => ({ id: t.id, channel: t.channel,
  handedOver: t.handedOver,
  opener: t.asker, answerer: t.to, about: t.question, save: run.save,
  material: () => materialOf(run),
  read: async () => LATER, again: async () => LATER,
  rule: (now) => run.ask({ kind: 'rule', seat: now.ruler,
    artifact: run.artifact, positions: log(now) }),
  have: (who, now) => run.ask({ kind: 'have', seat: who,
    artifact: run.artifact, positions: log(now) }),
  lift: liftSeat(async (seat, task) => asText(seatsOwn(await run.ask({
    kind: 'lift', seat, artifact: run.artifact, task })))),
  ...over });

const step = async (run, t, over) => settle(run.talks, specOf(run, t, over),
  run.now);

/** The open talk of `channel` that `seat` opened, if it has one; a matter
 * handed up is the seat above's to answer and is not reused. */
export const openOf = (run, channel, seat) => heldTalks(run.talks,
  run.artifact).find((t) => t.channel === channel && t.asker === seat
  && t.state !== 'confirmed' && !t.id.includes(':up:'));

const consults = (run, seat) => run.talks.filter((t) => t.channel
  === 'approval-consult' && t.id.split(':')[1] === run.artifact
  && t.asker === seat);

/** A ruling belongs to the version it was made on: `seat`'s consults that
 * speak of the one that stands. */
const onThis = (run, seat) => consults(run, seat)
  .filter((t) => !otherWork(t, run.work?.()));

/** The rulings given on other versions, shown beside a fresh reading. */
export const earlier = (run, seat) => consults(run, seat)
  .filter((t) => t.ruler && otherWork(t, run.work?.()))
  .map((t) => ({ seat: t.ruler, kind: 'ruling on an earlier version',
    reasons: [ruledText(t)] }));

/** How many of `seat`'s consults on this version a ruling has closed. */
export const decided = (run, seat) => onThis(run, seat)
  .filter((t) => t.ruler && t.state === 'confirmed').length;

/** What a consult would only say again, or null. A matter that went up is
 * not put to the colleague again: the same words stop, new ones go up. */
export function ruledOn(run, seat, want) {
  const mine = onThis(run, seat);
  const gone = mine.find((t) => t.to === want.seat && t.ruler);
  if (!gone) {
    const open = openOf(run, 'approval-consult', seat)?.to === want.seat;
    return !open && run.asked.has(`${want.seat}\n${want.question}`)
      ? { stop: true } : null;
  }
  const had = mine.some((t) => (t.to === want.seat || t.to === gone.ruler)
    && (t.turns ?? []).some((x) => x.by === seat
      && x.text === want.question));
  return had || gone.ruler === seat ? { stop: true } : { up: gone.ruler };
}

/** Opens a talk `seat` waits on, or nothing when there is no other
 * agent to talk to. */
export async function raise(run, channel, seat, answerer, about, more) {
  if (!answerer || answerer === seat) return undefined;
  const n = run.talks.filter((t) => t.channel === channel
    && t.id.split(':')[1] === run.artifact).length + 1;
  return step(run, { id: `${channel}:${run.artifact}:${n}`, channel,
    asker: seat, to: answerer, question: about, ...more });
}

/** The piece's talks on file: only the missing confirmation is asked;
 * held, TalkHeld with the talk's own row. */
export const finishPiece = (run) => unfinished({ talks: run.talks,
  save: run.save, order: run.order, matter: run.artifact, ...run.rows,
  // a released talk goes to its maker: this look leaves that one alone
  at: run.now, of: (x) => x.id.split(':')[1] === run.artifact
    && !sentBack(x),
  rule: (x) => specOf(run, x).rule(x),
  have: (who, x) => specOf(run, x).have(who, x),
  lift: (x, work) => specOf(run, x).lift(x, work),
  material: () => materialOf(run) });

/** A ruled talk still open after its maker was asked, or nothing. */
export const leftRuled = (run) => heldTalks(run.talks, run.artifact)
  .find((x) => x.turns.some((y) => y.kind === 'ruling'));

/** The answerer's own words on what is open, when the talk waits for
 * them. */
export async function answered(run, t, words) {
  if (t?.state === 'open') await step(run, t, { again: async () => words });
}

/** The opener's own reading: settled, or back to the answerer. A third
 * unsettled reading goes on to the ruling and both sides' confirmation. */
export async function judged(run, t, v) {
  if (t?.state !== 'answered') return;
  let read = false;
  await step(run, t, { read: async () => {
    if (read) return LATER;
    read = true;
    return v;
  } });
}

const verdict = (r) => said(r?.reasons)
  && { settled: r.verdict === 'approve', words: said(r.reasons) };

/** The colleague's latest words, shown beside what else was filed. */
const heardFrom = (t, records) => (t.channel === 'approval-consult'
  ? [...records, { seat: t.to, kind: 'answer', reasons: [t.answer] }]
  : records);

/** The opener reads the work once more, with the answer before it. */
async function readingOf(run, t) {
  if (t.id.startsWith('approval-consult:') && t.id.includes(':up:')) {
    return spoken(async () => {
      const c = await run.ask({ kind: 'confirm', seat: t.asker,
        artifact: run.artifact, question: t.question, decision: t.answer });
      return c?.words?.trim() && c;
    });
  }
  return spoken(async () => verdict(await run.ask({ kind: 'review',
    seat: t.asker, artifact: run.artifact,
    positions: heardFrom(t, run.records), consults: [], closing: true })));
}

/** The opener's own reading of an open talk, asked of its seat. */
export const readOpen = async (run, t) => judged(run, t,
  await readingOf(run, t));

/** A colleague's words, asked for as long as it is silent. */
const consulted = (run, t, open) => spoken(async () => said((await run.ask(
  { kind: 'consult', seat: t.to, asker: t.asker, artifact: run.artifact,
    question: open, positions: run.records })).reasons));

const answerTo = async (run, t, open) => (t.channel === 'approval-consult'
  && !t.id.includes(':up:') ? consulted(run, t, open)
  : (await run.ask({ kind: 'answer', seat: t.to, asker: t.asker,
    artifact: run.artifact, question: open })).words);

/** An open talk is answered by its answerer's own call; a silent one
 * holds or refuses it, and nothing is written for it. */
export async function answerOpen(run, t) {
  if (t?.state !== 'open') return;
  await answered(run, t, await answerTo(run, t, t.turns.at(-1).text));
}

/** The asker's reading of the piece the maker changed. */
const changed = async (run, t) => JSON.stringify(verdict(await run.ask({
  kind: 'review', seat: t.asker, artifact: run.artifact,
  positions: [...run.records, ...log(t)], consults: [],
  closing: true })) ?? null);

const shas = (prints) => (prints ?? []).map((p) => p.sha).join();

/** A piece no maker here makes: the ruling is met by other files than those
 * ruled on, and nothing is tried or bought meanwhile. */
const handedIn = (run, t) => step(run, t, { act: async () => {
  const now = shas(printsOf({ files: run.files?.() ?? [] }));
  return now && now !== shas(run.open(t.id).prints)
    ? { event: 'A new piece was handed in.' } : LATER;
} });

/** A ruling's words go to the rework. It is acted only where the work
 * is new and the maker then says so: `confirmed`, asked three times. */
export function actOn(run, t) {
  // no maker to call here: the ruled talk is said, never left in silence
  if (!run.work) {
    if (!run.nobody) {
      throw new Error(`talk ${t.id}: ruled, and no maker or row to say so`);
    }
    return run.nobody(t);
  }
  if (run.handIn) return handedIn(run, t);
  let done = false;
  const maker = run.maker ?? t.to;
  const act = onNewWork(run.work, async (order, now) => {
    await run.rework(run.artifact, [order], t.asker);
    const got = await spoken(async () => {
      const r = await run.ask({ kind: 'answer', ruling: true, seat: maker,
        asker: t.asker, artifact: run.artifact, question: order });
      const words = String(r?.words ?? '').trim();
      return typeof r?.confirmed === 'boolean' && words
        && { confirmed: r.confirmed, words };
    });
    done = got?.confirmed === true;
    // words are filed under who said them, never under the answerer
    if (maker === t.to || !got) return got?.words ?? '';
    now.turns.push({ by: maker, kind: 'answer', text: got.words,
      at: run.now() });
    return '';
  });
  const made = Object.assign(async (order, now) => {
    const got = await act(order, now);
    // new work whose maker has not confirmed it counts as the same
    return done || got.outcome !== 'acted' ? got
      : sameWork('');
  }, { counted: true });
  // one who consulted reads the changed piece; a no leaves it unmet
  return step(run, t, { act: t.channel !== 'approval-consult' ? made
    : checked(made, (now) => askerCheck(now, () => changed(run, now), {},
      run.save)) });
}

/** A doubt or a split view handed up: the opener asks the seat above. */
export async function handUp(run, seat, up, why) {
  if (up === seat) return;
  const n = run.talks.length + 1;
  await step(run, { id: `approval-consult:${run.artifact}:up:${n}`,
    channel: 'approval-consult', asker: seat, to: up,
    question: why });
}

/** Ends every open talk of the artefact. A seat reads once for all its
 * points on the document, and each colleague's answer on its own; what it
 * is still not content with goes its rounds. */
export async function finishTalks(run) {
  const LATER_ACT = async () => later();
  const seen = new Map();
  for (const t of heldTalks(run.talks, run.artifact)) {
    const key = t.channel === 'approval-consult' ? t.id : t.asker;
    let first = true;
    if (t.state === 'confirmed') {
      await actOn(run, t);
      continue;
    }
    await step(run, t, { again: (open) => answerTo(run, t, open),
      act: LATER_ACT,
      read: async () => {
        const read = () => readingOf(run, run.open(t.id));
        if (!first) return read();
        first = false;
        if (!seen.has(key)) seen.set(key, await read());
        return seen.get(key);
      } });
    // a ruling made just now is acted on before the run ends
    const ruled = run.open(t.id);
    if (ruled.state === 'confirmed' && ruled.stands === false
      && !ruled.acted) await actOn(run, ruled);
  }
}
