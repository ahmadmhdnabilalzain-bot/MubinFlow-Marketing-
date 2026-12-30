// The talks of the contact check (channel `contact-check`), by the one
// rule of the tools road (talks.mjs). They are kept in the order file, so
// the order's own gate holds delivery while one is not confirmed.
//   - a refused signature: creative director and Conversion Specialist
//   - a finding: the specialist and whoever must mend the page, closed by
//     the specialist's own yes on the mended page
// After three rounds the manager above both rules; a side that says no to
// the ruling closes nothing. A ruling lifts a judgement only: a missing or
// dead way, or a button that does not lead to the client's own action, is
// a fact, and no ruling lets it through.
import { keptRefused } from './lift-gate.mjs';
import { TAKE_BACK_SHAPE, tookBack } from './talk-second.mjs';
import { RULE_FORM } from './judge-talk.mjs';
import { changeTalk, talkList as store, talksIn }
  from './contact-talks-file.mjs';
import { wasRuled } from './talk-ruled.mjs';
import { held, silentHeld } from './talk-ruling.mjs';
import { due } from './talk-due.mjs';
import { holds } from './talk-say.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { mendTalk, upSeats, liftSeat }
  from './talk-seats.mjs';
import { ruledText, waits } from './talk-state.mjs';
import { answered, CHANNEL, isAsk, SPECIALIST, takeAnswer, Unread }
  from './contact-ask.mjs';
import { DATA, keepPrint, keepRows, meetsRuling, stoppedWork }
  from './contact-ruled.mjs';
import { HONEST, saidOf } from './contact-read.mjs';
import { printOf } from './contact-ways.mjs';
import { hardOf, heldAlready, quoted } from './contact-hard.mjs';
import { HAVE_ASK, LATER, RULE_ASK, ruleOf, settle, takeBackOf, talkRules,
  unsettled } from './talks.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export { CHANNEL, keepRows, SPECIALIST };
export const SIGNER = 'creative-director';

const turnsOf = (t) => (t.turns ?? [])
  .map((x) => `${x.by} (${x.kind}): ${x.text}`).join('\n');


/** A seat's own word in a talk, where nothing taken is no answer. */
const heard = (file, who, run) => run().then((got) => {
  answered(file, `word-${who}`);
  return got;
}, (e) => {
  throw new Unread(`word-${who}`, who, e.message);
});

/** The seats of a contact talk: the mender's own line and the opener's
 * own yes as on every road, the ruling and the word on it as here. */
const above = (say, file) => {
  const up = upSeats((who, task) => say(who, 'contact-word', task));
  return { ...up,
    lift: liftSeat((who, task) => say(who, 'contact-word', task)),
    reread: (t) => heard(file, t.asker, () => up.reread(t)),
    holds: (t, points) => heard(file, t.asker, () => up.holds(t, points)),
    mended: (who, t, points) => heard(file, who,
      () => up.mended(who, t, points)),
  rule: (t) => say(t.ruler, 'contact-rule', 'Two of our agents did not '
    + `agree after three rounds. You are the manager above both. ${DATA} ${
      RULE_ASK}${RULE_FORM}\n\n${turnsOf(t)}`),
  have: (who, t) => say(who, 'contact-have',
    `The ruling is final: ${t.answer}\n${HAVE_ASK}`),
  };
};

const SIGN = `${CHANNEL}:sign:`;

/** The signature talk not yet ended, with the build it began on. */
export function openSign(file) {
  const talk = talksIn(file).findLast((t) => t.id.startsWith(SIGN)
    && unsettled(t));
  return talk && { question: talk.question, signed: talk.signed,
    stamp: talk.id.slice(SIGN.length).replace(/#\d+$/, '') };
}

/** A stopped finding whose row a person released: the manager rules on
 * it again, and each side then says it has the ruling. Only an express
 * take-back lets the work stand (talk-second.mjs). */
export async function ruleAgain({ file, say }) {
  const asked = talksIn(file).filter((t) => stoppedWork(t)
    && t.turns.some((x) => x.released && x.at >= t.stopped));
  for (const t of asked) {
    const reply = takeBackOf(await say(t.ruler, 'contact-rule', 'This work '
      + 'was stopped and a person asks for your ruling on it again. You are '
      + `the manager above both. ${DATA} ${RULE_ASK}${RULE_FORM}\n\n${
        turnsOf(t)}\n\n${TAKE_BACK_SHAPE}`));
    if (!reply) {
      throw new Unread('rule', t.ruler, `${t.ruler} gave no ruling again`);
    }
    // no manager lifts a hard rule: the talk stays held with its row
    if (reply.takeBack && t.hard?.length) {
      const at = new Date().toISOString();
      changeTalk(file, t.id, (was) => ({ ...was, stopped: at, turns: [
        ...was.turns, { by: t.ruler, kind: 'ruling', text: reply.words,
          at }] }));
      answered(file, 'rule');
      continue;
    }
    const rules = await talkRules();
    const { stopped, ...was } = t;
    const at = new Date().toISOString();
    const moved = rules.marketingTalkRuledAgain(reply.takeBack
      ? tookBack(was, at) : was, t.ruler, reply.words, at, reply.takeBack);
    if (!moved.ok) throw new Error(`talk ${t.id}: ${moved.why}`);
    changeTalk(file, t.id, () => moved.talk);
    answered(file, 'rule');
  }
}

/** The specialist owes a yes on a mended page. */
const reads = (t) => t.state === 'answered' && !t.ruler;

/** True where the clock asks a silent yes again now. */
export const yesDue = (file) => talksIn(file).some((t) => !isAsk(t)
  && reads(t) && silentHeld(t) && due(t, new Date().toISOString()));

/** A ruled talk not confirmed, or a held one: the yes is asked in time
 * and its row filed. Why it holds, else null: meanwhile no new round. */
export async function unended({ file, say, jobNumber }) {
  const kept = store(file, jobNumber);
  // a ruled talk both confirmed waits for the mended page, not for a yes
  // the specialist's silent yes is woken where it is read (closeFindings)
  const ids = new Set(kept.talks.filter((t) => unsettled(t) && !isAsk(t)
    && !reads(t) && (held(t) || (wasRuled(t) && !waits(t))))
    .map((t) => t.id));
  if (!ids.size) return null;
  const { rule, have, lift } = above(say, file);
  try {
    await unfinished({ ...kept, file, order: jobNumber, nextRun: true,
      matter: 'the contact check', of: (t) => ids.has(t.id), rule, have,
      lift });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
    return e.message;
  }
  return null;
}

/** A signature talk, ended, not stopped, that signed these very pages
 * (`of`), whichever build it opened on: for a run that died before the
 * entry. Changed pages are a new question. */
export const signedTalk = (file, of) => talksIn(file).findLast(
  (t) => t.id.startsWith(SIGN) && !unsettled(t) && t.stands !== false
    && t.signed?.of === of);

/** The director's refusal, argued to its end. `sign(talk)` -> '' for a
 * yes, else why not; `again(why)` has the specialist read once more;
 * `work()` is the audit and pages a ruling is on; `signed()` what is kept
 * with the talk. */
export async function signTalk({ file, say, jobNumber }, stamp,
  { why, sign, again, work, signed }) {
  const kept = store(file, jobNumber);
  const id = `${SIGN}${stamp}`;
  const mine = () => kept.talks.findLast((t) => t.id.startsWith(id));
  const save = () => {
    const t = mine();
    if (t) t.signed = signed();
    kept.save();
  };
  let left = why;
  return mendTalk(kept.talks, {
    id, channel: CHANNEL, opener: SIGNER,
    answerer: SPECIALIST, points: [why],
    look: async () => {
      left = await sign(mine());
      return left ? [left] : [];
    },
    remake: (list) => again(list.join('\n')), up: above(say, file), save,
    material: work });
}

/** Every standing ruling of a talk, whole, or ''. */
export const ruledOn = (t) => ruledText(t);

const names = (t, f) => t.question.includes(`${f.page}: `);

/** The findings, each with the manager's words still owed by the one who
 * must mend it, so the maker is handed them whole. A ruling goes to the
 * findings on the pages its talk names; where none of the owner's is on
 * one, to all of them, for it must still arrive. */
export function withRulings(file, findings) {
  const owed = talksIn(file).filter((t) => waits(t)
    && t.asker === SPECIALIST);
  return findings.map((f) => {
    const t = owed.findLast((x) => x.to === f.owner && (names(x, f)
      || !findings.some((o) => o.owner === x.to && names(x, o))));
    return t ? { ...f, ruling: ruledOn(t) } : f;
  });
}

/** True where a ruling already lets this judgement go: that one finding,
 * known by its page as it was then, the words it quotes there and the
 * fault it names. Any other, or one in doubt, is new, for one question too
 * many is cheap and a passed fault is not. The caller asks for no fault the
 * specialist called a fact. */
export const letGo = (talks, f, dir) => talks.some((t) => t.to === f.owner
  && t.asker === SPECIALIST && !unsettled(t) && t.stands === true
  && !keptRefused(t)
  && t.judged?.some((j) => j.page === f.page
    && j.words === quoted(f.evidence) && j.fault === quoted(f.problem)
    && j.print === printOf(dir, f.page)));

/** The one answer for every road: a ruling on a matter of taste lets go
 * only a finding the specialist called a judgement (`judged`, its ids),
 * never a fact. */
export const lifted = (f, judged, talks, dir) => judged.has(f.id)
  && letGo(talks, f, dir);

/** The pages of a talk's judgements as they are when the manager rules. */
function ruledPrints(t, dir) {
  if (!t?.judged || t.ruledOn || !wasRuled(t)) return;
  t.judged = t.judged.map((j) => ({ ...j, print: printOf(dir, j.page) }));
  t.ruledOn = true;
}

const wordsOf = (f) => `${f.page}: ${f.problem}. ${f.recommendation}`;
const openFor = (talks, who) => talks.findLast((t) => t.to === who
  && t.asker === SPECIALIST && unsettled(t));
const madeAgain = (stamp) => `[build ${stamp}] made again`;

/** The specialist's own reading of the mended pages, per open talk. */
export async function closeFindings(at, stamp, pages) {
  const { file, say, dir } = at;
  const kept = store(file, at.jobNumber);
  const read = [];
  for (const who of ['web-developer', 'copywriter']) {
    const open = openFor(kept.talks, who);
    if (!open) {
      answered(file, `fix-${who}`);
      answered(file, `ruled-${who}`);
      continue;
    }
    if (!waits(open) && open.question.startsWith(`[build ${stamp}]`)) {
      // a run that died as the talk opened left it without its print
      if (await keepPrint(open, dir)) kept.save();
      continue;
    }
    const save = () => {
      ruledPrints(kept.talks.find((t) => t.id === open.id), dir);
      kept.save();
    };
    read.push(await settle(kept.talks, { id: open.id, save,
      again: async (_, t) => (t.turns.some((x) => x.text
        === madeAgain(stamp)) ? LATER : { event: madeAgain(stamp) }),
<<<<<<< HEAD
      // a silent yes is asked again when the clock wakes the talk
      read: async (t) => (silentHeld(t) ? LATER : takeAnswer(at.ctx, {
        kind: `fix-${who}`, once: t.turns.some((x) => x.reasked),
        role: SPECIALIST, step: 'contact-confirm', read: saidOf,
        task: 'You named these faults. Read the mended pages and say '
          + `whether each is put right. ${DATA} Answer one JSON object `
          + 'only: {"settled":true|false,"words":"what you accept, or what '
          + `is still open"}. ${holds('approval', 'change')} ${HONEST}\n\n${
            turnsOf(t)}\n\n${JSON.stringify(pages)}` })),
      // a ruling against is owed until a changed page meets it: the next
      // build is that run, and the rows of the wait are this check's
      nextRun: true, ...above(say, file), act: meetsRuling({ ...at, save }, who,
        pages), material: () => JSON.stringify(pages) }));
||||||| merged common ancestors
      read: async (t) => verdictOf(await say(SPECIALIST, 'contact-confirm',
        'You named these faults. Read the mended pages and say whether '
        + `each is put right. ${DATA} Answer one JSON object only: `
        + '{"settled":true|false,"words":"one line: what you accept, or '
        + `what is still open"}.\n\n${turnsOf(t)}\n\n${
          JSON.stringify(pages)}`)),
      // a ruling against stops the work: the fault stays open
      ...above(say), act: null }));
=======
      read: async (t) => verdictOf(await say(SPECIALIST, 'contact-confirm',
        'You named these faults. Read the mended pages and say whether '
        + `each is put right. ${DATA} Answer one JSON object only: `
        + '{"settled":true|false,"words":"in full: what you accept, or '
        + `what is still open"}.\n\n${turnsOf(t)}\n\n${
          JSON.stringify(pages)}`)),
      // a ruling against stops the work: the fault stays open
      ...above(say), act: null }));
>>>>>>> origin/claude/w-fourth-join
  }
  return read;
}

/** One talk for each who must answer; none while one is still open. */
export async function openFindings({ file, dir, jobNumber }, stamp,
  findings, pages, judged) {
  const kept = store(file, jobNumber);
  const opened = [];
  for (const who of ['web-developer', 'copywriter']) {
    const mine = list(findings).filter((f) => f.owner === who
      && !heldAlready(kept.talks, f));
    if (!mine.length || openFor(kept.talks, who)) continue;
    opened.push(await settle(kept.talks, { id: `${CHANNEL}:${who}@${stamp}`,
      channel: CHANNEL, opener: SPECIALIST, answerer: who, save: kept.save,
      event: 'answerer', handedOver: true,
      about: `[build ${stamp}] ${mine.map(wordsOf).join(' | ')}`,
      again: async () => LATER,
      material: () => JSON.stringify({ findings: mine, pages }) }));
    const t = opened.at(-1);
    t.judged = mine.filter((f) => judged.has(f.id))
      .map((f) => ({ page: f.page, words: quoted(f.evidence),
        fault: quoted(f.problem), print: printOf(dir, f.page) }));
    t.hard = mine.filter((f) => !judged.has(f.id))
      .map((f) => hardOf(f, wordsOf(f)));
    t.pages = mine.map((f) => ({ page: f.page, print: printOf(dir, f.page) }));
    await keepPrint(t, dir);
    kept.save();
  }
  return opened;
}
