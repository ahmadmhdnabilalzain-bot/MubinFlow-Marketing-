// The talk of a rule read (org/talk-channels.json: rule-read): the
// quality reviewer who reads opens it with the faults, the writer of the
// draft answers with the corrected draft, and only the reviewer's own
// next reading confirms it, in its own call. A third unsettled reading
// goes to the manager above both, whose ruling each side confirms in its
// own words.
import { askerOwes } from './talk-asker.mjs';
import { WORDS_AGAIN } from './said-words.mjs';
import { jsonOf } from './gen-loop-record.mjs';
import { held, onNewWork } from './talk-ruling.mjs';
import { acted, sameWork } from './talk-outcome.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { RULE_ASK, HAVE_ASK, LATER, settle, talkProblems, unsettled }
  from './talks.mjs';
import { FORM, verdictOf } from './talk-say.mjs';

export const READER = 'quality-reviewer';

const said = (t) => (t.turns ?? []).map((x) => `${x.by} (${x.kind}): `
  + x.text).join('\n');

/** A seat of the talk, asked in its own name. */
async function word(o, seat, task) {
  const a = await o.ask({ channel: 'rule-read',
    system: `Talk. You are the ${seat} of a UAE marketing agency. `
      + 'Answer one JSON object: {"words":"<said in full>"}.',
    task, files: [] });
  return jsonOf(a.text, `the ${seat} words`).words;
}

const idOf = (s) => `rule-read:${s.draft.id}`;

/** The seats a ruling of this channel is made and confirmed by. */
export const ruleSeats = (o) => ({
  // a rule finding is taken back by its own reader alone (ruling 7)
  lift: 'own',
  rule: async (t) => (await o.ask({ channel: 'rule-read', files: [],
    system: `Talk. You are the ${t.ruler} of a UAE marketing agency. ${
      RULE_ASK}`, task: 'Two agents under you have not agreed after three '
      + `rounds. Give your ruling.\n\n${said(t)}` })).text,
  have: async (who, t) => (await o.ask({ channel: 'rule-read', files: [],
    system: `Talk. You are the ${who} of a UAE marketing agency. ${HAVE_ASK}`,
    task: 'The ruling below is final. Confirm you have it and what you do.'
      + `\n\n${said(t)}` })).text });

const step = (o, s, over, id = idOf(s)) => settle(s.talks, {
  id, channel: 'rule-read', opener: READER,
  answerer: s.draft.by, about: s.about, save: o.save, handedOver: true,
  material: () => s.draft.text,
  read: async () => LATER, again: async () => LATER,
  ...ruleSeats(o), ...over });

const faultsOf = (r) => (r.findings.length ? r.findings
  : r.answers.filter((a) => a.breaks))
  .map((f) => `${f.why ?? f.answer}${f.fix ? ` (${f.fix})` : ''}`)
  .join('; ');

/** The reader found faults: the talk opens and waits for the writer. */
export async function raiseRead(o, s) {
  if (s.draft.by === READER) return;
  s.about = faultsOf(s.last);
  // an ended talk never swallows a later raise, though the words match
  const last = s.talks.at(-1);
  const ended = last !== undefined && !unsettled(last);
  await step(o, s, {}, ended ? `${idOf(s)}#${s.talks.length + 1}` : idOf(s));
}

/** The writer mends by `write(ruling)`. Whether it filed a new draft is
 * code's fact, an event; the reader then reads what stands. */
export async function answerRead(o, s, write) {
  const before = s.draft.text;
  await write?.();
  if (s.talks.at(-1)?.state !== 'open') return;
  // what code knows of the draft, where no seat said anything of it
  const fact = () => {
    if (!write) return 'The draft as it stands went back to the reader.';
    return s.draft.text === before ? 'No new draft was filed.'
      : 'A corrected draft was filed.';
  };
  // a talk kept from before drafts were handed over takes words only
  await step(o, s, { again: async (_, t) => (t.handed ? { event: fact() }
    : word(o, s.draft.by, `${fact()} Answer the reader.\n\n${said(t)}`)) });
}

/** The reader is asked, in its own call, whether the draft now stands. */
async function confirmRead(o, s, more = '') {
  const a = await o.ask({ channel: 'rule-read', files: [],
    system: `Talk. You are the ${READER} of a UAE marketing agency. ${
      FORM.confirm}`,
    task: `Your reading of the draft now found no fault.\n\n${
      said(s.talks.at(-1))}\n\n--- the draft ---\n${s.draft.text}${more}` });
  return verdictOf(a.text);
}

/** The reader's own reading of it, after the answer. */
export async function hearRead(o, s, clear) {
  if (s.talks.at(-1)?.state !== 'answered') return;
  let read = false;
  const seat = !s.last.setAside?.reason && (clear || s.last.setAside);
  await step(o, s, { read: async (_t, _answer, again) => {
    // one reading a run; a seat that gave no words is asked once more
    if (read && !(seat && again?.wordsWanted)) return LATER;
    read = true;
    if (s.last.setAside?.reason) {
      return { settled: true, words: s.last.setAside.reason };
    }
    return seat
      ? confirmRead(o, s, again?.wordsWanted ? `\n\n${WORDS_AGAIN}` : '')
      : { settled: false, words: faultsOf(s.last) };
  } });
}

/** The rounds are over and the talk is not settled: the manager above
 * both rules now, and each side confirms. */
export async function closeRead(o, s) {
  const t = s.talks.at(-1);
  if (!t || !unsettled(t) || t.ruler) return;
  await step(o, s, { spent: true }, t.id);
}

/** A ruling against the draft that the writer has not yet worked on. */
export const ruledOwed = (s) => {
  const t = s.talks.at(-1);
  return t?.stands === false && !t.acted;
};

/** A ruling against the draft: the writer works once more under its
 * whole words (`mend`), and the reader, where its own reading is clear
 * (`clear()`), confirms the changed draft in its own words. Where the round
 * brought the ruling with it and the draft already reads clean, it is only
 * confirmed: nothing is written for it. */
export async function carryRead(o, s, mend, clear) {
  const t = s.talks.at(-1);
  // a held talk is left, save where a mended draft waits on its reader,
  // silent or not yet asked: it is read and never written again
  const unread = (talk) => talk.unread === s.draft.text;
  if (!ruledOwed(s) || (held(t) && !askerOwes(t) && !unread(t))) return;
  // the draft ruled on before; one already waiting unread is new work
  let mended = false;
  const work = () => {
    if (!mended) return unread(t) ? null : s.draft.text;
    mended = false;
    return s.draft.text;
  };
  const made = onNewWork(work, async (order, talk) => {
    if (!unread(talk)) await mend(order);
    mended = true;
  });
  const ask = async (task) => (await o.ask({ channel: 'rule-read', files: [],
    system: `Talk. You are the ${READER} of a UAE marketing agency.`,
    task })).text;
  const passes = async (talk) => {
    const had = talk.turns.length;
    // only new work gets here: filed as unread before anyone is asked
    talk.unread = s.draft.text;
    const yes = await askerCheck(talk, ask, { draft: s.draft.text }, o.save);
    if (yes || !talk.turns.slice(had).some((x) => x.silent)) {
      delete talk.unread;
    }
    return yes;
  };
  const did = async (order, talk) => {
    // brought with the round and clean: confirmed once, not mended; after
    // a no of the reader's, mended like any other
    if (s.broughtRuled && clear() && !talk.turns.some((x) => x.refusal
      && x.by === talk.asker)) {
      return acted({ event: 'The draft as it stands reads clean.' });
    }
    const got = await made(order, talk);
    return got.outcome !== 'acted' || clear() ? got : sameWork('');
  };
  const marked = checked(Object.assign(did, { counted: true, free: true }),
    passes);
  marked.unread = unread;
  await step(o, s, { act: marked }, t.id);
}

export const openReads = (talks) => talkProblems(talks).length > 0;
