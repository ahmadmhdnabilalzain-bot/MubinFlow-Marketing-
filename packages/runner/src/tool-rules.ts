// Which custom tools a step needs (cost: every tool's schema is sent
// on every turn, 114 KB for all 41). One table: the tool, the kinds
// of step it serves and, where the contract names them, the roles and
// documents that may use it. The roles come from the contract's own
// caller lists, so the table cannot drift from what the host allows.
import {
  MARKETING_ADMATH_CALLERS, MARKETING_ALARM_CALLERS,
  MARKETING_CHECK_CALLERS, MARKETING_FINISH_CALLERS,
  MARKETING_INTAKE_READERS, MARKETING_MAKE_CALLERS,
  MARKETING_MATERIAL_CALLERS,
  MARKETING_MEETING_CHAIRS, MARKETING_NOTE_CALLERS,
  MARKETING_PARTS_CALLERS, MARKETING_PUBLIC_READERS,
  MARKETING_RENDER_ARTIFACTS, MARKETING_REPORT_CALLERS,
  MARKETING_SIZING_READERS, MARKETING_SPEED_CALLERS,
  MARKETING_TARGETS_CALLERS, MARKETING_WEB_CAPTURE_CALLERS,
  MARKETING_WORKSPACE_CALLERS,
  type MarketingToolName,
} from "@payroll/contract";

/** The kinds of step a task can be: the lifecycle's own, a consult,
 * and the four steps of a meeting. A loop (intake chat, council) is
 * named apart, in `LOOPS`. */
export const STEP_KINDS = ["start", "submit", "review", "sign-off",
  "approve", "return", "release", "show", "client-approve", "supersede",
  "consult", "meeting-r1", "meeting-r2", "meeting-close"] as const;
export type StepKind = (typeof STEP_KINDS)[number];

/** The tools of every step, besides the local reads (read, glob, grep,
 * knowledge_search, which the agent's file and the runner give). */
export const ALWAYS: readonly MarketingToolName[] = ["task_update"];

/** One tool's rule. `kinds`: the steps it serves. `roles`, `artifacts`:
 * when given, only these. `whenRelease`: also on these steps when the
 * document's lifecycle row asks for a release (the maker asks). `also`:
 * other roles that need it on other steps. */
export type Rule = { kinds: readonly StepKind[];
  roles?: readonly string[]; artifacts?: readonly string[];
  whenRelease?: readonly StepKind[];
  /** Also on a task of these artifacts: a talk that reaches it. */
  onTalk?: readonly string[];
  also?: { roles: readonly string[]; kinds: readonly StepKind[] }[] };

const MAKE: StepKind[] = ["start", "submit"];
const SEE: StepKind[] = ["start", "submit", "review"];
const SIGN: StepKind[] = ["sign-off", "approve", "return"];
const WORK: StepKind[] = [...MAKE, "review", ...SIGN];
const DONE: StepKind[] = ["start", "submit", "review", "sign-off",
  "approve", "return", "release", "show", "client-approve", "consult"];
const chairs = [...new Set(Object.values(MARKETING_MEETING_CHAIRS).flat())];
const finish = [...new Set(Object.values(MARKETING_FINISH_CALLERS).flat())];

/** The interview gets these in its `intake-chat` loop only (below): its
 * lifecycle steps write documents and stay under twenty tools. */
function offChat(roles: readonly string[]): string[] {
  return roles.filter((r) => r !== "client-onboarding");
}

export const RULES: Record<MarketingToolName, Rule> = {
  artifact_read: { kinds: [...DONE, "meeting-r1", "meeting-r2"] },
  artifact_submit: { kinds: MAKE },
  artifact_check: { kinds: MAKE },
  // a revision tool: only where a stored version is revised (4xx)
  artifact_patch: { kinds: ["submit"] },
  review_record: { kinds: ["review"] },
  signoff_decide: { kinds: [...SIGN, "release"] },
  release_request: { kinds: ["release", "show"], whenRelease: MAKE },
  task_update: { kinds: [...STEP_KINDS] },
  escalate: { kinds: [...WORK, "consult"] },
  consult: { kinds: [...STEP_KINDS] },
  consult_answer: { kinds: ["consult"], 
    onTalk: ["escalation", "meeting-notes"] },
  talk_close: { kinds: [...STEP_KINDS] },
  talk_read: { kinds: [...STEP_KINDS] },
  platform_read: { kinds: MAKE },
  intake_read: { kinds: MAKE, roles: [...MARKETING_INTAKE_READERS,
    ...MARKETING_SIZING_READERS] },
  media_render: { kinds: MAKE, artifacts: MARKETING_RENDER_ARTIFACTS },
  media_make: { kinds: [...SEE, "consult"], roles: [
    ...MARKETING_MAKE_CALLERS.make, ...MARKETING_MAKE_CALLERS.judge] },
  public_read: { kinds: MAKE, roles: MARKETING_PUBLIC_READERS },
  targets_project: { kinds: MAKE, roles: MARKETING_TARGETS_CALLERS },
  site_check: { kinds: SEE, roles: MARKETING_CHECK_CALLERS },
  site_workspace: { kinds: MAKE, roles: MARKETING_WORKSPACE_CALLERS },
  site_speed: { kinds: SEE, roles: MARKETING_SPEED_CALLERS },
  alarm_answer: { kinds: MAKE, roles: MARKETING_ALARM_CALLERS },
  learning_note: { kinds: MAKE, roles: MARKETING_NOTE_CALLERS },
  film_finish: { kinds: MAKE, roles: finish },
  site_look: { kinds: SEE },
  site_survey: { kinds: SEE },
  web_read: { kinds: SEE },
  web_capture: { kinds: SEE, roles: offChat(MARKETING_WEB_CAPTURE_CALLERS) },
  order_pictures: { kinds: MAKE,
    roles: offChat(MARKETING_MATERIAL_CALLERS) },
  brand_kit: { kinds: MAKE, roles: MARKETING_PARTS_CALLERS.brand_kit },
  ad_build: { kinds: MAKE, roles: MARKETING_PARTS_CALLERS.ad_build },
  reply_send: { kinds: MAKE, roles: MARKETING_PARTS_CALLERS.reply_send },
  comment_moderate: { kinds: MAKE,
    roles: MARKETING_PARTS_CALLERS.comment_moderate },
  hour_to_post: { kinds: MAKE, roles: MARKETING_PARTS_CALLERS.hour_to_post },
  ad_math: { kinds: SEE, roles: MARKETING_ADMATH_CALLERS },
  social_report: { kinds: MAKE, roles: MARKETING_REPORT_CALLERS
    .social_report },
  spend_watch: { kinds: MAKE, roles: MARKETING_REPORT_CALLERS.spend_watch },
  lesson_propose: { kinds: WORK },
  lesson_decide: { kinds: SIGN, also: [{
    roles: ["operations-manager", "account-manager"], kinds: MAKE }] },
  lesson_list: { kinds: SEE },
  meeting_call: { kinds: MAKE, roles: chairs },
  meeting_contribute: { kinds: ["meeting-r1", "meeting-r2"] },
  meeting_read: { kinds: ["meeting-r1", "meeting-r2", "meeting-close"] },
  meeting_close: { kinds: ["meeting-close"] },
};

/** The named loops of the product, which are not one lifecycle step:
 * the intake chat (a client talks to the onboarding agent) and the
 * council (agents on different models brainstorm and draft the five
 * concepts). A task names its loop by a step `loop-<name>`. */
export const LOOPS: Record<string, readonly MarketingToolName[]> = {
  "intake-chat": ["intake_read", "site_survey", "site_look", "web_read",
    "web_capture", "order_pictures", "artifact_read",
    "artifact_submit", "artifact_check",
    "escalate"],
  // What a council member really calls: the packet (`artifact_read`),
  // and the start and end (`task_update`, in ALWAYS). Its packs it
  // reads with the local reads.
  council: ["artifact_read"],
  // A turn of a talk inside the intake chat, which may run unpaid:
  // the talk's own moves and nothing that spends.
  "talk-turn": ["artifact_read", "consult_answer", "talk_close"],
};
