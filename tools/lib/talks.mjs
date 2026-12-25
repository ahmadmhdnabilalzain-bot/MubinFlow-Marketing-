// The talks of the tools road, by the one rule of the app (engine
// talks.ts). A record keeps its talks in `talks`; while one is not
// confirmed the step is not done and nothing of it is delivered.
//
// A channel is a few lines: `settle(record.talks ??= [], { id, channel,
// opener, answerer, about, answer, read, again, rule, have, save })`.
// Every function is the seat's own call; nothing is confirmed in its
// place.
//   read(talk, answer)  the opener, shown the answer: { settled, words }
//   again(words, talk)  the answerer answers what is still open, in words;
//                       { event: 'fact' } where it only handed work over,
//                       { event, words } where a fact came up on the way
//   rule(talk)          the manager above both, after three rounds
//   have(who, talk)     each side, shown the ruling, confirms having it
//   spent               the caller's tries are spent: the ruling is due now
// Every turn is on file as it happens: written whole to a file beside and
// renamed over (`keepJson`), read back by `readKept`, so a run that dies
// goes on from the last turn. `work()`, where given, is filed with the
// turn: what the caller must have to go on.
//
// The engine is TypeScript: the tool that runs this loads tsx at its own
// entry, never here (tools/web-imports.test.mjs).
//
// A seat that has not acted yet answers LATER (null): the talk is kept
// as it stands, holding the work, and a later run goes on. Where the
// answer is itself a later act, `answer` is left out.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const ORG = new URL('../../org/org.json', import.meta.url);
export const onRoster = (id) => JSON.parse(fs.readFileSync(ORG, 'utf8'))
  .agents.some((a) => a.id === id);

let loaded;
export const talkRules = () => (loaded ??= Promise.all([
  import('../../packages/engine/src/marketing/talks.ts'),
  import('../../packages/engine/src/marketing/talk-verdict.ts'),
]).then(([rules, verdict]) => ({ ...rules,
  marketingTalkForced: verdict.marketingTalkForced })));

/** A move not made yet. */
export const LATER = null;
/** Room for one turn of a talk, in characters. */
export const TALK_CHARS = 6000;

/** Why talks still hold the work; [] when every one is confirmed. */
export const talkProblems = (talks) => (!Array.isArray(talks)
  ? ['no talks on the record: nothing was confirmed']
  : talks.filter((t) => t.state !== 'confirmed')
    .map((t) => `talk ${t.id}: ${t.asker} with ${t.to} is ${t.state}, not `
      + 'confirmed'));

/** What `file` keeps; `empty` where there is none. A file that cannot
 * be read may hold a talk, so nothing starts over on it. */
export function readKept(file, empty) {
  if (!fs.existsSync(file)) return empty;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    throw new Error(`talk: ${file} is half written or broken (${e.message}); `
      + 'mend it by hand, nothing is started over', { cause: e });
  }
}

/** Files `value` whole: a reader meets the old file or the new one. */
export function keepJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeAtomic(file, `${JSON.stringify(value, null, 1)}\n`);
}

/** The talks filed at `file` (a list), and how they are saved. */
export function talksAt(file) {
  const talks = readKept(file, []);
  return { talks, save: () => keepJson(file, talks) };
}

const words = (v, what) => {
  if (typeof v !== 'string' || v.trim() === '') {
    throw new Error(`talk: ${what} gave no words`);
  }
  return v.trim().slice(0, TALK_CHARS);
};

const firstAnswer = (t) => t.turns.find((x) => x.kind === 'answer')?.text;

/** True where a confirmed talk was about something else: what is new
 * has not been confirmed and gets a talk of its own. A caller that only
 * takes a talk up again states neither. */
const moved = (t, spec) => t.state === 'confirmed'
  && ((spec.about !== undefined && t.question !== words(spec.about, 'about'))
    || (spec.answer !== undefined
      && firstAnswer(t) !== words(spec.answer, 'answer')));

async function opened(r, talks, spec, at) {
  const same = talks.filter((t) => t.id === spec.id
    || t.id.startsWith(`${spec.id}#`));
  const last = same.at(-1);
  if (last && !moved(last, spec)) return talks.indexOf(last);
  for (const id of [spec.opener, spec.answerer]) {
    if (!onRoster(id)) {
      throw new Error(`talk ${spec.id}: ${id} is not on the roster`);
    }
  }
  const id = last ? `${spec.id}#${same.length + 1}` : spec.id;
  // the place is taken before any await: talks opened side by side
  // would else all read the last one
  const i = talks.push(r.marketingTalkOpen({ id, client: spec.client ?? 'us',
    channel: spec.channel, opener: spec.opener, to: spec.answerer,
    question: words(spec.about, 'about'),
    ...(spec.event ? { event: spec.event } : {}),
    answered: spec.answer === undefined
      ? undefined : words(spec.answer, 'answer') }, at())) - 1;
  // opening is a move too: a run that fails here finds the talk filed
  await kept(talks, i, spec);
  return i;
}

async function kept(talks, i, spec) {
  if (spec.work) talks[i] = { ...talks[i], work: spec.work() };
  await spec.save?.();
}

/** The one next move of a talk, made by the seat it waits for; LATER
 * where that seat has not acted. */
async function move(r, t, spec, at) {
  const ruled = (t.turns ?? []).some((x) => x.kind === 'ruling');
  if (t.ruler && !ruled) {
    const rule = await spec.rule(t);
    return rule === LATER ? LATER
      : r.marketingTalkRule(t, t.ruler, words(rule, 'the ruling'), at());
  }
  const who = r.marketingTalkWaits(t)[0];
  if (t.ruler) {
    const line = await spec.have(who, t);
    return line === LATER ? LATER
      : r.marketingTalkConfirm(t, who, words(line, who), at());
  }
  if (t.state === 'open') {
    const got = await spec.again(t.turns.at(-1).text, t);
    if (got === LATER) return LATER;
    if (got?.event !== undefined && got.words === undefined) {
      return r.marketingTalkHanded(t, words(got.event, 'the fact'), at());
    }
    // a fact met on the way is filed as an event, then the seat answers
    const [on, said] = got?.event === undefined ? [t, got]
      : [r.marketingTalkEvent(t, t.to, got.event, at()), got.words];
    return r.marketingTalkAnswer(on, t.to, words(said, t.to), at());
  }
  const v = await spec.read(t, t.answer);
  if (v === LATER) return LATER;
  if (typeof v?.settled !== 'boolean') {
    throw new Error('talk: the opener did not say settled or not');
  }
  return v.settled
    ? r.marketingTalkConfirm(t, t.asker, words(v.words, t.asker), at())
    : r.marketingTalkAgain(t, t.asker, words(v.words, t.asker), at());
}

/** Runs one talk as far as its seats act, to its confirmation. It is
 * kept in `talks` after each move, so a run that fails is taken up where
 * it stopped. */
export async function settle(talks, spec,
  at = () => new Date().toISOString()) {
  const r = await talkRules();
  const i = await opened(r, talks, spec, at);
  // the caller has no try left: the manager rules now
  if (spec.spent && !talks[i].ruler && talks[i].state !== 'confirmed') {
    talks[i] = r.marketingTalkForced(talks[i]);
    await kept(talks, i, spec);
  }
  while (talks[i].state !== 'confirmed') {
    const m = await move(r, talks[i], spec, at);
    if (m === LATER) break;
    if (!m.ok) throw new Error(`talk ${spec.id}: ${m.why}`);
    talks[i] = m.talk;
    await kept(talks, i, spec);
  }
  return talks[i];
}
