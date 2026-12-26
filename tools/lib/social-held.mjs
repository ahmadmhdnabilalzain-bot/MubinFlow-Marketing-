// The held rows of a social piece (tools/lib/held-row.mjs): every piece's
// talks carry the same ids, so a row's matter is `piece/talk`. The host
// raises the alarm from the row; its answer is carried back here.
import path from 'node:path';
import { fileHeldIn } from './held-file.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { releaseFile } from './talk-release.mjs';

const orderFile = (dir) => path.join(dir, 'order.json');
const ofPiece = (dir, job, piece) => openRows(orderFile(dir), job)
  .filter((r) => r.matter.startsWith(`${piece}/`));

export const heldAt = (dir, piece) => ({ dir,
  key: (id) => `${piece}/${id}` });

/** A held piece's rows; where no talk holds it, one for the piece. */
export function pieceRows(dir, job, piece, seat, why) {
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
export function releasePiece(dir, job, { matter, words, by }) {
  const [piece, ...talk] = matter.split('/');
  releaseFile(path.join(dir, `talks-${piece}.json`), words, by,
    talk.join('/'));
  changeRows(orderFile(dir), job, matter, () => null);
}
