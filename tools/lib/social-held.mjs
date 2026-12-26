// The held rows of a social piece (tools/lib/held-row.mjs): every piece's
// talks carry the same ids, so a row's matter is `piece/talk`. The host
// raises the alarm from the row; its answer is carried back here.
import { faceAnswered } from './social-set-face.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileHeldIn } from './held-file.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { sweepHeld } from './held-sweep.mjs';
import { releaseFile, releaseRow } from './talk-release.mjs';
import { goOn, stopWish } from './wish-judge.mjs';

const orderFile = (dir) => path.join(dir, 'order.json');
const pieceFile = (dir, piece) => path.join(dir, `talks-${piece}.json`);
const keyed = (file, id) => {
  // the talks of one piece, or comment, share its row
  if (/^(wish-passed|comment-sort)\.json$/.test(path.basename(file))) {
    return id.split('#')[0];
  }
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

/** The answer to a row's alarm: its talk reopened, the row taken away. */
export async function releasePiece(dir, job, said) {
  if (said.matter.startsWith('set-face/')) return faceAnswered(dir, said);
  if (said.stop || said.goOn) {
    const file = path.join(dir, 'talks', said.matter.startsWith(
      'comment-sort/') ? 'comment-sort.json' : 'wish-passed.json');
    return (said.stop ? stopWish : goOn)(file, job, said);
  }
  // the clock only asks again: a held reading keeps its row until it is
  // read or stopped
  if (said.clock && /^(wish-judge|comment-sort)\//.test(said.matter)) {
    const name = said.matter.startsWith('comment-sort/') ? 'comment-sort'
      : 'wish-passed';
    return releaseFile(path.join(dir, 'talks', `${name}.json`), '', 'clock',
      said.matter, [], true);
  }
  const [piece, ...talk] = said.matter.split('/');
  if (!talk.length || !fs.existsSync(pieceFile(dir, piece))) {
    return releaseRow(orderFile(dir), job, said);
  }
  releaseFile(pieceFile(dir, piece), said.words, said.by, talk.join('/'),
    [], said.clock);
  changeRows(orderFile(dir), job, said.matter, () => null);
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
  if (made?.ok) return made;
  const marked = sweepHeld(orderFile(dir), job, { key: keyed });
  const rows = marked(openRows(orderFile(dir), job));
  if (rows.length) {
    return { ok: false, code: 'held', held: rows,
      message: rows.map((r) => r.why).join('; ') };
  }
  if (fault) throw fault;
  return made;
}
