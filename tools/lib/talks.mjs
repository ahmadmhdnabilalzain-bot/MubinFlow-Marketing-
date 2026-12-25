// The talks of the tools road, by the one rule of the app (engine
// talks.ts). A record keeps its talks in `talks`; while one is not
// confirmed the step is not done and nothing of it is delivered.
//
// A channel is a few lines: `settle(record.talks ??= [], { id, channel,
// opener, answerer, about, answer | handed, read, again, rule, have, save })`;
// `answer` is the answerer's own words, `handed` what the code states it did.
// Every function is the seat's own call; nothing is confirmed in its
// place.
//   read(talk, answer)  the opener, shown the answer: { settled, words }
//   again(words, talk)  the answerer answers what is still open: its own
//                       words, or { event, words? } where it handed work over
//   rule(talk)          the manager above both, after three rounds
//   have(who, talk)     each side, shown the ruling, confirms having it:
//                       { confirmed, words } (HAVE_ASK); only a yes counts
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
const waits = (t) => t.state === 'confirmed' && t.stands === false
  && !t.acted;

export const talkProblems = (talks) => (!Array.isArray(talks)
  ? ['no talks on the record: nothing was confirmed']
  : talks.filter((t) => t.state !== 'confirmed' || waits(t))
    .map((t) => `talk ${t.id}: ${t.asker} with ${t.to} is ${waits(t)
      ? 'ruled and not acted on' : `${t.state}, not confirmed`}`));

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

/** What every seat shown a ruling is asked, after the ruling. */
export const HAVE_ASK = 'Reply with one JSON object only: {"confirmed": '
  + 'true or false, "words": "one line in your own words: what you now do, '
  + 'or why you do not confirm"}.';
const HAVE_AGAIN = 'The ruling is final. What is asked is your '
  + 'confirmation that you have it.';

/** What the manager above both is asked, after what was said. */
export const RULE_ASK = 'Reply with one JSON object only: {"stands": true or '
  + 'false, "words": "your ruling; where it does not stand, what the maker '
  + 'must now do"}. stands true: the work goes on as it is. stands false: the '
  + 'maker does what you say before anything goes on or is paid.';
const RULE_AGAIN = 'No ruling was read: say in the shape asked whether the '
  + 'work stands.';

/** The ruling as the seat gave it, text or object; null without a flag. */
export function ruleOf(reply) {
  let o = reply;
  if (typeof reply === 'string') {
    try { o = JSON.parse(/\{[\s\S]*\}/.exec(reply)[0]); } catch {
      return null;
    }
  }
  const said = typeof o?.words === 'string' ? o.words.trim() : '';
  return typeof o?.stands === 'boolean' && said
    ? { stands: o.stands, words: said } : null;
}

/** A side's reply to a ruling, as its seat gave it: text or the object
 * read from it. Without the flag it is words that confirm nothing. */
export function haveOf(reply) {
  let o = reply;
  if (typeof reply === 'string') {
    try { o = JSON.parse(/\{[\s\S]*\}/.exec(reply)[0]); } catch {
      return { confirmed: false, words: reply.trim() };
    }
  }
  return { confirmed: o?.confirmed === true,
    words: typeof o?.words === 'string' ? o.words.trim() : '' };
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
      && firstAnswer(t) !== words(spec.answer, 'answer'))
    || (spec.handed !== undefined && !t.turns.some((x) => x.kind === 'event'
      && x.text === words(spec.handed, 'the event'))));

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
      ? undefined : words(spec.answer, spec.answerer) }, at())) - 1;
  // work handed over as it opens: a new version may be handed over later
  const given = [spec.answer, spec.handed, spec.fact]
    .some((x) => x !== undefined);
  if (given || spec.event === 'opener' || spec.handedOver) {
    talks[i] = { ...talks[i], handed: true };
  }
  if (spec.handed !== undefined) talks[i] = handedOn(r, talks[i], spec, at);
  if (spec.fact) {
    talks[i] = r.marketingTalkEvent(talks[i], spec.answerer, spec.fact, at());
  }
  // opening is a move too: a run that fails here finds the talk filed
  await kept(talks, i, spec);
  return i;
}

/** Work handed over as the talk opens: an event line, nobody's speech.
 * An open talk then stands to be confirmed. */
function handedOn(r, t, spec, at) {
  const fact = words(spec.handed, 'the fact');
  return t.state === 'open' ? r.marketingTalkHanded(t, fact, at()).talk
    : r.marketingTalkEvent(t, t.to, fact, at());
}

async function kept(talks, i, spec) {
  if (spec.work) talks[i] = { ...talks[i], work: spec.work() };
  await spec.save?.();
}

/** One side's word on the ruling, asked once more where it is not a
 * yes. A no is kept as its turn, and the talk goes on holding (`held`). */
async function confirmHad(r, t, spec, at) {
  const who = r.marketingTalkWaits(t)[0];
  let now = t;
  let shown = t;
  for (let n = 0; n < 2; n += 1) {
    const reply = await spec.have(who, shown);
    if (reply === LATER) break;
    const h = haveOf(reply);
    if (h.confirmed && h.words) {
      return r.marketingTalkConfirm(now, who, words(h.words, who), at());
    }
    if (h.words) {
      const no = r.marketingTalkRefused(now, who, words(h.words, who), at());
      if (!no.ok) return no;
      now = no.talk;
    }
    if (n === 0) {
      now = r.marketingTalkEvent(now, who, HAVE_AGAIN, at());
      shown = { ...now, answer: `${HAVE_AGAIN}\n\n${t.answer}` };
    }
  }
  return now === t ? LATER : { ok: true, talk: now, held: true };
}

/** The manager's ruling, asked once more where it does not say whether
 * the work stands; then a loud stop, the talk kept for a later run. */
async function ruling(r, t, spec, at) {
  let shown = t;
  for (let n = 0; n < 2; n += 1) {
    const reply = await spec.rule(shown);
    if (reply === LATER) return LATER;
    const v = ruleOf(reply);
    if (v) return r.marketingTalkRule(t, t.ruler, v.words, at(), v.stands);
    shown = { ...t, turns: [...t.turns,
      { by: t.ruler, kind: 'event', text: RULE_AGAIN, at: at() }] };
  }
  throw new Error(`talk ${spec.id}: ${t.ruler} gave no ruling of stands or `
    + 'not; the talk is kept');
}

const STOPPED = 'The ruling does not let this version stand: it is not '
  + 'taken on as it is.';

/** A ruling that does not stand: the maker does what it says (`act`, else
 * `again`; `act: null` where the ruling stops the work). What happened is
 * filed; a maker that returns nothing has not acted, and the work holds. */
async function carryOut(r, t, spec, at) {
  const act = spec.act === undefined ? spec.again : spec.act;
  const order = t.turns.findLast((x) => x.kind === 'ruling').text;
  const said = act ? await act(order, t) : { event: STOPPED };
  const did = typeof said === 'string' ? { words: said.trim() }
    : { event: said?.event, words: said?.words };
  return did.event || did.words ? r.marketingTalkActed(t, did, at()) : LATER;
}

/** The answerer's turn. What the code knows of its act is an event line;
 * only words its seat returned are filed as its speech. */
function answerOf(r, t, said, at) {
  if (said?.event === undefined) {
    return r.marketingTalkAnswer(t, t.to, words(said, t.to), at());
  }
  const fact = words(said.event, 'the fact');
  if (!said.words) return r.marketingTalkHanded(t, fact, at());
  const noted = r.marketingTalkEvent(t, t.to, fact, at());
  return r.marketingTalkAnswer(noted, t.to, words(said.words, t.to), at());
}

/** The one next move of a talk, made by the seat it waits for; LATER
 * where that seat has not acted. */
async function move(r, t, spec, at) {
  const ruled = (t.turns ?? []).some((x) => x.kind === 'ruling');
  if (t.ruler && !ruled) {
    return ruling(r, t, spec, at);
  }
  if (t.ruler) return confirmHad(r, t, spec, at);
  if (t.state === 'open') {
    const said = await spec.again(t.turns.at(-1).text, t);
    return said === LATER ? LATER : answerOf(r, t, said, at);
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
  while (talks[i].state !== 'confirmed' || r.marketingTalkDue(talks[i])) {
    const m = talks[i].state === 'confirmed'
      ? await carryOut(r, talks[i], spec, at)
      : await move(r, talks[i], spec, at);
    if (m === LATER) break;
    if (!m.ok) throw new Error(`talk ${spec.id}: ${m.why}`);
    talks[i] = m.talk;
    // where a client waits, the matter goes up before the third round
    const again = m.talk.turns.filter((x) => x.kind === 'again').length;
    if (spec.rounds && !m.talk.ruler && again >= spec.rounds) {
      talks[i] = r.marketingTalkRaise(m.talk).talk;
    }
    await kept(talks, i, spec);
    if (m.held) break;
  }
  return talks[i];
}
