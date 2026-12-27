// The media-review channel (org/talk-channels.json): the creative
// director's judgement of a maker's work is one talk, kept beside the
// review files. A returned work stays open until the director passes a
// new version, or the ruling after three returns settles it.
import { closeSentBack } from './sent-back.mjs';
import { fileWork } from './ruling-case.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { judgeTalk, latestTalk, ruledStop, upSeats }
  from './judge-talk.mjs';
import { baseOf, nameless, ownOf, pieceStore, takeOf, talksFile }
  from './media-piece.mjs';
import { dropRows, fileRow, holdFor, owed } from './media-rows.mjs';
import { fileOf, newTake, noteTake, pieceRulings }
  from './media-take.mjs';
import { accepted, returnedPrint, WITHDRAW_NOTE }
  from './media-withdrawal.mjs';
import { whyRefused } from './lift-gate.mjs';
import { FINDINGS_NOTE, findingsOf, hardByReviewer }
  from './may-lift.mjs';
import { orderText, workRead } from './ruled-order.mjs';
import { agentSeat } from './talk-seats.mjs';
import { atHome } from './talk-home.mjs';
import { keptPaid } from './needed-file.mjs';

export { keepJudgement, keptJudgement, sameAsLast }
  from './media-judged.mjs';
export { SAME_WORK } from './judge-talk.mjs';
export { alreadyConfirmed, noNewTake } from './media-take.mjs';

export const VERDICT_NOTE = '\n\n---\nEnd the answer with one line, '
  + `exactly: Verdict: pass  or  Verdict: returned\n${FINDINGS_NOTE}\n`
  + WITHDRAW_NOTE;

/** The talk a pass of held bytes does not close: the piece's open or
 * ruled one, else its last. */
function heldTalk(talks, own) {
  const mine = talks.filter((t) => t.id.startsWith(own));
  return mine.findLast((t) => t.state !== 'confirmed'
    || (ruledStop(t) && !t.acted)) ?? mine.at(-1);
}

/** True unless the answer's last verdict line says pass. */
export const returnedBy = (text) => ([...text.matchAll(
  /^\W*Verdict:\s*(pass|returned)\W*$/gim)].at(-1)?.[1] ?? 'returned')
  .toLowerCase() === 'returned';

/** Ruled "stands" and nothing lifted (lift-ask.mjs): still held. */
const held = (t) => t?.state === 'confirmed' && t.stands === true
  && t.lifted !== true;

/** The line of a review that passed with nothing ever refused. */
const NO_TALK = 'none nothing-refused';

const stateOf = (t) => (held(t) ? 'unlifted' : t.state);

/** The footer line that says where the review's talk stands. */
export const talkLine = (talk) => (talk ? `Talk: ${talk.id} ${
  !talk.acted && ruledStop(talk) ? 'stopped' : stateOf(talk)}\n`
  : `Talk: ${NO_TALK}\n`);

/** The text kept at `file`, null where there is none. */
const textAt = (file, what) => keptPaid(file, what,
  { dir: path.dirname(file) })?.toString('utf8') ?? null;

/** The maker's own work on a new ruling: it has the whole of it and writes
 * what the next take is to be made from. Asked once; kept in `file`. */
async function nextAsk(talk, a, say, file, review) {
  const had = textAt(file, 'maker ask');
  if (had !== null) return had;
  const work = fileWork(review, ...a.media);
  const made = String(await say(a.maker, { ...await agentSeat(a.maker),
    channel: talk.channel, files: workRead(work).files,
    task: `The manager ruled that your work does not stand. The ruling, in `
      + `full:\n${orderText(talk, work)}\nWrite, in full, what the next take `
      + 'is to be made from so that it meets the ruling.' })).trim();
  if (made) writeAtomic(file, made);
  return made;
}

/** The review file's part on a ruling not yet met. */
const owedWith = async (talk, a, say, file, review) => (owed(talk)
  ? `${owed(talk)}\nThe maker's ask for that take:\n${
    await nextAsk(talk, a, say, file, review)}\n` : '');

/** Ends the review file with the talk's line, replacing an earlier one. */
export function stampTalk(file, talk) {
  const text = fs.readFileSync(file, 'utf8')
    .replace(/Talk: \S+ \S+\s*$/, '');
  writeAtomic(file, text + talkLine(talk));
}

/** Runs the talk for one judgement: { talk, line } where `line` goes to
 * the review file's footer. `a`: the command's arguments. */
export async function mediaTalk({ a, text, returned, say }) {
  let base;
  const file = talksFile(a);
  const { talks, save } = pieceStore(file, () => base);
  // a held talk files its row on the order the command names, for its job
  atHome(talks, { file: a.order ?? path.resolve(a.out), job: a.job });
  const own = ownOf(a);
  // the print of the bytes the judges are shown, taken before any ask
  const shown = a.shown ?? takeOf(a.media);
  dropRows(a, file, own);
  // the manager is told, before ruling, what no word of theirs lifts
  const hard = returned ? hardByReviewer(findingsOf(text)) : '';
  const lines = hard ? `${text.trim()}\n${hard}` : text.trim();
  const files = a.media.map((f) => path.basename(f)).join(', ') || a.step;
  const old = nameless(talks, a);
  // whose an old talk is cannot be told: no pass goes beside it
  if (old.other && !returned) {
    fileRow(a, old.other.id, `${old.other.id} names no piece: no pass is `
      + 'taken until a person rules on it');
    return { talk: old.other, line: talkLine(old.other) };
  }
  base = old.mine ? old.mine.id.split('#')[0] : baseOf(talks, a);
  const mark = path.join(path.dirname(path.resolve(a.out)),
    `${a.job}-${a.step}.ruled-take`);
  const back = `${mark}-returned.json`;
  const print = returnedPrint(back, shown, returned, text);
  const bare = print === 'held' && heldTalk(talks, own);
  if (bare) {
    fileRow(a, bare.id, `${bare.id} is held: its returned take was passed `
      + 'with the finding not withdrawn');
    const held = bare.state === 'confirmed'
      ? { ...bare, state: 'returned' } : bare;
    return { talk: held, line: talkLine(held) };
  }
  const rulings = () => pieceRulings(talks, own);
  noteTake(`${mark}-takes.json`, a, rulings());
  // a "stands" that lifted nothing is filed: the same take is not asked
  // about or bought again, however often it runs
  const spent = `${mark}-hard`;
  const before = latestTalk(talks, base);
  // only once that talk is closed: an unconfirmed one still asks for its yes
  const same = held(before)
    && textAt(spent, 'lifted-nothing mark') === shown;
  // handed back, and another take that the judge passes: judged fresh
  if (before && !returned
    && textAt(spent, 'lifted-nothing mark') !== shown) {
    closeSentBack(talks, (t) => t.id === before.id, 'a new take',
      a.order);
  }
  const talk = same ? before : await judgeTalk(talks, {
    base, channel: 'media-review',
    opener: a.role, answerer: a.maker, event: 'opener',
    // a returned judgement is a new finding, on whatever take
    found: returned,
    material: () => fileWork(lines, ...a.media),
    about: `Handed over for the ${a.step} judgement: ${files}.`,
    // the judge's own words only: what code adds is shown, never said by it
    look: async () => ({ settled: !returned, words: text.trim() }),
    up: upSeats(say, newTake(mark, a, say, lines, rulings)), save });
  const unlifted = held(talk) ? whyRefused(talk.id) : '';
  if (unlifted) {
    fs.mkdirSync(path.dirname(spent), { recursive: true });
    fs.writeFileSync(spent, shown);
  }
  holdFor(a, talk, unlifted);
  if (print === 'withdrawn' && talk?.state === 'confirmed' && !owed(talk)) {
    accepted(back, shown);
  }
  if (!unlifted) dropRows(a, file, own);
  // one ask a ruling, and one more for each release after the first
  const freed = talk?.turns.filter((x) => x.released).length ?? 0;
  const asked = `${mark}-ask-${fileOf(talk?.id ?? '')}${
    freed > 1 ? `-${freed}` : ''}`;
  return { talk, unlifted,
    line: `${await owedWith(talk, a, say, asked, lines)}${talkLine(talk)}` };
}

/** Why a review file's talk still holds its step, or ''. The talk line
 * is the file's last line; a file without one is refused. */
export function reviewTalkFault(text) {
  const m = /(?:^|\n)Talk: (\S+) (\S+)\s*$/.exec(text);
  if (!m) return 'the review file has no Talk: line';
  if (`${m[1]} ${m[2]}` === NO_TALK || m[2] === 'confirmed') return '';
  return m[2] === 'stopped' ? `the ruling of talk ${m[1]} stops the work`
    : `talk ${m[1]} is ${m[2]}, not confirmed`;
}
