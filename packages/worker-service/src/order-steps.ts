// The website order's steps as the client meets them: who moves each,
// what the client is told in plain
// words, in English and in Arabic. Step names are the flow's own
// (tools/visual-flow.mjs `next`); no name or number reaches the client.
import { marketingClientLine } from "@payroll/contract";

export type Words = { en: string; ar: string };

// The words are read from the gated store (LEDGER 4me), group `order`.
const say = (id: string): Words => marketingClientLine(`order.${id}`);

/** Steps only the client can take. */
export const CLIENT_STEPS: Readonly<Record<string, Words>> = {
  "intake": say("step.intake"),
  "logo-job": say("step.logo-job"),
  "pick": say("step.pick"),
  "website-motion-choice": say("step.website-motion-choice"),
  // 4xa: a film is made only from the script the client approved
  "website-film-script": say("step.website-film-script"),
  "brief-confirm": say("step.brief-confirm"),
  "payment": say("step.payment"),
  "approve": say("step.approve"),
  "hosting": say("step.hosting"),
  "launch": say("step.launch"),
};

/** Automatic steps: what they make. How long they take is the
 * measured table of step-times.ts, in minutes, never in days. */
export const AUTO_STEPS: Readonly<Record<string, Words>> = {
  "floor-guidelines": say("auto.floor-guidelines"),
  "council-record": say("auto.council-record"),
  "concept-cards": say("auto.concept-cards"),
  "card-preview": say("auto.card-preview"),
  "website-concept": say("auto.website-concept"),
  "concept-preview": say("auto.concept-preview"),
  "website-concept-pictures": say("auto.website-concept-pictures"),
  "website-visuals": say("auto.website-visuals"),
  "website-design": say("auto.website-design"),
  "website-motion": say("auto.website-motion"),
  "website-build": say("auto.website-build"),
  // the client's change is a build of their site again
  "change-round": say("auto.website-build"),
  "build-match": say("auto.build-match"),
  // one client line for both checks: a new one waits on the Arabic gate
  "bar-compare": say("auto.build-match"),
};

/** Steps that spend on a paid call, held by the spend rule. */
export const PAID_STEPS: readonly string[] = ["council-record",
  "concept-cards", "card-preview",
  "website-concept", "concept-preview", "website-concept-pictures",
  "website-visuals", "website-design", "website-motion", "website-build",
  "change-round", "build-match", "bar-compare"];

/** Steps nobody takes yet (4sm): the maker's work is filed and waits
 * for the judging the owner has held. No person, no client message. */
export const HELD_STEPS: readonly string[] = ["ready-to-judge"];
export const isHeldStep = (s: string) => HELD_STEPS.includes(s);

export const isClientStep = (s: string) => s in CLIENT_STEPS;

/** The automatic steps of a stretch, up to the client's next move. */
export function stretch(steps: readonly string[]): string[] {
  const out: string[] = [];
  for (const s of steps) { if (isClientStep(s)) break; out.push(s); }
  return out;
}
