// The register of families: every look, by id and by sector.
import type { FamilyDef, MarketingSector } from "../types";
import { ATELIER } from "./atelier";
import { BILLBOARD } from "./billboard";
import { BLUEPRINT } from "./blueprint";
import { COLLAGE } from "./collage";
import { CRUMB } from "./crumb";
import { HELD } from "./held";
import { HEARTH } from "./hearth";
import { LEDGER } from "./ledger";
import { ARCH } from "./arch";
import { KEEPSAKE } from "./keepsake";
import { LEAF } from "./leaf";
import { LISTING } from "./listing";
import { MENU } from "./menu";
import { MIRROR } from "./mirror";
import { MONOLITH } from "./monolith";
import { PANEL } from "./panel";
import { POSTER } from "./poster";
import { STATEMENT } from "./statement";

export const FAMILIES: FamilyDef[] = [HEARTH, CRUMB, MENU, ATELIER, POSTER,
  COLLAGE,
  LEDGER, STATEMENT, PANEL, BLUEPRINT, BILLBOARD, MONOLITH,
  MIRROR, ARCH, LEAF, KEEPSAKE, LISTING];

/** A family by id, for a client: a held family is refused. `own` lets the
 * tests and the studio's own proofs reach a held one. */
export function familyOf(id: string, own = false): FamilyDef {
  const f = FAMILIES.find((x) => x.id === id);
  if (!f) throw new Error(`social templates: no family called ${id}`);
  if (!own && HELD[id]) {
    throw new Error(`social templates: ${id} is held: ${HELD[id]}`);
  }
  return f;
}

/** The families offered in a sector: every one not held. */
export const familiesOf = (s: MarketingSector): FamilyDef[] =>
  FAMILIES.filter((f) => f.sector === s && !HELD[f.id]);
