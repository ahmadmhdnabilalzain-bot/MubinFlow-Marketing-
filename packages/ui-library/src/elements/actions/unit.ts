// The action elements as a unit of the generic check runner.
import { kitUnit, kitVerdicts } from "../kit";
import { ACTION_ELEMENTS } from "./specs";

export const UNIT = kitUnit("actions", "actions",
  "ui-elements-gaplib-actions.json", ACTION_ELEMENTS);
export const verdicts = () => kitVerdicts(UNIT);
