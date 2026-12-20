// The website order's steps as the client meets them: who moves each,
// how long an automatic one takes, and what the client is told in plain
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
  "brief-confirm": say("step.brief-confirm"),
  "payment": say("step.payment"),
  "approve": say("step.approve"),
  "hosting": say("step.hosting"),
  "launch": say("step.launch"),
};

/** Automatic steps: what they make, and days they take. */
export const AUTO_STEPS: Readonly<Record<string, Words & { days: number }>> =
{
  "floor-guidelines": { days: 1, ...say("auto.floor-guidelines") },
  "council-record": { days: 1, ...say("auto.council-record") },
  "website-concept": { days: 2, ...say("auto.website-concept") },
  "concept-preview": { days: 1, ...say("auto.concept-preview") },
  "website-concept-pictures": { days: 2,
    ...say("auto.website-concept-pictures") },
  "website-visuals": { days: 2, ...say("auto.website-visuals") },
  "website-design": { days: 2, ...say("auto.website-design") },
  "website-motion": { days: 1, ...say("auto.website-motion") },
  "website-build": { days: 3, ...say("auto.website-build") },
};

/** Steps that spend on a paid call, held by the spend rule. */
export const PAID_STEPS: readonly string[] = ["council-record",
  "website-concept", "concept-preview", "website-concept-pictures",
  "website-visuals", "website-design", "website-motion", "website-build"];

/** Steps nobody takes yet (4sm): the maker's work is filed and waits
 * for the judging the owner has held. No person, no client message. */
export const HELD_STEPS: readonly string[] = ["ready-to-judge"];
export const isHeldStep = (s: string) => HELD_STEPS.includes(s);

export const isClientStep = (s: string) => s in CLIENT_STEPS;

/** Days from now until the work in `steps` is done. */
export const daysFor = (steps: readonly string[]): number =>
  steps.reduce((n, s) => n + (AUTO_STEPS[s]?.days ?? 1), 0);

/** The automatic steps of a stretch, up to the client's next move. */
export function stretch(steps: readonly string[]): string[] {
  const out: string[] = [];
  for (const s of steps) { if (isClientStep(s)) break; out.push(s); }
  return out;
}
