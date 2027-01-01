// What the concept preview keeps between runs: its paid pictures, the
// row of a concept with no make left, and the print a pass is kept under.
import fs from 'node:fs';
import path from 'node:path';
import { anyLeftToClock } from './talk-left.mjs';
import { readKept } from './talks.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { recordMade } from './picture-record.mjs';
import { fitting, mayBuy, pendingOf, print, releasedNote, spentRow }
  from './paid-pictures.mjs';
import { ENDPOINT } from './preview-image.mjs';

/** The pictures on file that fit the concept as it is drawn now. */
export const mine = (k) => fitting(k.paid, k.drawn);

/** A filed picture as the round's own, with the record of who made it. */
export function shown(k, entry) {
  const png = path.join(k.dir, 'preview.png');
  writeAtomic(png, fs.readFileSync(path.join(k.dir, entry.file)));
  recordMade(png, entry);
  return { png, prompt: entry.prompt, entry };
}

/** Where the row of a concept with its makes spent lies. */
export const spentAt = (c, i, k) => ({ job: i.job, dir: k.dir,
  root: i.jobsRoot ?? process.env.MF_JOBS_ROOT,
  matter: `preview-makes:${i.job}/preview-${c.id}` });

/** Where the gate's row of a concept lies. */
export const gateAt = (c, i, k) => ({ job: i.job, dir: k.dir,
  root: i.jobsRoot ?? process.env.MF_JOBS_ROOT, piece: `concept ${c.id}` });

/** Held with no make left to buy: the Account Manager's one row. */
export async function told(c, i, k, reasons) {
  const gate = k.paid.gate?.drawn === k.drawn;
  if (!k.ruled && !gate && mayBuy(k.paid, k.drawn, k.talks())) return;
  // a take the paid door holds has the door's row
  if (pendingOf(k.paid, k.drawn)) return;
  // and a talk the clock can still move has its own
  const talks = k.talks().flatMap((f) => [readKept(f, [])].flat());
  if (await anyLeftToClock(talks)) return;
  const note = releasedNote(k.paid);
  if (note && !reasons.includes(note)) reasons.push(note);
  spentRow({ ...spentAt(c, i, k), ledger: k.paid.file,
    why: `the preview of concept ${c.id} is held, ${gate
      ? 'its prompt was refused twice and a release writes it once more'
      : 'no paid picture is left'}: ${reasons.join('; ')}` });
}

/** The row of a concept passed before, where nothing it was made from or
 * judged on has changed: no call, no cost. */
export function keptBefore(k, detail) {
  const kept = k.paid.kept;
  if (kept?.print !== k.print
    || !fs.existsSync(path.join(k.dir, kept.file))) return undefined;
  shown(k, mine(k).find((p) => p.file === kept.file));
  const row = { ...kept.row, costUsd: 0 };
  detail.set(row, { calls: k.calls });
  return row;
}

/** What is drawn (`drawn`: a picture on file fits only this), the
 * client's declared changes, and with them all it is judged on (`print`).
 * The owner's words asking for a change stay until he says others. */
export function printsOf(c, i, k, said, guides) {
  if (k.fix.length && JSON.stringify(k.fix) !== JSON.stringify(k.paid.said)) {
    k.paid.said = k.fix;
    k.paid.save();
  }
  const words = k.paid.said ?? [];
  const amended = i.order.amendments ?? [];
  const drawn = print(said, k.labels, k.refs, words);
  // each run's own record is listed there, and is nothing it judges
  const shared = i.shared.replace(/^Held by the order so far: .*$/m, '');
  return { drawn, fix: words,
    change: words.length || amended.length
      ? print(amended, words) : undefined,
    print: print(drawn, i.order.orderId, c, ENDPOINT, i.model, i.system,
      shared, i.context, i.pf, i.suite, i.limit, i.sector, i.judge,
      i.order.judgeBy, guides) };
}
