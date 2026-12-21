// The surface elements (cards, surfaces and blocks) as a unit.
import { kitUnit, kitVerdicts } from "../kit";
import { SURFACE_ELEMENTS } from "./specs";

export const UNIT = kitUnit("bank-surface", "bank-surface",
  "ui-elements-bank-surface.json", SURFACE_ELEMENTS);
export const verdicts = () => kitVerdicts(UNIT);
