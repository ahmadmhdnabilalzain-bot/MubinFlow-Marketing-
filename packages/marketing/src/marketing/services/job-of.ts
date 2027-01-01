// The job a piece of work belongs to, read from the documents it is
// made from. Named only where they agree: a number is never guessed.

import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingView } from "./orchestrator-facts";
import { marketingOpenerOf } from "./orchestrator-steps";

export function marketingOneJob(
  docs: readonly { jobNumber?: string | undefined }[]):
  { jobNumber?: string } {
  const named = new Set(docs.flatMap((d) =>
    d.jobNumber === undefined ? [] : [d.jobNumber]));
  return named.size === 1 ? { jobNumber: [...named][0]! } : {};
}

type Built = { artifact: string; version: number };

/** The order a step's task is of: that of what opened it, and nothing
 * where that names none (an old record is never guessed). A row's step,
 * which no document opened, takes the newest order among what it is built
 * from, its own period's first: an older order's brand guide never takes
 * the newer order away. */
export function marketingStepOrder(v: MarketingView, s: MarketingStep,
  built: readonly Built[]): { jobNumber?: string } | undefined {
  if (s.order !== undefined) return { jobNumber: s.order };
  const opener = marketingOpenerOf(v, s);
  if (opener) {
    return opener.jobNumber ? { jobNumber: opener.jobNumber } : {};
  }
  const named = v.docs.filter((d) => d.jobNumber && built.some((b) =>
    b.artifact === d.envelope.artifact
    && b.version === d.envelope.version));
  const now = named.filter((d) => d.period === (s.period ?? v.period));
  const top = (now.length ? now : named).map((d) => d.jobNumber!)
    .sort().at(-1);
  return top === undefined ? undefined : { jobNumber: top };
}

/** The kinds that are the client's and of no order: a matter raised by an
 * event, a request, or what is learnt of the client. A task of one files
 * nothing of a slot or a campaign; no other kind is let through as one. */
export const MARKETING_CLIENT_WIDE: readonly string[] = [
  "escalation", "work-request", "learning-log"];

export const marketingClientWide = (s: MarketingStep):
  { noOrder?: true } => MARKETING_CLIENT_WIDE.includes(s.artifact)
  ? { noOrder: true } : {};
