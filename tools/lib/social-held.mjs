// The held rows of a social piece (tools/lib/held-row.mjs): every piece's
// talks carry the same ids, so a row's matter is `piece/talk`. The host
// raises the alarm from the row; its answer is carried back here.
import fs from 'node:fs';
import path from 'node:path';
import { fileHeldIn } from './held-file.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { sweepHeld } from './held-sweep.mjs';
import { holdIn } from './needed-file.mjs';
import { talkFiles } from './talk-files.mjs';
import { liftRead } from './talk-gate.mjs';
import { afterRelease } from './held-join.mjs';
import { releaseFile, releaseRow } from './talk-release.mjs';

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

/** The answer to a row's alarm: its talk reopened, the row taken away. */
export async function releasePiece(dir, job, said) {
  const [piece, ...talk] = said.matter.split('/');
  if (!talk.length || !fs.existsSync(pieceFile(dir, piece))) {
    return releaseRow(orderFile(dir), job, said);
  }
  releaseFile(pieceFile(dir, piece), said.words, said.by, talk.join('/'),
    [], said.clock);
  changeRows(orderFile(dir), job, said.matter, afterRelease);
}

const PAPER = 'social-paper';
// a broken talk file has its row from the sweep
const LOST = /unreadable: .*/s;

/** The file a make could not read, on its one row; read again, it goes. */
function paperRow(dir, job, said) {
  const lost = LOST.exec(said ?? '')?.[0];
  holdIn(dir, job, lost ? [`${lost}: put it back or mend it; nothing is `
    + 'bought until then'] : [], PAPER);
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
    ?? made?.message ?? ''));
  if (made?.ok) {
    // a talk file that reads again ends its row on a good make too
    liftRead(dir, talkFiles(dir));
    return made;
  }
  const marked = sweepHeld(orderFile(dir), job, { key: keyed });
  const rows = marked(openRows(orderFile(dir), job));
  if (rows.length) {
    return { ok: false, code: 'held', held: rows,
      message: rows.map((r) => r.why).join('; ') };
  }
  if (fault) throw fault;
  return made;
}
