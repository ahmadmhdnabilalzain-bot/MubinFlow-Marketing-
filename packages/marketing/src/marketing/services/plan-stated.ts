// The words a standing release states are the words of the documents
// it rests on: which platforms, which slots, which reply classes. The
// rule that reads them from a document's rows belongs to the engine;
// until it is there the host gives none, and a record then points to
// its documents and covers nothing by itself (a person is still asked).
import type {
  MarketingPlanApproval, MarketingStandingReleaseId,
  MarketingStoredDocument,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";

/** The words each kind states, read from the stored documents. */
export type MarketingStatedFrom = (
  docs: readonly MarketingStoredDocument[],
) => Partial<Record<MarketingStandingReleaseId, Record<string, string>>>;

/** What the plan and the switches may be given. */
export type MarketingPlanOptions = {
  // engine: missing. The function from released documents to the
  // words a standing release states.
  stated?: MarketingStatedFrom;
};

/** The stated words of a plan's documents; none where there is no
 * function, or where it fails. */
export async function marketingStatedOf(
  s: Pick<MarketingStoreOps, "get">, a: MarketingPlanApproval,
  from: MarketingStatedFrom | undefined,
): Promise<ReturnType<MarketingStatedFrom> | undefined> {
  if (!from) return undefined;
  try {
    const docs: MarketingStoredDocument[] = [];
    for (const ref of a.documents) {
      const d = await s.get(a.client, "document",
        `${ref.artifact}/${ref.version}`);
      if (d.ok) docs.push(d.record);
    }
    return from(docs);
  } catch {
    return undefined;
  }
}
