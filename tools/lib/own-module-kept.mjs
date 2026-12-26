// What a module's talk needs to go on in a later run: the modules as
// written, filed beside the talks, so no module is written or paid for
// again; and the held row of a talk a seat
// left unfinished, which the order's clock reads.
import path from 'node:path';
import { openRows } from './held-rows.mjs';
import { inject } from './own-module.mjs';
import { held, silentHeld } from './talk-ruling.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { keepJson, readKept, unsettled } from './talks.mjs';

/** The modules as last written for exactly these needs, or null; `keep`
 * files them. They stay: the same needs are never written twice. */
export function keptModules(talkFile, needs) {
  const file = talkFile.replace(/-talks\.json$/, '-held.json');
  const key = JSON.stringify(needs);
  const had = readKept(file, null);
  return { made: had?.key === key ? had.made : null,
    keep: (made) => keepJson(file, { key, made }) };
}

/** The kept modules, back in the page: null to write them anew, which is
 * only where the page no longer takes them and no talk waits on them. */
export async function onPage(deps, plan, file, root, made, talks) {
  if (!made) return null;
  for (const m of made) inject(file, m.id, m.js);
  if (talks.some(unsettled)) return made;
  const faults = await deps.interact(file, { ...plan, needsModule: [] },
    { root });
  return faults.length ? null : made;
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
