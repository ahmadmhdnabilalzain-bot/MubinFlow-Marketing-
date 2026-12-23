// The control elements (switches, boxes, fields, bars) as a unit.
import { kitUnit, kitVerdicts } from "../kit";
import { CONTROL_ELEMENTS } from "./specs";

export const UNIT = kitUnit("bank-control", "bank-control",
  "ui-elements-bank-control.json", CONTROL_ELEMENTS);
export const verdicts = () => kitVerdicts(UNIT);
