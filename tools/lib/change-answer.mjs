// The Account Manager's answer on a held round's row (order-held.ts):
// go on is one more round for each answer, stop keeps it held, settled
// closes it with the site as the client had it. Their words stay with us.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { closeGateRow, gateRow } from './gate-row.mjs';
import { owing } from './change-owed.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { oneBuild } from './site-build/swap.mjs';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { finish, pictureMatter, reviewMatter } from './change-round.mjs';

export const ROUND_ROW = /^(build-review|change-picture)\/(\d+)$/;
const keptAt = (file, round) =>
  path.join(path.dirname(file), `change-before-${round}`);
const buildDir = (file) => path.resolve(path.dirname(file),
  buildOf(readOrderFile(file), file).dir);

const listAt = (file, round) => `${keptAt(file, round)}.files.json`;

/** Every file under `dir` with the hash of its bytes. */
function filesOf(dir) {
  return fs.readdirSync(dir, { recursive: true }).map(String)
    .filter((f) => fs.statSync(path.join(dir, f)).isFile()).sort()
    .map((f) => [f, crypto.createHash('sha256').update(fs.readFileSync(
      path.join(dir, f))).digest('hex')]);
}

const gone = (dir) => fs.rmSync(dir, { recursive: true, force: true });

/** `from` copied beside `to` and swapped in. What stands is moved aside,
 * never removed before the new one stands; run again after a death at any
 * step, it ends the same. */
function copyWhole(from, to) {
  const [part, old] = [`${to}.part`, `${to}.old`];
  gone(part);
  fs.cpSync(from, part, { recursive: true });
  if (fs.existsSync(to)) {
    gone(old);
    fs.renameSync(to, old);
  }
  fs.renameSync(part, to);
  gone(old);
}

/** The site as it stood when the round began, kept beside the order with
 * the list of its files. */
export function keepBefore(file, round) {
  const list = listAt(file, round);
  if (fs.existsSync(list)) return;
  const from = buildDir(file);
  copyWhole(from, keptAt(file, round));
  writeAtomic(list, JSON.stringify(filesOf(from)));
}

export function dropBefore(file, round) {
  fs.rmSync(listAt(file, round), { force: true });
  fs.rmSync(keptAt(file, round), { recursive: true, force: true });
}

/** True where the kept copy still holds every file of its list. */
function whole(file, round) {
  const kept = keptAt(file, round);
  const list = listAt(file, round);
  return fs.existsSync(list) && fs.existsSync(kept)
    && JSON.stringify(filesOf(kept)) === fs.readFileSync(list, 'utf8');
}

/** The folder and the records as they were before the round, and the
 * line the client is owed for it, the last two in one write. */
function restore(file, cr) {
  const order = readOrderFile(file);
  const records = order.records.slice(0, cr.records);
  // the folder is named by its record: a death may have left none there
  const { buildDir: dir } = buildRecordOf({ records }).rec;
  copyWhole(keptAt(file, cr.round), path.resolve(path.dirname(file), dir));
  writeOrderFile(file, owing({ ...order, records, superseded: [
    ...order.superseded ?? [], ...order.records.slice(cr.records)] },
  `settled/build-review/${cr.round}`, 'asItWas'));
}

/** One more round, or the picture asked for again, for a new go on. */
function goOn(file, cr, said) {
  const more = said.goOns - (cr.goOns ?? 0);
  if (more <= 0) return;
  const picture = said.matter.startsWith('change-picture/');
  // a new make, whether the round was stopped or waiting on a side
  const next = { ...cr, goOns: said.goOns, attempt: cr.attempt + 1,
    stopped: false, ruled: false, from: undefined,
    extra: (cr.extra ?? 0) + more };
  if (picture) {
    Object.assign(next, { picked: undefined,
      grant: (cr.grant ?? 0) + more });
  }
  writeOrderFile(file, { ...readOrderFile(file), changeRound: next });
  for (const matter of [reviewMatter(cr.round), pictureMatter(cr.round)]) {
    closeGateRow({ file, matter });
  }
}

/** The site goes back first and the round is closed after, so a death
 * between the two is taken up again. A copy that is not whole restores
 * nothing: the row says so and the round stays. */
async function settled(file, jobNumber, world, client, cr) {
  if (!whole(file, cr.round)) {
    return gateRow({ file, job: jobNumber, seat: 'account-manager',
      matter: reviewMatter(cr.round), why: `round ${cr.round} of the change: `
        + 'the kept copy of the site is not whole, so nothing was restored.' });
  }
  const m = await import(new URL('../../packages/marketing/src/marketing/'
    + 'index.ts', import.meta.url).href);
  restore(file, cr);
  const done = await m.marketingAdjustmentSettled(
    { store: world.store, now: world.now },
    { client, job: jobNumber, round: cr.round });
  if (!done.ok) throw new Error(done.message);
  finish({ file }, cr.round);
}

/** `said`: { matter, goOn, goOns, stop, settled } of a round's row. */
export function answerRound({ file, jobNumber, world, client }, said) {
  const round = Number(said.matter.match(ROUND_ROW)[2]);
  return oneBuild(file, async () => {
    const cr = readOrderFile(file).changeRound;
    if (cr?.round !== round) return;
    if (said.goOn) goOn(file, cr, said);
    if (said.stop) {
      writeOrderFile(file, { ...readOrderFile(file),
        changeRound: { ...cr, stopped: true } });
    }
    if (said.settled) await settled(file, jobNumber, world, client, cr);
  });
}
