// The talks of an approval (org/talk-channels.json: approval-return,
// approval-consult, second-read). The seat that sends a document back,
// asks a colleague or hands a matter up is the opener; it confirms with
// its own reading, never code. What it is still not content with goes
// back to the answerer, and after three rounds to the manager above both.
import fs from 'node:fs';
import { LATER, settle } from './talks.mjs';

const ROOT = new URL('../../', import.meta.url);
let producers;
/** The agent that makes `artifact` (org/artifacts.json), or undefined. */
export function makerOf(artifact) {
  producers ??= new Map(JSON.parse(fs.readFileSync(new URL(
    'org/artifacts.json', ROOT), 'utf8')).artifacts
    .map((a) => [a.id, a.producer]));
  return producers.get(artifact);
}

/** The unconfirmed talks of `artifact`; its id is in each talk's id. */
export const heldTalks = (talks, artifact) => (talks ?? []).filter((t) =>
  t.state !== 'confirmed' && t.id.split(':')[1] === artifact);

const said = (reasons, or) => (reasons ?? []).join('; ').trim() || or;
const log = (t) => (t.turns ?? []).map((x) => ({ seat: x.by, kind: x.kind,
  reasons: [x.text] }));

const specOf = (run, t, over) => ({ id: t.id, channel: t.channel,
  opener: t.asker, answerer: t.to, about: t.question, save: run.save,
  read: async () => LATER, again: async () => LATER,
  rule: (now) => run.ask({ kind: 'rule', seat: now.ruler,
    artifact: run.artifact, positions: log(now) }),
  have: (who, now) => run.ask({ kind: 'have', seat: who,
    artifact: run.artifact, positions: log(now) }),
  ...over });

const step = async (run, t, over) => settle(run.talks, specOf(run, t, over),
  run.now);

/** The open talk of `channel` that `seat` opened, if it has one; a matter
 * handed up is the seat above's to answer and is not reused. */
export const openOf = (run, channel, seat) => heldTalks(run.talks,
  run.artifact).find((t) => t.channel === channel && t.asker === seat
  && !t.id.includes(':up:'));

/** Opens a talk `seat` waits on, or nothing when there is no other
 * agent to talk to. */
export async function raise(run, channel, seat, answerer, about) {
  if (!answerer || answerer === seat) return undefined;
  const n = run.talks.filter((t) => t.channel === channel
    && t.id.split(':')[1] === run.artifact).length + 1;
  return step(run, { id: `${channel}:${run.artifact}:${n}`, channel,
    asker: seat, to: answerer, question: about });
}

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

const verdict = (r) => ({ settled: r.verdict === 'approve',
  words: said(r.reasons, r.verdict) });

/** The colleague's latest words, shown beside what else was filed. */
const heardFrom = (t, records) => (t.channel === 'approval-consult'
  ? [...records, { seat: t.to, kind: 'answer', reasons: [t.answer] }]
  : records);

/** The opener reads the work once more, with the answer before it. */
async function readingOf(run, t) {
  if (t.id.startsWith('approval-consult:') && t.id.includes(':up:')) {
    return run.ask({ kind: 'confirm', seat: t.asker,
      artifact: run.artifact, question: t.question, decision: t.answer });
  }
  return verdict(await run.ask({ kind: 'review', seat: t.asker,
    artifact: run.artifact, positions: heardFrom(t, run.records),
    consults: [], closing: true }));
}

/** The opener's own reading of an open talk, asked of its seat. */
export const readOpen = async (run, t) => judged(run, t,
  await readingOf(run, t));

const answerTo = async (run, t, open) => (t.channel === 'approval-consult'
  && !t.id.includes(':up:') ? said((await run.ask({ kind: 'consult',
    seat: t.to, asker: t.asker, artifact: run.artifact, question: open,
    positions: run.records })).reasons, 'no change of view')
  : (await run.ask({ kind: 'answer', seat: t.to, asker: t.asker,
    artifact: run.artifact, question: open })).words);

/** An open talk is answered by its answerer's own call; where that gives
 * no words the talk is refused, and nothing is written for it. */
export async function answerOpen(run, t) {
  if (t?.state !== 'open') return;
  await answered(run, t, await answerTo(run, t, t.turns.at(-1).text));
}

/** A doubt or a split view handed up: the opener asks the seat above. */
export async function handUp(run, seat, up, why) {
  if (up === seat) return;
  const n = run.talks.length + 1;
  await step(run, { id: `approval-consult:${run.artifact}:up:${n}`,
    channel: 'approval-consult', asker: seat, to: up,
    question: `I hand this up to you: ${why}` });
}

/** Ends every open talk of the artefact. A seat reads once for all its
 * points on the document, and each colleague's answer on its own; what it
 * is still not content with goes its rounds. */
export async function finishTalks(run) {
  const seen = new Map();
  for (const t of heldTalks(run.talks, run.artifact)) {
    const key = t.channel === 'approval-consult' ? t.id : t.asker;
    let first = true;
    await step(run, t, { again: (open) => answerTo(run, t, open),
      read: async () => {
        const read = () => readingOf(run, run.open(t.id));
        if (!first) return read();
        first = false;
        if (!seen.has(key)) seen.set(key, await read());
        return seen.get(key);
      } });
  }
}
