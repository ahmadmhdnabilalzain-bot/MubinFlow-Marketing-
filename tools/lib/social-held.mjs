// The held rows of a social piece (tools/lib/held-row.mjs): every piece's
// talks carry the same ids, so a row's matter is `piece/talk`. The host
// raises the alarm from the row; its answer is carried back here.
import { faceAnswered } from './social-set-face.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileHeldIn } from './held-file.mjs';
import { endSilentAsks } from './ask-over.mjs';
import { changeRows, openRows, orderRows } from './held-rows.mjs';
import { sweepHeld } from './held-sweep.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { holdIn, unreadOf } from './needed-file.mjs';
import { talkFiles } from './talk-files.mjs';
import { liftRead } from './talk-gate.mjs';
import { afterRelease } from './held-join.mjs';
import { releaseFile, releaseRow } from './talk-release.mjs';
import { refuseAnswered } from './release-guard.mjs';
import { goOn, stopWish } from './wish-judge.mjs';

const orderFile = (dir) => path.join(dir, 'order.json');
const pieceFile = (dir, piece) => path.join(dir, `talks-${piece}.json`);
const keyed = (file, id) => {
  const m = /^talks-(.+)\.json$/.exec(path.basename(file));
  return m ? `${m[1]}/${id}` : id;
};
const ofPiece = (dir, job, piece) => openRows(orderFile(dir), job)
  .filter((r) => r.matter.startsWith(`${piece}/`));

export const heldAt = (dir, piece) => ({ dir,
  key: (id) => `${piece}/${id}` });

/** A held piece's rows; where no talk holds it, one for the piece. */
export function pieceRows(dir, job, piece, seat, why) {
  sweepHeld(orderFile(dir), job, { key: keyed });
  if (!ofPiece(dir, job, piece).length) {
    fileHeldIn(dir, { order: job, matter: `${piece}/copy-deliverable`,
      seat, why: `${piece} is held: ${why}` });
  }
  return ofPiece(dir, job, piece);
}

export function dropRows(dir, job, piece) {
  for (const r of ofPiece(dir, job, piece)) {
    changeRows(orderFile(dir), job, r.matter, () => null);
  }
}

/** The order is delivered: the asks a silent seat left waiting in the
 * job's folder `dir` are ended (ask-over.mjs); every other row stays. */
export const askedRowsOver = (dir) => endSilentAsks(dir);

/** The answer to a row's alarm: its talk reopened, the row taken away. */
export async function releasePiece(dir, job, said) {
  if (said.matter.startsWith('set-face/')) return faceAnswered(dir, said);
  if (said.stop || said.goOn) {
    const file = path.join(dir, 'talks', said.matter.startsWith(
      'comment-sort/') ? 'comment-sort.json' : 'wish-passed.json');
    return (said.stop ? stopWish : goOn)(file, job, said);
  }
  // the clock only runs the step again: the row stays until it is read
  if (said.clock && /^(wish-judge|comment-sort)\//.test(said.matter)) return;
  const [piece, ...talk] = said.matter.split('/');
  if (!talk.length || !fs.existsSync(pieceFile(dir, piece))) {
    return releaseRow(orderFile(dir), job, said);
  }
  refuseAnswered(orderFile(dir), job, said);
  releaseFile(pieceFile(dir, piece), said.words, said.by, talk.join('/'),
    [], said.clock);
  changeRows(orderFile(dir), job, said.matter, afterRelease);
}

const PAPER = 'social-paper';
// a paid file gone or cut: what the row's release does
const BUY_AGAIN = [
  [/\(it is gone\)/, 'releasing this row buys it once more'],
  [/the (paid file|kept picture|kept screens record) .*\(it is not whole\)/,
    'put it back, or releasing this row buys it once more'],
];
// a broken talk file has its row from the sweep
const LOST = /unreadable: .*/s;

/** What makes of this order could not read, kept until each reads. */
const unreadAt = (dir) => path.join(dir, 'social-paper.json');

function unreadKept(dir) {
  try {
    return JSON.parse(fs.readFileSync(unreadAt(dir), 'utf8'));
  } catch {
    return {};
  }
}

/** The files the order's makes could not read, on its one row. A file
 * leaves it only when that file reads; the brief, when a make succeeds. */
function paperRow(dir, job, said, made) {
  const had = unreadKept(dir);
  const now = Object.fromEntries(Object.entries(had).filter(([key]) => (
    key === 'brief' ? !made : unreadOf('file', key) !== null)));
  const found = LOST.exec(said)?.[0];
  const key = found
    && /^unreadable: [^\n]*? (\/.*?) cannot be read/.exec(found)?.[1];
  // an unreadable .json has its one row from the sweep
  const lost = key?.endsWith('.json') && !found.includes('(it is gone)')
    ? undefined : found;
  if (lost) {
    now[key ?? 'brief'] = `${lost}: ${BUY_AGAIN.find(([is]) => is.test(lost))
      ?.[1] ?? 'put it back or mend it; nothing is bought until then'}`;
  }
  if (!lost && Object.keys(had).length === 0) return;
  if (Object.keys(now).length) {
    fs.mkdirSync(dir, { recursive: true });
    writeAtomic(unreadAt(dir), `${JSON.stringify(now, null, 1)}\n`);
  } else fs.rmSync(unreadAt(dir), { force: true });
  const gone = Object.entries(now)
    .filter(([, why]) => why.includes('buys it once more')).map(([key]) => key);
  holdIn(dir, job, Object.values(now), PAPER,
    gone.length ? { gone } : {});
}

const heldAs = (rows) => ({ ok: false, code: 'held', held: rows,
  message: rows.map((r) => r.why).join('; ') });

/** The rows of the order's sends that went out and got no answer. */
export const lostSends = (dir, job) => orderRows(orderFile(dir), job)
  .filter((r) => r.lost);

/** `run`, whatever it made or threw, is `as(rows)` while a send of the
 * order has no answer: a stand-in is never passed over it. */
export async function unlessLost(dir, job, run, as = heldAs) {
  let made;
  try {
    made = await run();
  } catch (e) {
    const rows = lostSends(dir, job);
    if (!rows.length) throw e;
    return as(rows);
  }
  const rows = lostSends(dir, job);
  return rows.length ? as(rows) : made;
}

/** A video's make: held by a lost send or by its film, it answers with
 * the row, so a held piece always has one. */
export const heldVideo = (dir, job, run) => unlessLost(dir, job,
  () => run().catch((e) => {
    if (!e.held) throw e;
    return { held: [e.held] };
  }), (held) => ({ held }));

/** The sends a piece's redraw lost, kept until it is drawn again. */
const redrawAt = (dir, id) => path.join(dir, `redraw-${id}.json`);
const heldPiece = (rows) => ({ ok: false, held: true, rows,
  reasons: rows.map((r) => r.why) });

/** Where piece `id` stands on such a redraw: the held answer while its
 * send has none, 'due' once answered (it is drawn again), else null. */
export function redrawOwed(dir, job, id) {
  if (!fs.existsSync(redrawAt(dir, id))) return null;
  const kept = JSON.parse(fs.readFileSync(redrawAt(dir, id), 'utf8'));
  const rows = lostSends(dir, job).filter((r) => kept.includes(r.matter));
  return rows.length ? heldPiece(rows) : 'due';
}

export const redrawDone = (dir, id) =>
  fs.rmSync(redrawAt(dir, id), { force: true });

/** `run`, the judging of piece `id` with the redraws it asks for: a send
 * it loses holds that piece, whatever was judged meanwhile. */
export async function holdingRedraw(dir, job, id, run) {
  const before = new Set(lostSends(dir, job).map((r) => r.matter));
  const lost = () => lostSends(dir, job)
    .filter((r) => !before.has(r.matter));
  let got;
  try {
    got = await run();
  } catch (e) {
    if (!lost().length) throw e;
  }
  const rows = lost();
  if (!rows.length) return got;
  writeAtomic(redrawAt(dir, id), JSON.stringify(rows.map((r) => r.matter)));
  return heldPiece(rows);
}

/** The make step: a held talk anywhere in the order's folder has its row
 * before the step says it could not go on. */
export async function heldMake(dir, job, run) {
  let made;
  let fault;
  try {
    made = await run();
  } catch (e) {
    fault = e;
  }
  paperRow(dir, job, made?.ok ? '' : String(fault?.message
    ?? made?.message ?? ''), made?.ok === true);
  if (made?.ok) {
    // a talk file that reads again ends its row on a good make too
    liftRead(dir, talkFiles(dir));
    const lost = lostSends(dir, job);
    return lost.length ? heldAs(lost) : made;
  }
  const marked = sweepHeld(orderFile(dir), job, { key: keyed });
  const rows = marked(orderRows(orderFile(dir), job));
  // a silence is no hold: the order's clock runs the make again by itself
  if (rows.length && !fault?.noAnswer) return heldAs(rows);
  if (fault) throw fault;
  return made;
}
