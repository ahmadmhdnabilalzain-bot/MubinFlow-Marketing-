// The council's entry: the one function, the concept mapping and the
// seam types a member adapter needs.
export { marketingRunCouncil } from "./council-run";
export { councilConcepts as marketingCouncilConcepts } from
  "./council-concepts";
export type {
  MarketingCouncilAnswer, MarketingCouncilAsk, MarketingCouncilMember,
  MarketingCouncilOptions,
} from "./council-types";
export { buildCouncilCore as marketingBuildCouncilCore } from
  "./council-core";
export type { MarketingCoreFile, MarketingCoreJob } from
  "./council-core";
export { buildCouncilFloor as marketingBuildCouncilFloor } from
  "./council-floor";
export { packet as marketingCouncilPacket } from "./council-prompts";
export {
  COUNCIL_PREFACE as MARKETING_COUNCIL_PREFACE,
  COUNCIL_TASK_MAX as MARKETING_COUNCIL_TASK_MAX,
  questionAt as marketingCouncilQuestionAt,
} from "./council-repair";
export { marketingCouncilRecordBody } from "./council-record";
export {
  marketingRunCouncilStep, type MarketingCouncilStepIn,
} from "./council-step";
export {
  familyOfLines as marketingFamilyOfLines,
  familyScreenProblems as marketingFamilyScreenProblems,
  familyStatementProblems as marketingFamilyStatementProblems,
  reworkStatementProblems as marketingReworkStatementProblems,
  statementsOfRead as marketingStatementsOfRead,
} from "./council-family";
export {
  councilPreflight as marketingCouncilPreflight,
  councilPreflightSplit as marketingCouncilPreflightSplit,
  type MarketingSplit,
} from "./council-preflight";
export { councilRehearsalMembers as marketingCouncilRehearsalMembers }
  from "./council-rehearsal";
export {
  councilWorstCase as marketingCouncilWorstCase,
  type MarketingCouncilWorst,
} from "./council-worst";
