// Each service's steps as the client meets them, in the flow's order:
// what may still be to come on the timeline (LEDGER 4yn). `flow` is the
// flow's own name for the step; `done` is the timeline step, or the
// record's answer, that shows its result is filed or approved.
export type Service = "website" | "social" | "logo" | "ads";

export type FlowStep = { id: string; done: string;
  /** `step` and `auto`: the gated `order` lines; `flow`: the client
   * line `timeline.flow-<id>`. */
  line: "step" | "auto" | "flow";
  flow?: string };

const site = (line: "step" | "auto", id: string, done: string):
  FlowStep => ({ id, line, done, flow: id });
const own = (id: string, flow: string, done: string): FlowStep =>
  ({ id, line: "flow", flow, done });

/** The website flow (SEQUENCE in tools/lib/website-state.mjs). */
export const FLOW: readonly FlowStep[] = [
  site("step", "brief-confirm", "brief-signed"),
  site("step", "payment", "paid"),
  site("auto", "website-concept", "concepts-written"),
  site("auto", "concept-preview", "concepts-shown"),
  site("step", "pick", "concept-picked"),
  site("auto", "website-visuals", "pictures-made"),
  site("auto", "website-design", "design-filed"),
  site("step", "website-motion-choice", "motion-chosen"),
  site("auto", "website-motion", "motion-filed"),
  site("auto", "website-build", "build-finished"),
  site("step", "approve", "approved"),
  site("step", "hosting", "hosting"),
  site("step", "launch", "site-live"),
];

/** Flow steps never listed to the client: internal, or with no record
 * that says whether they are done. */
export const NOT_LISTED: readonly string[] = ["floor-guidelines",
  "council-record", "website-concept-pictures", "build-match",
  "bar-compare"];

export const FLOWS: Record<Service, readonly FlowStep[]> = {
  website: FLOW,
  social: [
    own("social-brief", "intake", "social-brief"),
    own("social-payment", "payment", "paid"),
    own("social-make", "make", "social-made"),
    own("social-approve", "approve", "social-all-approved"),
    own("social-deliver", "deliver", "social-delivered"),
  ],
  logo: [
    own("logo-brief", "brief-confirm", "logo-brief"),
    own("logo-payment", "payment", "paid"),
    own("logo-ideas", "routes", "logo-shown"),
    own("logo-pick", "pick", "logo-picked"),
    own("logo-kit", "kit", "logo-kit"),
    own("logo-accept", "review", "logo-accepted"),
    own("logo-deliver", "delivery", "finished"),
  ],
  ads: [
    own("ads-payment", "payment", "paid"),
    own("ads-link", "link", "ads-linked"),
    own("ads-plan", "plan", "ads-planned"),
    own("ads-creatives", "creatives", "ads-creatives-done"),
    own("ads-build", "build", "ads-built"),
    own("ads-money", "money", "ads-money"),
    own("ads-launch", "launch", "ads-live"),
  ],
};
