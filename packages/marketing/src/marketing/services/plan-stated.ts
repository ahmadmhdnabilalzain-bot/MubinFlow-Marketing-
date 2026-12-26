// The words a standing release states are the words of the documents
// it rests on: which platforms, which slots, which reply classes. The
// rule that reads them from a document's rows belongs to the engine;
// until it is there the host gives none, and a record then points to
// its documents and covers nothing by itself (a person is still asked).
import type {
  MarketingStandingReleaseId, MarketingStoredDocument,
} from "@payroll/contract";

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
