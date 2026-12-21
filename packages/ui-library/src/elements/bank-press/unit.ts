// The press elements (buttons, links, chips) as a unit of the runner.
import { kitUnit, kitVerdicts } from "../kit";
import { PRESS_ELEMENTS } from "./specs";

export const UNIT = kitUnit("bank-press", "bank-press",
  "ui-elements-bank-press.json", PRESS_ELEMENTS);
export const verdicts = () => kitVerdicts(UNIT);
