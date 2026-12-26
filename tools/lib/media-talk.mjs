// The media-review channel (org/talk-channels.json): the creative
// director's judgement of a maker's work is one talk, kept beside the
// review files. A returned work stays open until the director passes a
// new version, or the ruling after three returns settles it.
import { createHash } from 'node:crypto';
import { fileWork } from './ruling-case.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { heldRow } from './held-row.mjs';
import { judgeTalk, ruledStop, talksAt, upSeats } from './judge-talk.mjs';
import { askerCheck } from './talk-seat.mjs';
import { agentSeat } from './talk-seats.mjs';
import { withFile } from './file-lock.mjs';
import { keepJson, LATER, readKept } from './talks.mjs';
import { rowGone } from './held-file.mjs';

export const VERDICT_NOTE = '\n\n---\nEnd the answer with one line, '
  + 'exactly: Verdict: pass  or  Verdict: returned\nTo pass the very '
  + 'files you returned, first withdraw the finding on purpose, on its own '
  + 'line: Withdrawn: <why it no longer stands>\n';

/** True where the review takes its finding back: at least three words
 * on that line, not the note's own placeholder. */
const withdrawn = (text) => [...text.matchAll(
  /^[ \t>*_#`-]*Withdrawn[ \t*_]*:(.*)$/gim)].some(([, line]) => {
  const why = line.replace(/<[^>]*>|why it no longer stands/gi, '');
  return (why.match(/\p{L}[\p{L}\p{M}]*/gu)?.length ?? 0) >= 3;
});

/** The talk a pass may not close: it passes bytes that were returned and
 * withdraws nothing, so unchanged work would pass as changed. */
function barePass(file, talks, own, a, returned, text) {
  const take = takeOf(a.media);
  const before = readKept(file, []);
  if (returned) {
    if (!before.includes(take)) keepJson(file, [...before, take]);
    return undefined;
  }
  if (!before.includes(take) || withdrawn(text)) return undefined;
  const mine = talks.filter((t) => t.id.startsWith(own));
  return mine.findLast((t) => t.state !== 'confirmed'
    || (ruledStop(t) && !t.acted)) ?? mine.at(-1);
}

/** Bytes a confirmed talk accepted are no longer returned ones. */
function accepted(file, a) {
  const take = takeOf(a.media);
  withFile(file, () => keepJson(file, readKept(file, [])
    .filter((x) => x !== take)));
}

/** A closed talk keeps no row, whichever run closed it. */
function dropRows(a, talks, own) {
  const last = new Map(talks.filter((t) => t.id.startsWith(own))
    .map((t) => [t.id, t]));
  for (const t of last.values()) {
    if (t.state === 'confirmed' && !owed(t)) rowGone(a.order, t.id);
  }
}

/** True unless the answer's last verdict line says pass. */
export const returnedBy = (text) => ([...text.matchAll(
  /^\W*Verdict:\s*(pass|returned)\W*$/gim)].at(-1)?.[1] ?? 'returned')
  .toLowerCase() === 'returned';

/** The line of a review that passed with nothing ever refused. */
const NO_TALK = 'none nothing-refused';

/** The footer line that says where the review's talk stands. */
export const talkLine = (talk) => (talk ? `Talk: ${talk.id} ${
  !talk.acted && ruledStop(talk) ? 'stopped' : talk.state}\n`
  : `Talk: ${NO_TALK}\n`);

/** The maker's own work on a new ruling: it has the whole of it and writes
 * what the next take is to be made from. Asked once; kept in `file`. */
async function nextAsk(talk, a, say, file) {
  const ruling = talk.turns.findLast((t) => t.kind === 'ruling').text;
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const made = String(await say(a.maker, { ...await agentSeat(a.maker),
    channel: talk.channel,
    task: `The manager ruled that your work does not stand. The ruling, in `
      + `full:\n${ruling}\nWrite, in full, what the next take is to be made `
      + 'from so that it meets the ruling.' })).trim();
  writeAtomic(file, made);
  return made;
}

/** The ruling the next take must meet, whole, for its maker; else ''. */
const owed = (talk) => (ruledStop(talk) && !talk.acted
  ? `\nThe manager's ruling, to be met by the next take:\n${
    talk.turns.findLast((t) => t.kind === 'ruling').text}\n` : '');

/** The review file's part on a ruling not yet met. */
const owedWith = async (talk, a, say, file) => (owed(talk)
  ? `${owed(talk)}\nThe maker's ask for that take:\n${
    await nextAsk(talk, a, say, file)}\n` : '');

/** A talk that holds delivery always has its row, which names it. */
function holdFor(a, talk) {
  if (owed(talk)) {
    fileRow(a, talk.id,
      `${talk.id} is held until a new take meets the ruling`);
  } else if (talk && talk.state !== 'confirmed') {
    fileRow(a, talk.id, `${talk.id} holds delivery: not yet confirmed`);
  }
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

/** Each take is noted, as it is filed, with how many rulings stood then:
 * that order says whether it can answer one, whatever its file's time. */
function noteTake(file, a, rulings) {
  withFile(file, () => {
    const notes = readKept(file, {});
    const take = takeOf(a.media);
    if (notes[take] === undefined) keepJson(file, { ...notes,
      [take]: rulings });
  });
}
const rulingsOf = (t) => t?.turns.filter((x) => x.kind === 'ruling')
  .length ?? 0;

/** A changed file is the maker's new take: it meets the ruling once the
 * one who asked says so in own words. The same file closes nothing. */
const newTake = (marks, a, say, review) => Object.assign(async (order, t) => {
  const mark = `${marks}-${fileOf(t.id)}`;
  const now = takeOf(a.media);
  // only a take made after the ruling is a try on it; a take filed
  // before takes were noted goes by its files' time
  const noted = readKept(`${marks}-takes.json`, {})[now];
  const ruled = Date.parse(t.turns.findLast((x) => x.kind === 'ruling').at);
  const early = noted === undefined ? a.media.every((f) => fs.statSync(f, {
    throwIfNoEntry: false })?.mtimeMs < ruled) : noted < rulingsOf(t);
  const seen = fs.existsSync(mark) ? fs.readFileSync(mark, 'utf8') : '';
  if (now === seen) return LATER;
  if (early) {
    fs.mkdirSync(path.dirname(mark), { recursive: true });
    fs.writeFileSync(mark, now);
    return LATER;
  }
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

/** The piece judged is what the order asked for, the step and the item's
 * id, never its files: a new take under a new name is the same piece. */
function pieceOf(a) {
  if (!String(a.piece ?? '').trim()) {
    throw new Error('media-review: name the piece (--piece <the item\'s id '
      + 'in the order>)');
  }
  return String(a.piece).trim().replace(/[\s:#@]+/g, '_');
}

/** The talk base of this judgement: the piece's open or ruled talk, else
 * one named after the piece and the print of the version judged. Another
 * piece's talk is never taken up. */
function baseOf(talks, own, a) {
  const had = talks.findLast((t) => t.id.startsWith(own)
    && (t.state !== 'confirmed' || (ruledStop(t) && !t.acted)));
  return had ? had.id.split('#')[0]
    : `${own}${takeOf(a.media).slice(0, 12)}`;
}

/** The talk on file from before talks named their piece that still holds
 * something: this piece's where it was handed the same files. */
function nameless(talks, stem, a) {
  const old = talks.findLast((t) => t.id.split('#')[0] === stem
    && (t.state !== 'confirmed' || (ruledStop(t) && !t.acted)));
  if (!old) return {};
  const names = a.media.map((f) => path.basename(f)).join(', ');
  return old.question.endsWith(`: ${names}.`) ? { mine: old }
    : { other: old };
}

/** The talk file, read and merged by talk id under its one lock, so two
 * pieces judged at once keep both talks. */
function pieceStore(file, base) {
  const { talks } = talksAt(file);
  const own = (t) => t.id.split('#')[0] === base();
  return { talks, save: () => withFile(file, () => {
    const filed = readKept(file, []);
    const ids = new Set(talks.filter(own).map((t) => t.id));
    keepJson(file, [...filed.filter((t) => !ids.has(t.id)),
      ...talks.filter(own)]);
  }) };
}

/** One row on the order's file for the account manager. */
function fileRow(a, matter, why) {
  if (!a.order || !fs.existsSync(a.order)) return;
  withFile(a.order, () => writeRow(a, matter, why));
}

function writeRow(a, matter, why) {
  const order = JSON.parse(fs.readFileSync(a.order, 'utf8'));
  const rows = order.approvals ?? [];
  if (rows.some((r) => r.kind === 'held' && r.matter === matter)) return;
  order.approvals = [...rows, heldRow({ order: a.job, matter,
    seat: a.maker, at: new Date().toISOString(), why })];
  writeAtomic(a.order, `${JSON.stringify(order, null, 2)}\n`);
}

/** Runs the talk for one judgement: { talk, line } where `line` goes to
 * the review file's footer. `a`: the command's arguments. */
export async function mediaTalk({ a, text, returned, say }) {
  const stem = `${a.job}/${a.step}/media-review`;
  const piece = pieceOf(a);
  let base;
  const { talks, save } = pieceStore(path.join(path.dirname(path.resolve(
    a.out)), `${a.job}-${a.step}.talks.json`), () => base);
  const lines = text.trim();
  const files = a.media.map((f) => path.basename(f)).join(', ') || a.step;
  const old = nameless(talks, stem, a);
  // whose an old talk is cannot be told: no pass goes beside it
  if (old.other && !returned) {
    fileRow(a, old.other.id, `${old.other.id} names no piece: no pass is `
      + 'taken until a person rules on it');
    return { talk: old.other, line: talkLine(old.other) };
  }
  base = old.mine ? old.mine.id.split('#')[0]
    : baseOf(talks, `${stem}:${piece}@`, a);
  const mark = path.join(path.dirname(path.resolve(a.out)),
    `${a.job}-${a.step}.ruled-take`);
  const own = base.split('@')[0] === base ? base
    : `${base.split('@')[0]}@`;
  const back = `${mark}-returned.json`;
  const bare = barePass(back, talks, own, a, returned, text);
  if (bare) {
    fileRow(a, bare.id, `${bare.id} is held: its returned take was passed `
      + 'with the finding not withdrawn');
    const held = bare.state === 'confirmed'
      ? { ...bare, state: 'returned' } : bare;
    return { talk: held, line: talkLine(held) };
  }
  noteTake(`${mark}-takes.json`, a, rulingsOf(talks.findLast((t) =>
    t.id.split('#')[0] === base)));
  const talk = await judgeTalk(talks, {
    base, channel: 'media-review',
    opener: a.role, answerer: a.maker, event: 'opener',
    material: () => fileWork(lines, ...a.media),
    about: `Handed over for the ${a.step} judgement: ${files}.`,
    look: async () => ({ settled: !returned, words: lines }),
    up: upSeats(say, newTake(mark, a, say, lines)), save });
  holdFor(a, talk);
  if (talk?.state === 'confirmed' && !owed(talk)) accepted(back, a);
  dropRows(a, talks, own);
  const asked = `${mark}-ask-${fileOf(talk?.id ?? '')}`;
  return { talk,
    line: `${await owedWith(talk, a, say, asked)}${talkLine(talk)}` };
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
