// What a business needs to be planned: held in the client's own words,
// or said by the client to be unknown, before the plan is shown. The
// talk gathers them in any order; nothing here asks a fixed question.
import {
  MarketingBasic, type MarketingIntakeChatState,
} from "@payroll/contract";
import { z } from "zod";
import { marketingClientTyped } from "./intake-shown";

export const MARKETING_BASICS = {
  goal: "what they want the work to bring them",
  season: "when they are busy and when quiet",
  buyer: "who buys from them",
  sells: "what they sell or are asked for most",
  shows: "what they have that can be shown",
} as const;

type Held = Pick<MarketingIntakeChatState, "turns" | "basics">;

const Given = z.partialRecord(z.enum(Object.keys(MARKETING_BASICS) as
  [keyof typeof MARKETING_BASICS]), MarketingBasic);

/** The basics a turn adds to those held, or why they cannot be. */
export function marketingBasicsTaken(st: Held, given: unknown) {
  const kept = { basics: st.basics, changed: false };
  if (given === undefined) return { ...kept, problems: [] };
  const p = Given.safeParse(given);
  if (!p.success) {
    return { ...kept, problems: [`basics: ${p.error.issues.slice(0, 3)
      .map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`] };
  }
  const not = Object.entries(p.data).filter(([, v]) =>
    !marketingClientTyped(st, v.said)).map(([k]) => k);
  if (not.length > 0) {
    return { ...kept, problems: [`basics ${not.join(", ")}: \`said\` must `
      + "be words the client typed"] };
  }
  const basics = { ...st.basics, ...p.data };
  return { basics, problems: [],
    changed: JSON.stringify(basics) !== JSON.stringify(st.basics ?? {}) };
}

/** What is still neither known nor said to be unknown. */
export function marketingBasicsProblems(st: Held): string[] {
  return Object.entries(MARKETING_BASICS)
    .filter(([k]) => !st.basics?.[k as keyof typeof MARKETING_BASICS])
    .map(([k, what]) => `\`${k}\` is not held: ${what}. Ask it in the `
      + "client's words, then quote them in `basics`");
}
