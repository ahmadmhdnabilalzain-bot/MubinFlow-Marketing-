// Only the newest version of a piece says whether it still waits: an
// older one keeps its status and is history.
import type { MarketingStoredDocument } from "@payroll/contract";

type Doc = MarketingStoredDocument;

// versions count within a job: another order's copy of a name is its own
const piece = (d: Doc) => `${d.jobNumber ?? ""} ${d.envelope.artifact} `
  + `${d.key ?? ""} ${d.period ?? ""}`;

/** The newest versions that are still sent back. */
export function marketingNewestBack(docs: readonly Doc[]): Doc[] {
  const newest = new Map<string, Doc>();
  for (const d of docs) {
    const had = newest.get(piece(d));
    if (!had || d.envelope.version > had.envelope.version) {
      newest.set(piece(d), d);
    }
  }
  return [...newest.values()].filter((d) =>
    d.envelope.status === "changes-requested");
}
