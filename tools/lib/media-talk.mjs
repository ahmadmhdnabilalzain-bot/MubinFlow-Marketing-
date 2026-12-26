// The media-review channel (org/talk-channels.json): the creative
// director's judgement of a maker's work is one talk, kept beside the
// review files. A returned work stays open until the director passes a
// new version, or the ruling after three returns settles it.
import { createHash } from 'node:crypto';
import { fileWork } from './ruling-case.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { byCommand, handInWhy } from './hand-in.mjs';
import { heldRow } from './held-row.mjs';
import { judgeTalk, latestTalk, ruledStop, talksAt, upSeats }
  from './judge-talk.mjs';
import { askerCheck } from './talk-seat.mjs';
import { cannotLift, findingsOf, FINDINGS_NOTE } from './may-lift.mjs';
import { agentSeat } from './talk-seats.mjs';
import { LATER } from './talks.mjs';
import { changedSays, changedSince, fileSaid, heldOnFile, onFile, rulable }
  from './work-print.mjs';
import { orderText, workRead } from './ruled-order.mjs';
import { ruledText } from './talk-state.mjs';
import { rowGone } from './held-file.mjs';

export const VERDICT_NOTE = '\n\n---\nEnd the answer with one line, '
  + `exactly: Verdict: pass  or  Verdict: returned\n${FINDINGS_NOTE}\n`;

/** True unless the answer's last verdict line says pass. */
export const returnedBy = (text) => ([...text.matchAll(
  /^\W*Verdict:\s*(pass|returned)\W*$/gim)].at(-1)?.[1] ?? 'returned')
  .toLowerCase() === 'returned';

/** True where the review's last verdict line says it is not passed. */
const returnedSaid = (text) => /^(returned|changes-asked)$/i.test([
  ...text.matchAll(
    /^\W*Verdict:\s*(pass|approved|returned|changes-asked)\W*$/gim)]
  .at(-1)?.[1] ?? '');

/** The line of a review that passed with nothing ever refused. */
const NO_TALK = 'none nothing-refused';

/** The footer line that says where the review's talk stands. */
export const talkLine = (talk) => (talk ? `Talk: ${talk.id} ${
  !talk.acted && ruledStop(talk) ? 'stopped' : talk.state}\n`
  : `Talk: ${NO_TALK}\n`);

/** The maker's own work on a new ruling: it has the whole of it and writes
 * what the next take is to be made from. Asked once; kept in `file`. */
async function nextAsk(talk, a, say, file, review) {
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const work = fileWork(review, ...a.media);
  const made = String(await say(a.maker, { ...await agentSeat(a.maker),
    channel: talk.channel, files: workRead(work).files,
    task: `The manager ruled that your work does not stand. The ruling, in `
      + `full:\n${orderText(talk, work)}\nWrite, in full, what the next take `
      + 'is to be made from so that it meets the ruling.' })).trim();
  writeAtomic(file, made);
  return made;
}

/** The ruling the next take must meet, whole, for its maker; else ''. */
const owed = (talk) => (ruledStop(talk) && !talk.acted
  ? `\nThe manager's ruling, to be met by the next take:\n${
    ruledText(talk)}\n` : '');

/** The review file's part on a ruling not yet met. */
const owedWith = async (talk, a, say, file, review) => (owed(talk)
  ? `${owed(talk)}\nThe maker's ask for that take:\n${
    await nextAsk(talk, a, say, file, review)}\n` : '');

/** One row on the order's file for the account manager, while no take has
 * met the ruling, or the ruling could not lift what was found: the take
 * itself is made by the step's worker. */
function holdFor(a, talk, unlifted) {
  if (!(owed(talk) || unlifted) || !a.order || !fs.existsSync(a.order)) return;
  const order = JSON.parse(fs.readFileSync(a.order, 'utf8'));
  const rows = order.approvals ?? [];
  const why = unlifted ? `${talk.id} is held: ${unlifted}`
    : onFile(talk) ? `${talk.id} is held: ${fileSaid(talk)} ${byCommand()}`
      : handInWhy(talk, a.maker);
  const row = heldRow({ order: a.job, matter: talk.id, seat: a.maker,
    at: new Date().toISOString(), why, clock: !unlifted });
  const mine = (r) => r.kind === 'held' && r.matter === talk.id;
  // one row, saying what holds it now
  if (rows.some((r) => mine(r) && r.why === row.why)) return;
  order.approvals = [...rows.filter((r) => !mine(r)), row];
  writeAtomic(a.order, `${JSON.stringify(order, null, 2)}\n`);
}

/** Ends the review file with the talk's line, replacing an earlier one. */
export function stampTalk(file, talk) {
  const text = fs.readFileSync(file, 'utf8')
    .replace(/Talk: \S+ \S+\s*$/, '');
  fs.writeFileSync(file, text + talkLine(talk));
}

const takeOf = (media) => media.reduce((h, f) => h.update(
  fs.existsSync(f) ? fs.readFileSync(f) : ''), createHash('sha256'))
  .digest('hex');

/** A talk's id as part of a file name: each ruling keeps its own files. */
const fileOf = (id) => id.replace(/[^\w#.-]+/g, '_');

/** A changed file is the maker's new take: it meets the ruling once the
 * one who asked says so in own words. The same file closes nothing. */
const newTake = (marks, a, say, review) => Object.assign(async (order, t) => {
  const mark = `${marks}-${fileOf(t.id)}`;
  const now = takeOf(a.media);
  const seen = fs.existsSync(mark) ? fs.readFileSync(mark, 'utf8') : '';
  if (now === seen) return LATER;
  const keep = () => {
    fs.mkdirSync(path.dirname(mark), { recursive: true });
    fs.writeFileSync(mark, now);
  };
  if (!seen) {
    keep();
    return LATER;
  }
  const yes = await askerCheck(t, async (task) => say(a.role,
    { ...await agentSeat(a.role), task, channel: t.channel }),
  { ruling: order, review });
  // an accepted take is not marked: a run that dies here asks again
  if (!yes) {
    keep();
    // two takes are paid in all, the first and this: held, no third
    t.turns.push({ by: t.to, kind: 'event', refusal: true,
      text: 'No further take is bought: two are made.',
      at: new Date().toISOString() });
  }
  return yes ? { event: 'New work came on the ruling.' } : { nothing: true };
// a take is a paid make: the look is counted before it is asked
}, { counted: true });

/** Before anything is asked or paid: where a ruled piece still waits and
 * the files handed in are no new take, why; else ''. A file that is empty,
 * cut or gone holds the talk, and its row names it. */
export function noNewTake(a) {
  const marks = path.join(path.dirname(path.resolve(a.out)),
    `${a.job}-${a.step}`);
  const { talks, save } = talksAt(`${marks}.talks.json`);
  const talk = latestTalk(talks, `${a.job}/${a.step}/media-review`);
  // a ruling still being confirmed is the talk's to finish
  if (!talk?.prints || talk.state !== 'confirmed' || !owed(talk)) return '';
  const changed = changedSince(talk.prints);
  if (changed && !rulable(changed)) {
    const at = new Date().toISOString();
    Object.assign(talk, heldOnFile(talk, changedSays(changed), at).talk);
    save();
    holdFor(a, talk);
    return fileSaid(talk);
  }
  const mark = `${marks}.ruled-take-${fileOf(talk.id)}`;
  const seen = fs.existsSync(mark) && fs.readFileSync(mark, 'utf8')
    === takeOf(a.media);
  if (changed && !seen) return '';
  holdFor(a, talk);
  return 'no new take was handed in: the ruled piece waits';
}

/** Runs the talk for one judgement: { talk, line } where `line` goes to
 * the review file's footer. `a`: the command's arguments. */
export async function mediaTalk({ a, text, returned, say }) {
  const { talks, save } = talksAt(path.join(path.dirname(path.resolve(
    a.out)), `${a.job}-${a.step}.talks.json`));
  // the manager is told what their word cannot lift
  const hard = returned ? cannotLift(findingsOf(text)) : '';
  const lines = hard ? `${text.trim()}\n${hard}` : text.trim();
  const files = a.media.map((f) => path.basename(f)).join(', ') || a.step;
  const base = `${a.job}/${a.step}/media-review`;
  const mark = path.join(path.dirname(path.resolve(a.out)),
    `${a.job}-${a.step}.ruled-take`);
  // a "stands" that lifted nothing is filed: the same take is not asked
  // about or bought again, however often it runs
  const spent = `${mark}-hard`;
  const before = latestTalk(talks, base);
  const same = hard && before?.stands === true && fs.existsSync(spent)
    && fs.readFileSync(spent, 'utf8') === takeOf(a.media);
  const talk = same ? before : await judgeTalk(talks, {
    base, channel: 'media-review',
    opener: a.role, answerer: a.maker, event: 'opener',
    material: () => fileWork(lines, ...a.media),
    about: `Handed over for the ${a.step} judgement: ${files}.`,
    // the judge's own words only: what code adds is shown, never said by it
    look: async () => ({ settled: !returned, words: text.trim() }),
    up: upSeats(say, newTake(mark, a, say, lines)), save });
  const unlifted = hard && talk?.stands === true ? hard : '';
  if (unlifted) {
    fs.mkdirSync(path.dirname(spent), { recursive: true });
    fs.writeFileSync(spent, takeOf(a.media));
  }
  // a met ruling keeps no row, whichever run met it or died doing so
  for (const met of talks.filter((t) => t.acted)) rowGone(a.order, met.id);
  holdFor(a, talk, unlifted);
  if (talk?.state === 'confirmed' && !owed(talk) && !unlifted) {
    rowGone(a.order, base);
  }
  const asked = `${mark}-ask-${fileOf(talk?.id ?? '')}`;
  return { talk, unlifted,
    line: `${await owedWith(talk, a, say, asked, lines)}${talkLine(talk)}` };
}

/** Why a review file's talk still holds its step, or ''. The talk line
 * is the file's last line; a file without one is refused. `record`: the
 * review's own, filed beside it. */
export function reviewTalkFault(text, record) {
  const m = /(?:^|\n)Talk: (\S+) (\S+)\s*$/.exec(text);
  if (!m) return 'the review file has no Talk: line';
  if (`${m[1]} ${m[2]}` === NO_TALK) return '';
  // whatever way its talk ended, a returned review keeps what is hard
  if (m[2] === 'confirmed') {
    return returnedSaid(text.slice(0, m.index))
      ? cannotLift(record?.findings) : '';
  }
  return m[2] === 'stopped' ? `the ruling of talk ${m[1]} stops the work`
    : `talk ${m[1]} is ${m[2]}, not confirmed`;
}
