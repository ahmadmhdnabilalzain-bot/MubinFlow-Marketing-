// The action elements as a unit of the generic check runner.
import { kitUnit, kitVerdicts } from "../kit";
import { FEEDBACK_ELEMENTS } from "./specs";

export const UNIT = kitUnit("feedback", "feedback",
  "ui-elements-gaplib-feedback.json", FEEDBACK_ELEMENTS);
export const verdicts = () => kitVerdicts(UNIT);
