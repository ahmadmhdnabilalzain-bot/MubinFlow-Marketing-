// The register of families: every look, by id and by sector.
import type { FamilyDef, MarketingSector } from "../types";
import { DRAWN_FAMILIES, READY_MADE } from "../drawn";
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
import { MONOLITH } from "./monolith";
import { PANEL } from "./panel";
import { POSTER } from "./poster";
import { STATEMENT } from "./statement";

export const FAMILIES: FamilyDef[] = [HEARTH, CRUMB, MENU, ATELIER, POSTER,
  COLLAGE,
  LEDGER, STATEMENT, PANEL, BLUEPRINT, BILLBOARD, MONOLITH,
  ARCH, LEAF, KEEPSAKE, LISTING];

/** A family by id. A client is refused every one (4tj), and a drawn one
 * is refused to everyone (5bd). `own` lets the tests and the studio's
 * own proofs render a ready-made one. */
export function familyOf(id: string, own = false): FamilyDef {
  const drawn = DRAWN_FAMILIES[id];
  if (drawn) throw new Error(`social templates: ${id}: ${drawn}`);
  const f = FAMILIES.find((x) => x.id === id);
  if (!f) throw new Error(`social templates: no family called ${id}`);
  if (!own) {
    throw new Error(`social templates: ${id} is held: ${READY_MADE}`
      + (HELD[id] ? `; ${HELD[id]}` : ""));
  }
  return f;
}

/** The families offered to a client in a sector: none (4tj). */
export const familiesOf = (_s: MarketingSector): FamilyDef[] => [];
