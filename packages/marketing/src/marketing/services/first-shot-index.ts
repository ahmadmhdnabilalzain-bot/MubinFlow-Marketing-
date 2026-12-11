// The operator's first-shot screen reads only these; a narrow entry so
// the web build does not load the whole marketing package.
export {
  MARKETING_FIRST_SHOT_AIM, MARKETING_FIRST_SHOT_ALARM,
  MARKETING_FIRST_SHOT_MIN, marketingFirstShotReport, type ShotReport,
} from "./first-shot-report";
export { marketingStoreShotLedger } from "./first-shot-store";
