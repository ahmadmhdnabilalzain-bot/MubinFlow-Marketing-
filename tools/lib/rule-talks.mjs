// The talk of a rule read (org/talk-channels.json: rule-read): the
// quality reviewer who reads opens it with the faults, the writer of the
// draft answers with the corrected draft, and only the reviewer's own
// next reading confirms it. A third unsettled reading goes to the manager
// above both, whose ruling each side confirms in its own words.
import { jsonOf } from './gen-loop-record.mjs';
import { held, onNewWork } from './talk-ruling.mjs';
import { askerCheck } from './talk-seat.mjs';
import { RULE_ASK, HAVE_ASK, LATER, settle, talkProblems, unsettled }
  from './talks.mjs';

export const READER = 'quality-reviewer';

const said = (t) => (t.turns ?? []).map((x) => `${x.by} (${x.kind}): `
  + x.text).join('\n');

/** A seat of the talk, asked in its own name. */
async function word(o, seat, task) {
  const a = await o.ask({ channel: 'rule-read',
    system: `Talk. You are the ${seat} of a UAE marketing agency. `
      + 'Answer one JSON object: {"words":"<one or two plain sentences>"}.',
    task, files: [] });
  return jsonOf(a.text, `the ${seat} words`).words;
}

const idOf = (s) => `rule-read:${s.draft.id}`;

const step = (o, s, over, id = idOf(s)) => settle(s.talks, {
  id, channel: 'rule-read', opener: READER,
  answerer: s.draft.by, about: s.about, save: o.save,
  material: () => s.draft.text,
  read: async () => LATER, again: async () => LATER,
  rule: async (t) => (await o.ask({ channel: 'rule-read', files: [],
    system: `Talk. You are the ${t.ruler} of a UAE marketing agency. ${
      RULE_ASK}`, task: 'Two agents under you have not agreed after three '
      + `rounds. Give your ruling.\n\n${said(t)}` })).text,
  have: async (who, t) => (await o.ask({ channel: 'rule-read', files: [],
    system: `Talk. You are the ${who} of a UAE marketing agency. ${HAVE_ASK}`,
    task: 'The ruling below is final. Confirm you have it and what you do.'
      + `\n\n${said(t)}` })).text,
  ...over });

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

/** The writer's corrected draft is its answer. */
export async function answerRead(o, s) {
  if (s.talks.at(-1)?.state !== 'open') return;
  await step(o, s, { again: async () => word(o, s.draft.by, 'You have '
    + `corrected the draft for these faults. Say what you changed.\n\n${
      s.about}`) });
}

/** The reader's own reading of it, after the answer. */
export async function hearRead(o, s, clear) {
  if (s.talks.at(-1)?.state !== 'answered') return;
  let read = false;
  await step(o, s, { read: async () => {
    if (read) return LATER;
    read = true;
    if (s.last.setAside?.reason) {
      return { settled: true, words: s.last.setAside.reason };
    }
    if (!clear) return { settled: false, words: faultsOf(s.last) };
    return { settled: true, words: await word(o, READER, 'You read the '
      + 'corrected draft again and found no fault. Say so in your own '
      + `words.\n\n${s.about}`) };
  } });
}

/** A ruling against the draft: the writer works once more under its
 * whole words (`mend`), and the reader, where its own reading is clear
 * (`clear()`), confirms the changed draft in its own words. */
export async function carryRead(o, s, mend, clear) {
  const t = s.talks.at(-1);
  if (t?.stands !== false || t.acted || held(t)) return;
  const made = onNewWork(() => s.draft.text, mend);
  const ask = async (task) => (await o.ask({ channel: 'rule-read', files: [],
    system: `Talk. You are the ${READER} of a UAE marketing agency.`,
    task })).text;
  const act = async (order, talk) => {
    const did = await made(order, talk);
    if (did.nothing) return did;
    const good = clear() && await askerCheck(talk, ask,
      { draft: s.draft.text }, o.save);
    return good ? did : { nothing: true };
  };
  const marked = Object.assign(act, { counted: true, free: true });
  await step(o, s, { act: marked }, t.id);
}

export const openReads = (talks) => talkProblems(talks).length > 0;
