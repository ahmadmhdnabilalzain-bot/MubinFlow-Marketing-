// Which family a client gets: the same client always the same look,
// two clients of one sector a different look while there is one spare.
import { familiesOf } from "./families";
import type { FamilyDef, MarketingSector } from "./types";

/** A small stable hash (FNV-1a) of a client key. */
export function hashOf(s: string): number {
  let h = 0x811c9dc5;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return h >>> 0;
}

/** The family for `clientKey` in `sector`, passing over the families
 * in `taken` (those already given to other clients of the sector) as
 * long as one is left; with all taken, the client's own pick stands. */
export function pickFamily(sector: MarketingSector, clientKey: string,
  taken: string[] = []): FamilyDef {
  const all = familiesOf(sector);
  if (!all.length) {
    throw new Error(`social templates: no family is offered for ${sector}`);
  }
  const free = all.filter((f) => !taken.includes(f.id));
  const pool = free.length ? free : all;
  return pool[hashOf(`${sector}:${clientKey}`) % pool.length] as FamilyDef;
}
