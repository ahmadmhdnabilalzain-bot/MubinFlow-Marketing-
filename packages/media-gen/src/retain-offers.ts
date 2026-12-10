// What each provider lets us delete, read from its pages. Higgsfield:
// https://docs.higgsfield.ai/docs/concepts/billing-and-retention.md,
// https://docs.higgsfield.ai/docs/enterprise/data-retention.md and
// https://docs.higgsfield.ai/docs/api-reference/requests/
// delete-request-data.md, read on 2026-12-10. They say: request files
// are kept seven days after the request finishes; `DELETE
// /requests/{request_id}` removes a finished request's input and output
// files, prompt and parameters now; billing records are kept; repeating
// the call gives the same answer; 404 means the request does not exist
// or is another account's, 409 means it is still queued or running,
// 503 means try later. No other provider's deletion page has been read
// for this table, so none is claimed for them: they are "not offered"
// here until a page is read and a row is added.
import type { Offer } from "./retain-types";

/** The offers, one row per provider. */
export const RETAIN_OFFERS: readonly Offer[] = [
  { provider: "higgsfield", readAt: "2026-12-10", deletes: true,
    source: "docs.higgsfield.ai, billing-and-retention and "
      + "delete-request-data",
    defaultKeepSeconds: 7 * 24 * 3600,
    staysAfterDelete: "billing records are kept" },
];

/** The row for a provider, or a row that claims no deletion. */
export function offerFor(provider: string): Offer {
  return RETAIN_OFFERS.find((o) => o.provider === provider)
    ?? { provider, readAt: "2026-12-10", deletes: false,
      source: "no deletion page has been read for this provider",
      staysAfterDelete: "not stated" };
}
