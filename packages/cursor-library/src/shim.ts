// The site-shaders pieces the cursor runtime uses, without its Node-only
// parts, so the browser bundle stays small.
export { FrameBudget, type BudgetOptions } from "../../site-shaders/src/budget";
export { lowPowerHint, readHints, type Hints }
  from "../../site-shaders/src/fallback";
