// The Account Manager's answer on a held round's row (order-held.ts):
// go on is one more round for each answer, stop keeps it held, settled
// closes it with the site as the client had it. Their words stay with us.
import fs from 'node:fs';
import path from 'node:path';
import { closeGateRow } from './gate-row.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { oneBuild } from './site-build/swap.mjs';
import { buildOf } from './build-folder.mjs';
import { finish, pictureMatter, reviewMatter } from './change-round.mjs';

export const ROUND_ROW = /^(build-review|change-picture)\/(\d+)$/;
const keptAt = (file, round) =>
  path.join(path.dirname(file), `change-before-${round}`);
const buildDir = (file) => path.resolve(path.dirname(file),
  buildOf(readOrderFile(file), file).dir);

/** The site as it stood when the round began, kept beside the order. */
export function keepBefore(file, round) {
  const to = keptAt(file, round);
  if (!fs.existsSync(to)) fs.cpSync(buildDir(file), to, { recursive: true });
}

export function dropBefore(file, round) {
  fs.rmSync(keptAt(file, round), { recursive: true, force: true });
}

/** The folder and the records as they were before the round. */
function restore(file, cr) {
  const kept = keptAt(file, cr.round);
  const order = readOrderFile(file);
  const later = order.records.slice(cr.records);
  writeOrderFile(file, { ...order,
    records: order.records.slice(0, cr.records),
    superseded: [...order.superseded ?? [], ...later] });
  if (!fs.existsSync(kept)) return;
  const dir = buildDir(file);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.cpSync(kept, dir, { recursive: true });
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

async function settled(file, jobNumber, world, client, cr) {
  const m = await import(new URL('../../packages/marketing/src/marketing/'
    + 'index.ts', import.meta.url).href);
  const done = await m.marketingAdjustmentSettled(
    { store: world.store, now: world.now },
    { client, job: jobNumber, round: cr.round });
  if (!done.ok) throw new Error(done.message);
  restore(file, cr);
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
