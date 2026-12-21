// The motion elements (loaders and text motion) as a unit.
import { kitUnit, kitVerdicts } from "../kit";
import { MOTION_ELEMENTS } from "./specs";

export const UNIT = kitUnit("bank-motion", "bank-motion",
  "ui-elements-bank-motion.json", MOTION_ELEMENTS);
export const verdicts = () => kitVerdicts(UNIT);
