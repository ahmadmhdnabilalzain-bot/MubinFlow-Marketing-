// The pre-make gate at the queue every paid picture and film passes
// (LEDGER 4tp): the pause (4tr), the approved path, rival or captured
// inputs (4pk) and the guideline checklist (4tn), with the prompt's own
// rules. Asked before anything is sent, so a refusal costs nothing.
import { premake, type Plan } from "../../../tools/lib/pre-make.mjs";
import { usageContext } from "../../../tools/lib/usage.mjs";
import type { CallContext } from "./types";

const KIND: Record<string, string> = { picture: "pictures", film: "video" };

/** Why this make is refused, or null. `noun` is the queue's own word for
 * the file; sound and speech are not visual makes. */
export function makeRefusal(c: CallContext, noun: string | undefined,
  body: object): string | null {
  const kind = KIND[noun ?? "film"];
  if (!kind) return null;
  const given = Object.values(body).flat().filter((v): v is string =>
    typeof v === "string" && /^https?:/.test(v));
  const plan = { kind, madeBy: "gateway",
    inputs: [...c.inputs ?? [], ...given.map((source) => ({ source }))],
    prompt: String((body as { prompt?: string }).prompt ?? ""),
    checklist: c.checklist ?? usageContext().checklist } as Plan;
  const r = premake(plan, c.premake === undefined ? {}
    : { config: c.premake });
  return r.length ? r.map((x) => x.why).join("; ") : null;
}
