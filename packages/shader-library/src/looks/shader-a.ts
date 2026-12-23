// Lane shader-a: every design, its technique, its one look row and the
// entry the agents choose from.
import { LIVING_A } from "./shader-a-living";
import { MACHINES_A } from "./shader-a-machines";
import { MATTER_A } from "./shader-a-matter";
import { MOTION_A } from "./shader-a-motion";
import { OBJECTS_A } from "./shader-a-objects";
import { OPTICS_A } from "./shader-a-optics";
import { PLACES_A } from "./shader-a-places";
import { SOLIDS_A } from "./shader-a-solids";
import { SPACES_A } from "./shader-a-spaces";
import { TILES_A } from "./shader-a-tiles";
import { TRADES_A } from "./shader-a-trades";
import { rowA, techniqueA, type SpecA } from "./shader-a-spec";

export const SPECS_A: readonly SpecA[] = [
  ...SOLIDS_A, ...PLACES_A, ...TILES_A,
  ...MACHINES_A, ...MOTION_A,
  ...LIVING_A, ...MATTER_A,
  ...OPTICS_A, ...OBJECTS_A,
  ...SPACES_A, ...TRADES_A];
export const TECHNIQUES_A = SPECS_A.map(techniqueA);
export const ROWS_A = SPECS_A.map(rowA);
