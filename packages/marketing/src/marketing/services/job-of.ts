// The job a piece of work belongs to, read from the documents it is
// made from. Named only where they agree: a number is never guessed.

import { MARKETING_CLIENT_WIDE } from "../ports/job-rule";
import { marketingRunning } from "./order-of";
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

/** Job numbers by their number: J1000 after J999, never by text. */
const byNumber = (a: string, b: string) =>
  a.localeCompare(b, "en", { numeric: true });

/** The order a step's task is of: that of what opened it, and nothing
 * where that names none (an old record is never guessed). A row's step,
 * which no document opened, takes the newest order among what it is built
 * from, its own period's first: an older order's brand guide never takes
 * the newer order away. */
export function marketingStepOrder(v: MarketingView, s: MarketingStep,
  built: readonly Built[]):
  { jobNumber?: string; noOrder?: true } | undefined {
  if (s.order !== undefined) return { jobNumber: s.order };
  // the client's own: an escalation takes the order of its matter first
  if (s.artifact !== "escalation"
    && MARKETING_CLIENT_WIDE.includes(s.artifact)) return { noOrder: true };
  const opener = marketingOpenerOf(v, s);
  if (opener) {
    return opener.jobNumber ? { jobNumber: opener.jobNumber } : {};
  }
  const named = v.docs.filter((d) => d.jobNumber && built.some((b) =>
    b.artifact === d.envelope.artifact
    && b.version === d.envelope.version));
  const now = named.filter((d) => d.period === (s.period ?? v.period));
  const top = (now.length ? now : named).map((d) => d.jobNumber!)
    .sort(byNumber).at(-1);
  if (top !== undefined) return { jobNumber: top };
  if (MARKETING_CLIENT_WIDE.includes(s.artifact)) return undefined;
  // set-up work: the order that opened it, the first paid that runs then
  const [first] = marketingRunning(v.jobs ?? [], s.period ?? v.period)
    .sort((a, b) => (a.paid ?? "").localeCompare(b.paid ?? "")
      || byNumber(a.jobNumber!, b.jobNumber!));
  return first ? { jobNumber: first.jobNumber! } : undefined;
}

export const marketingClientWide = (s: MarketingStep):
  { noOrder?: true } => MARKETING_CLIENT_WIDE.includes(s.artifact)
  ? { noOrder: true } : {};
