// The plan trace at the social order's seams (W-PLAN-TRACE): the
// writer's repair and revise keep the sections the first write read, and
// the senior seat's reading is held back, with the reason, when the
// sheet marks a shot of the plan missing from the film. Split from
// social-order-seams.mjs. Free: no call of its own.
import fs from 'node:fs';
import path from 'node:path';
import { traceFor } from './plan-trace.mjs';
import { pictureSheet } from './plan-picture.mjs';

/** Agents whose `repair` and `revise` keep `retrieved` (the model does
 * not write it, and its schema strips what it did not name). */
export function carryRetrieved(agents) {
  const keep = (name) => agents[name] && (async (b, cur, ...rest) => {
    const w = await agents[name](b, cur, ...rest);
    return cur?.retrieved && w?.retrieved === undefined
      ? { ...w, retrieved: cur.retrieved } : w;
  });
  return { ...agents, ...(keep('repair') ? { repair: keep('repair') } : {}),
    ...(keep('revise') ? { revise: keep('revise') } : {}) };
}

/** The sheet of the film the seat was given, filed beside the film as
 * `<id>-plan-sheet.json`; returns the rows (the record's copy). */
export function fileSheet(dir, id, facts) {
  const t = traceFor(facts);
  if (!t) return undefined;
  fs.writeFileSync(path.join(dir, `${id}-plan-sheet.json`),
    JSON.stringify(t.sheet, null, 1));
  return t.sheet.rows;
}

/** Why the seat is not asked: the plan shots the film does not show. */
export const missingReasons = (facts) => traceFor(facts)?.reasons ?? [];

/** A picture piece's plan against its picture, when the host gives a
 * `describePicture(file)` door ({ text }); the reasons for any item of
 * the plan the written description of the picture does not show. A
 * film, or a host with no such door, has none (nothing is called). */
export async function pictureReasons({ describePicture, w, file, film }) {
  if (film || !describePicture || !w?.picture) return [];
  return pictureSheet(w, (await describePicture(file)).text).reasons;
}
