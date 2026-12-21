// The chart elements as a unit of the generic check runner.
import { kitUnit, kitVerdicts } from "../kit";
import { CHART_ELEMENTS } from "./specs";

export const UNIT = kitUnit("charts", "charts",
  "ui-elements-gaplib-charts.json", CHART_ELEMENTS);
export const verdicts = () => kitVerdicts(UNIT);
