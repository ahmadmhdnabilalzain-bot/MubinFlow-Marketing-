// The layout elements as a unit of the generic check runner.
import { kitUnit, kitVerdicts } from "../kit";
import { LAYOUT_ELEMENTS } from "./specs";

export const UNIT = kitUnit("layout", "layout",
  "ui-elements-gaplib-layout.json", LAYOUT_ELEMENTS);
export const verdicts = () => kitVerdicts(UNIT);
