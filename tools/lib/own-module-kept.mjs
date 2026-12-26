// What a module's talk needs to go on in a later run: the modules as
// written, filed beside the talks while one of them is unfinished, so no
// module is written or paid for again; and the held row of a talk a seat
// left unfinished, which the order's clock reads.
import fs from 'node:fs';
import path from 'node:path';
import { openRows } from './held-rows.mjs';
import { held, silentHeld } from './talk-ruling.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { keepJson, readKept, unsettled } from './talks.mjs';

/** The kept modules of exactly these needs, or null; `keep` files them,
 * `done(talks)` drops the file once no talk is unfinished. */
export function keptModules(talkFile, ids) {
  const file = talkFile.replace(/-talks\.json$/, '-held.json');
  const had = readKept(file, null);
  const made = had?.length === ids.length
    && ids.every((id) => had.some((m) => m.id === id)) ? had : null;
  return { made, keep: (all) => keepJson(file, all),
    done: (talks) => {
      if (!talks.some(unsettled)) fs.rmSync(file, { force: true });
    } };
}

/** The order in memory takes these talks' held rows as the file has them,
 * so that writing it later brings back none that was taken away. */
function sameRows({ order, file, jobNumber }, mine) {
  const ours = (r) => r.kind === 'held' && mine(r.matter ?? '');
  const rows = [...(order.approvals ?? []).filter((r) => !ours(r)),
    ...openRows(file, jobNumber).filter(ours)];
  if (rows.length || order.approvals) order.approvals = rows;
}

/** A module talk that is ruled or held and lacks a word is asked for that
 * alone; the helper files or removes its row. TalkHeld where it stays. */
export async function askedHeld(ctx, page, kept, up, code) {
  const prefix = `${ctx.jobNumber}/module/`;
  const file = ctx.file ?? path.join(path.dirname(page), 'order.json');
  const rowed = new Set(openRows(file, ctx.jobNumber).map((r) => r.matter));
  // fixed before the asking: a talk confirmed by it still loses its row
  const ids = new Set(kept.talks.filter((t) => t.id.startsWith(prefix)
    && (rowed.has(t.id) || (t.state !== 'confirmed'
      && (t.ruler !== undefined || silentHeld(t))))).map((t) => t.id));
  try {
    await unfinished({ talks: kept.talks, save: kept.save,
      order: ctx.jobNumber, matter: `${ctx.jobNumber}/module`,
      of: (t) => ids.has(t.id) || (t.id.startsWith(prefix) && held(t)),
      ...(ctx.file ? { file: ctx.file } : { dir: path.dirname(page) }),
      rule: up.rule, have: up.have,
      material: () => code });
  } finally {
    if (ctx.file) sameRows(ctx, (m) => m.startsWith(prefix));
  }
}
