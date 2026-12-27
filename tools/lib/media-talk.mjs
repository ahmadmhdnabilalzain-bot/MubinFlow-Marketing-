// The media-review channel (org/talk-channels.json): the creative
// director's judgement of a maker's work is one talk, kept beside the
// review files. A returned work stays open until the director passes a
// new version, or the ruling after three returns settles it.
import { createHash } from 'node:crypto';
import { fileWork } from './ruling-case.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { judgeTalk, ruledStop, talksAt, upSeats }
  from './judge-talk.mjs';
import { silentHeld } from './talk-ruling.mjs';
import { atHome } from './talk-home.mjs';
import { askerCheck } from './talk-seat.mjs';
import { agentSeat } from './talk-seats.mjs';
import { withFile } from './file-lock.mjs';
import { keepJson, LATER, readKept } from './talks.mjs';
import { rowGone, rowOn } from './held-file.mjs';
import { whyRefused } from './lift-gate.mjs';
import { accepted, returnedPrint, WITHDRAW_NOTE }
  from './media-withdrawal.mjs';

export const VERDICT_NOTE = '\n\n---\nEnd the answer with one line, '
  + 'exactly: Verdict: pass  or  Verdict: returned\n' + WITHDRAW_NOTE;

/** The talk a pass of held bytes does not close: the piece's open or
 * ruled one, else its last. */
function heldTalk(talks, own) {
  const mine = talks.filter((t) => t.id.startsWith(own));
  return mine.findLast((t) => t.state !== 'confirmed'
    || (ruledStop(t) && !t.acted)) ?? mine.at(-1);
}

/** A closed talk keeps no row, whichever run closed it: asked of the
 * talks as filed. */
function dropRows(a, file, own) {
  const last = new Map(readKept(file, []).filter((t) => t.id.startsWith(own))
    .map((t) => [t.id, t]));
  for (const t of last.values()) {
    if (t.state === 'confirmed' && !owed(t) && !unlifted(t)) {
      rowGone(a.order, t.id);
    }
  }
}

/** True unless the answer's last verdict line says pass. */
export const returnedBy = (text) => ([...text.matchAll(
  /^\W*Verdict:\s*(pass|returned)\W*$/gim)].at(-1)?.[1] ?? 'returned')
  .toLowerCase() === 'returned';

/** The line of a review that passed with nothing ever refused. */
const NO_TALK = 'none nothing-refused';

/** Ruled "stands" and nothing lifted (lift-ask.mjs): still held. */
const unlifted = (t) => t?.stands === true && t.lifted !== true;

const stateOf = (talk) => {
  return !talk.acted && ruledStop(talk) ? 'stopped' : marked(talk);
};
const marked = (t) => (unlifted(t) ? 'unlifted' : t.state);

/** The footer line that says where the review's talk stands. */
export const talkLine = (talk) => (talk
  ? `Talk: ${talk.id} ${stateOf(talk)}\n` : `Talk: ${NO_TALK}\n`);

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
  } else if (unlifted(talk)) {
    fileRow(a, talk.id, whyRefused(talk.id));
  } else if (talk && talk.state !== 'confirmed') {
    fileRow(a, talk.id, `${talk.id} holds delivery: not yet confirmed`);
  }
}

/** Ends the review file with the talk's line, replacing an earlier one. */
export function stampTalk(file, talk) {
  const text = fs.readFileSync(file, 'utf8')
    .replace(/Talk: \S+ \S+\s*$/, '');
  writeAtomic(file, text + talkLine(talk));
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
  const name = String(a.piece).trim();
  const safe = name.replace(/[\s:#@]+/g, '_');
  // two names are two pieces: a changed name carries its own print
  return safe === name ? safe : `${safe}~${createHash('sha256').update(name)
    .digest('hex').slice(0, 8)}`;
}

/** The talk base of this judgement: the piece's open or ruled talk, else
 * one named after the piece and the print of the version judged. Another
 * piece's talk is never taken up. */
function baseOf(talks, own, a) {
  // a held take's talk is taken up for those bytes alone
  const print = `${own}${takeOf(a.media).slice(0, 12)}`;
  const had = talks.findLast((t) => t.id.startsWith(own)
    && (t.state !== 'confirmed' || (ruledStop(t) && !t.acted)
      || (t.lifted === false && t.id.startsWith(print))));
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
  const had = JSON.stringify(order.approvals);
  rowOn(order, { order: a.job, matter, talk: matter, seat: a.maker, why });
  if (JSON.stringify(order.approvals) === had) return;
  writeAtomic(a.order, `${JSON.stringify(order, null, 2)}\n`);
}

const talksFile = (a) => path.join(path.dirname(path.resolve(a.out)),
  `${a.job}-${a.step}.talks.json`);
const stemOf = (a) => `${a.job}/${a.step}/media-review`;
const judgedFile = (a) => talksFile(a).replace(/talks\.json$/,
  `${pieceOf(a)}.judged.json`);

/** A talk that only waits: for a yes, a new take on a ruling, or a person
 * where nothing could be lifted. */
const waits = (t) => !!t && (silentHeld(t) || unlifted(t)
  || !['open', 'confirmed'].includes(t.state)
  || (ruledStop(t) && !t.acted));

export const keepJudgement = (a, judged) => writeAtomic(judgedFile(a),
  JSON.stringify({ ...judged, take: takeOf([a.task, ...a.media]) }));

/** The judgement already bought of this very work, while its talk waits;
 * else undefined: the work is judged. */
export function keptJudgement(a) {
  if (!fs.existsSync(judgedFile(a))) return undefined;
  const kept = JSON.parse(fs.readFileSync(judgedFile(a), 'utf8'));
  const own = `${stemOf(a)}:${pieceOf(a)}@`;
  const talk = talksAt(talksFile(a)).talks.findLast((t) =>
    t.id.startsWith(own));
  return kept.take === takeOf([a.task, ...a.media]) && waits(talk)
    ? kept : undefined;
}

/** Runs the talk for one judgement: { talk, line, unlifted } where `line`
 * goes to the review file's footer. `a`: the command's arguments. */
export async function mediaTalk({ a, text, returned, say }) {
  const stem = stemOf(a);
  const piece = pieceOf(a);
  let base;
  const file = talksFile(a);
  const { talks, save } = pieceStore(file, () => base);
  // a held talk files its row on the order the command names, for its job
  atHome(talks, { file: a.order ?? path.resolve(a.out), job: a.job });
  dropRows(a, file, `${stem}:${piece}@`);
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
  const own = base.includes('@') ? `${base.split('@')[0]}@` : base;
  const back = `${mark}-returned.json`;
  const print = returnedPrint(back, takeOf(a.media), returned, text);
  const bare = print === 'held' && heldTalk(talks, own);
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
  if (print === 'withdrawn' && talk?.state === 'confirmed' && !owed(talk)) {
    accepted(back, takeOf(a.media));
  }
  dropRows(a, file, own);
  // other bytes passed: the held take's row ends
  if (talk?.state === 'confirmed' && !owed(talk) && !unlifted(talk)) {
    for (const t of talks.filter((x) => x.id.startsWith(own))) {
      rowGone(a.order, t.id);
    }
  }
  const asked = `${mark}-ask-${fileOf(talk?.id ?? '')}`;
  return { talk, unlifted: unlifted(talk) ? whyRefused(talk.id) : '',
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
