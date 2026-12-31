// The lines a client brief leaves out: each place it says "not known".
// A left-out line is a state, never a question to anyone (5dq).
import { marketingLifecycleRow } from "./common";
import type { MarketingArtifactId } from "@payroll/contract";

/** One field the brief says "not known" at. */
export type BriefAsk = { field: string; notKnown: string };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const leftOut = (v: Record<string, unknown>): string | null =>
  typeof v["notKnown"] === "string" && v["notKnown"] !== ""
    ? v["notKnown"] : null;

function walk(v: unknown, path: string, out: BriefAsk[]): void {
  if (Array.isArray(v)) {
    v.forEach((x, i) => walk(x, path === "" ? String(i) : `${path}.${i}`,
      out));
  } else if (isObject(v)) {
    const notKnown = leftOut(v);
    if (notKnown !== null) {
      out.push({ field: path, notKnown });
      return;
    }
    for (const [k, x] of Object.entries(v)) {
      walk(x, path === "" ? k : `${path}.${k}`, out);
    }
  }
}

/** Every "not known" of a brief body, with the path it stands at. */
export function marketingBriefAsks(body: unknown): BriefAsk[] {
  const out: BriefAsk[] = [];
  walk(body, "", out);
  return out;
}

/** Whether two field paths are the same field, or one holds the other
 * (`people.approver` holds `people.approver.turnaroundWorkingDays`). */
export function marketingSameField(a: string, b: string): boolean {
  return a === b || a.startsWith(b + ".") || b.startsWith(a + ".");
}

/** The fields of the brief a document needs, from the lifecycle data. */
export function marketingNeedsFields(id: MarketingArtifactId):
readonly string[] {
  return marketingLifecycleRow(id)?.needsFields ?? [];
}

/** The fields a document waits for: those it needs that the brief
 * still says "not known" at. Empty means nothing holds it. */
export function marketingWaitsFor(id: MarketingArtifactId,
  unknown: readonly string[]): string[] {
  return marketingNeedsFields(id).filter((n) =>
    unknown.some((u) => marketingSameField(n, u)));
}
