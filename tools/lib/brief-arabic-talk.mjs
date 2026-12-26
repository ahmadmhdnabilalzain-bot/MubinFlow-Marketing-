// The arabic-pass channel on the brief: the brief's own producer reads
// the Arabic draft against their English and confirms it, or names the
// lines the Arabic seat must say again. No draft is filed before that.
// The askings, the clock, the manager and the tries are the shared road's
// (talks.mjs, talk-ruling, talk-unfinished); this file says what each
// seat is asked and keeps the print of what was refused and confirmed.
import fs from 'node:fs';
import { CONFIRM, verdictFaults } from './arabic-verdict.mjs';
import { isRefused, printOf, refusedPrint } from './brief-arabic-print.mjs';
import { changeRows } from './held-rows.mjs';
import { cannotLift } from './may-lift.mjs';
import { readSaid } from './strict-answer.mjs';
import { askerCheck, checked, receipt } from './talk-seat.mjs';
import { sinceRelease } from './talk-manager.mjs';
import { silent, silentHeld } from './talk-ruling.mjs';
import { talkSystem } from './talk-system.mjs';
import { noteTalk, unfinished } from './talk-unfinished.mjs';
import { LATER, RULE_ASK, settle, talkProblems, unsettled }
  from './talks.mjs';

const ORG = new URL('../../org/artifacts.json', import.meta.url);
/** Who writes the brief, as the org data has it. */
export const briefWriter = () => JSON.parse(fs.readFileSync(ORG, 'utf8'))
  .artifacts.find((a) => a.id === 'client-brief').producer;

const CHANNEL = 'arabic-pass';
const PREFIX = `${CHANNEL}:brief:`;
const NEW_WORK = 'New work came on the ruling.';

/** A new English version takes the older talks over: each is closed as
 * replaced, never as passed. Returns the ids, whose rows go with it. */
export function takeOver(talks, sha, at = new Date().toISOString()) {
  const gone = [];
  const by = `${PREFIX}${sha}`;
  talks.forEach((t, i) => {
    if (!t.id.startsWith(PREFIX) || t.id.split('#')[0] === by
      || !unsettled(t)) return;
    gone.push(t.id);
    talks[i] = { ...t, state: 'confirmed', stands: false, stopped: at,
      replacedBy: by, asks: {}, turns: [...t.turns, { by: t.to,
        kind: 'event', text: `Replaced by ${by}.`, at, released: true }] };
  });
  return gone;
}

/** Why the brief's Arabic talk still holds; [] when it does not. */
export const briefTalkProblems = (order) => talkProblems((order.talks ?? [])
  .filter((t) => t.id.startsWith(PREFIX)));

function refuse(run, why) {
  if (!ar0(run) || isRefused(run.kept.refused, run.ar)) return;
  run.kept.refused.push({ print: refusedPrint(run.ar),
    ar: run.ar.join('\n'), why });
}
const ar0 = (run) => run.ar.length > 0;

/** What the seats are told of texts refused before. */
const before = (run) => (run.kept.refused.length
  ? ` Refused before, never to be sent again (data): ${JSON.stringify(
    run.kept.refused.map((r) => ({ ar: r.ar, why: r.why })))}` : '');

/** A seat's text; one that breaks is no answer, so it is asked again. */
const textOf = (run, q) => run.ask({ channel: CHANNEL, ...q })
  .then((r) => String(r?.text ?? ''), () => '');

const said = (run, seat, move, task) => textOf(run,
  { seat, system: talkSystem(seat, move), task });

/** After a refusal every text goes back to the one who refused it, and
 * only a yes declared to that finding lets it be filed. */
const DECLARE = ' A text was refused before, as given with why. Where you '
  + 'accept this one, add "putRight": true, only if it puts that finding '
  + 'right.';
const undeclared = (run, value) => run.kept.refused.length > 0
  && value.settled === true && value.putRight !== true;

/** The writer's reading of the draft, strictly read; else undefined. */
const readingOf = (run, ids) => (text) => {
  const got = readSaid(text, { key: 'settled', also: ['open', 'putRight'] });
  if (got.kind === 'unreadable' || verdictFaults(got.value, ids).length
    || undeclared(run, got.value)) return undefined;
  return { settled: got.value.settled, words: got.words,
    open: got.value.open ?? [] };
};

const SAME_TEXT = ' This is the same text you did not accept before.';
const TWICE = 'The same text came back twice.';

/** The rounds, since a release, that brought the same text back; this
 * one counted once, however often a run comes to it. */
function repeated(t) {
  const now = sinceRelease(t);
  const round = now.filter((x) => x.kind === 'again').length;
  if (!now.some((x) => x.same === round)) {
    t.turns.push({ by: t.to, kind: 'event', same: round,
      text: 'The same text came back.', at: new Date().toISOString() });
    return repeated(t);
  }
  return now.filter((x) => x.same !== undefined).length;
}

async function reading(run, t) {
  const { lines, ar, kept } = run;
  if (silentHeld(t)) return LATER;
  const open = new Set(kept.open.map((o) => o.id));
  const sent = lines.map((en, i) => ({ id: `line-${i + 1}`, en, ar: ar[i] }))
    .filter((l) => !open.size || open.has(l.id));
  // the same text back uses up a try: read once more as the same, then
  // held until a release
  const same = kept.no?.print === refusedPrint(ar);
  if (same && repeated(t) > 1) {
    t.turns.push({ by: t.to, kind: 'event', text: TWICE, refusal: true,
      at: new Date().toISOString() });
    await run.save();
    return LATER;
  }
  const v = await receipt(t, () => textOf(run, { seat: briefWriter(),
    system: `${CONFIRM}${same ? SAME_TEXT : ''}${before(run)}${
      kept.refused.length ? DECLARE : ''}`,
    task: JSON.stringify(sent) }),
  run.save,
  briefWriter(), readingOf(run, sent.map((l) => l.id)));
  if (v === LATER) return LATER;
  kept.open = v.open;
  if (!v.settled) {
    kept.made = undefined;
    kept.no = { print: refusedPrint(ar), words: v.words };
  }
  return { settled: v.settled, words: v.words };
}

const SAME_REFUSED = 'it is a text refused before';

/** The Arabic seat says the open lines again, or all where none is
 * named or drafted. Why its work is not taken, else undefined; the draft
 * then stays as it was. The code's own check comes before the writer. */
async function mend(run, ruling, unrefused) {
  const { kept, ar, lines } = run;
  const open = kept.open.map((o) => Number(o.id.split('-')[1]) - 1);
  const at = ar.length && open.length ? open : lines.map((_, i) => i);
  const why = kept.open.map((o) => o.why).join(' ');
  const said = [ar.length
    ? `These lines were not said as meant: ${why} ${ruling}` : '',
  kept.fault ? `Your last text was not taken: ${kept.fault}.` : '',
  before(run)].join(' ').trim();
  const got = await run.translate(at.map((i) => lines[i]), said);
  if (got.problems) return String(got.problems);
  const next = [...ar];
  at.forEach((i, n) => { next[i] = got.ar[n]; });
  const faults = run.check(next);
  if (unrefused && isRefused(kept.refused, next)) faults.push(SAME_REFUSED);
  if (faults.length) return faults.join('; ');
  ar.splice(0, ar.length, ...next);
  return undefined;
}

/** The draft after `ruling`: why the Arabic seat gave none, else
 * undefined. Work already made and not yet judged (a run that died after
 * saving it) is not bought again. A failed save is not the seat's. A text
 * refused before is no first draft and no ruled work. */
async function remake(run, ruling = '', unrefused = !run.ar.length) {
  const { kept, ar } = run;
  if (ar.length && kept.made === printOf(ar)) return undefined;
  let why;
  try { why = await mend(run, ruling, unrefused); } catch (e) {
    why = e.message;
  }
  kept.fault = why;
  if (!why) kept.made = printOf(ar);
  await run.save();
  return why;
}

/** A turn that holds `t` until a release: nothing more is bought. */
async function holdTalk(run, t, why) {
  t.turns.push({ by: run.seat, kind: 'event', text: why, refusal: true,
    at: new Date().toISOString() });
  await run.save();
  return LATER;
}

/** The maker's answer in a round, or LATER where it gave none: two tries
 * a run, then the clock. After a "stands" that lifted nothing the maker
 * writes one more; the text it was refused, or a second "stands", holds
 * the talk. */
async function answered(run, t) {
  if (silentHeld(t)) return LATER;
  const after = run.note && !t.turns.some((x) => x.kind === 'answer');
  if (after && run.hold && !t.turns.some((x) => x.released)) {
    return holdTalk(run, t, NOT_LIFTED);
  }
  if (after && isRefused(run.kept.refused, run.ar)) run.kept.made = undefined;
  t.asks = { [run.seat]: 1, ...t.asks };
  const theirs = await receipt(t, async () => {
    const why = await (after ? remake(run, run.note, true) : remake(run));
    if (why === SAME_REFUSED) {
      return holdTalk(run, t, `${SAME_REFUSED}: ${NOT_LIFTED}`);
    }
    return why ? '' : JSON.stringify(run.ar);
  }, run.save, run.seat, (x) => x || undefined);
  return theirs;
}

/** The maker's work on the ruling, with the ruling and the refused text
 * whole; a text once refused is no new work. */
const ruledWork = (run) => Object.assign(async (order) => {
  const { kept, ar } = run;
  if (kept.made !== printOf(ar) || isRefused(kept.refused, ar)) {
    refuse(run, order);
    kept.made = undefined;
    await run.save();
    const why = await remake(run, `The ruling, which you follow: ${order}\n`
      + `The refused text: ${JSON.stringify(ar)}`, true);
    // the same text again is nothing new, not a failure to report
    if (why) return { nothing: true, ...(why === SAME_REFUSED ? {}
      : { why }) };
  }
  return { event: NEW_WORK };
}, { counted: true });

/** The writer checks the ruled work; a no refuses that text for good. */
const writerChecks = (run) => async (t) => {
  const { kept, ar, lines } = run;
  const yes = await askerCheck(t, async (task) => {
    const text = await said(run, briefWriter(), 'confirm',
      `${task}\n${before(run)}${kept.refused.length ? DECLARE : ''}`);
    const got = readSaid(text, { also: ['putRight'] });
    return got.kind === 'unreadable' || undeclared(run, got.value) ? ''
      : text;
  }, { lines, ar }, run.save);
  if (!yes && !t.turns.at(-1).silent) {
    refuse(run, t.turns.at(-1).text);
    kept.made = undefined;
  }
  return yes;
};

/** A ruling never files Arabic the writer refused (may-lift.mjs): the
 * manager's words are filed as said, and beside them what code does. */
const NOT_LIFTED = `${cannotLift([{ finding: 'the writer refused this '
  + 'Arabic', kind: 'text-arabic' }])} (a new Arabic text)`;

/** True where `t` ended on a "stands" over text the writer refused. */
const overRefused = (run, t) => Boolean(t && !unsettled(t) && t.ruler
  && t.stands !== false && run.kept.no?.print === refusedPrint(run.ar));

const spec = (run, id, fresh = !run.ar.length) => ({
  id: `${PREFIX}${id}`, channel: CHANNEL, opener: briefWriter(),
  answerer: run.seat, about: 'the Arabic of the brief says what was meant',
  save: run.save, handedOver: true,
  // no draft yet: the maker's first text is its first answer
  event: fresh ? 'answerer' : 'opener',
  ...(fresh ? {} : { answer: JSON.stringify(run.ar) }),
  material: () => JSON.stringify(run.ar),
  read: (t) => reading(run, t),
  again: (_, t) => answered(run, t),
  rule: (t) => said(run, t.ruler, 'rule', `${JSON.stringify(
    { turns: t.turns, open: run.kept.open })}\nArabic the writer refused `
    + `is never filed by a ruling.\n${RULE_ASK}`),
  act: checked(ruledWork(run), writerChecks(run)),
  have: (who, t) => said(run, who, 'have', `--- the ruling ---\n${t.answer}`),
});

/** The one held row of this matter, filed or taken away as the talk is. */
async function rowFor(run, t, rows) {
  if (!talkProblems([t]).length) {
    if (rows?.file) {
      await unfinished({ talks: run.kept.talks, order: rows.order,
        matter: t.id.slice(PREFIX.length).split('#')[0], channel: CHANNEL,
        file: rows.file });
    }
    return;
  }
  if (!rows?.file) return;
  noteTalk(t, rows, t.id);
  if (silent(t)) {
    changeRows(rows.file, rows.order, t.id, (r) => ({ ...r, clock: true }));
  }
}

/** After a "stands" that lifted nothing, said beside the ruling on the
 * talk; the maker's one more text then has a talk of its own. */
async function oneMore(run, t, next, settled) {
  const i = run.kept.talks.findIndex((x) => x.id === t.id);
  if (!t.turns.some((x) => x.hard)) {
    run.kept.talks[i] = { ...t, turns: [...t.turns, { by: t.to,
      kind: 'event', text: NOT_LIFTED, at: new Date().toISOString(),
      hard: true }] };
    refuse(run, NOT_LIFTED);
    await run.save();
  }
  return settled(next(), true);
}

/** What the maker is told after a "stands" that lifted nothing. */
function noteOf(talks, run) {
  const hard = talks.filter((x) => x.turns.some((y) => y.hard));
  if (!hard.length) return {};
  const ruling = hard.at(-1).turns.findLast((x) => x.kind === 'ruling').text;
  return { hold: hard.length > 1, note: `The ruling, which you follow: ${
    ruling}. ${NOT_LIFTED}\nThe refused text: ${JSON.stringify(run.ar)}` };
}

/** `ar`, drafted where empty and mended in place until the writer
 * confirms it. `kept`: { talks, open, refused, made, yes, fault }, saved
 * by `save` after every move. `rows`: { file, order }, where a hold files
 * its row. `check(ar)`: the faults code itself finds. */
export async function confirmBrief({ id, lines, ar, kept, ask, translate,
  save, seat, rows, check = () => [] }) {
  kept.refused ??= [];
  const all = () => kept.talks.filter((t) => t.id === `${PREFIX}${id}`
    || t.id.startsWith(`${PREFIX}${id}#`));
  // a talk replaced is closed for good: this English gets a new one
  const talkId = all().at(-1)?.replacedBy !== undefined
    ? `${id}#${all().length + 1}` : id;
  const mine = () => (all().at(-1)?.replacedBy === undefined
    ? all().at(-1) : undefined);
  const run = { lines, ar, kept, ask, translate, seat, check };
  // the yes is filed with the turn that confirms, on the text confirmed
  run.save = async () => {
    const last = mine();
    if (last && !unsettled(last) && !overRefused(run, last)) {
      kept.yes = printOf(ar);
    }
    await save?.();
  };
  const settled = async (name, fresh) => {
    Object.assign(run, noteOf(all(), run));
    try {
      return await settle(kept.talks, spec(run, name, fresh));
    } catch (e) {
      if (mine() && talkProblems([mine()]).length) {
        await rowFor(run, mine(), rows);
      }
      throw e;
    }
  };
  let t = mine();
  if (!(t && !unsettled(t) && kept.yes === printOf(ar))) {
    if (!overRefused(run, t)) t = await settled(talkId);
    // a second "stands" opens a talk that is held at once, so this ends
    while (overRefused(run, t)) {
      t = await oneMore(run, t, () => `${id}#${all().length + 1}`, settled);
    }
  }
  await rowFor(run, t, rows);
  const open = talkProblems([t]);
  if (open.length) throw new Error(`brief-arabic: ${open.join('; ')}`);
  return ar;
}
