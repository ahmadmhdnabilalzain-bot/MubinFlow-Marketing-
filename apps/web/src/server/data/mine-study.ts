// The full study of the client's own recommendation, as an appendix the
// client may open: the host lays out the signed assessments, unchanged.
import { marketingAppendix, type MarketingAppendix }
  from "@payroll/engine/marketing";
import type { Seat } from "../seat";
import { seatFor, yes, type Result } from "./common";

/** The appendix built from the client's signed assessments. */
export async function studyOf(seat: Seat, client: string):
Promise<Result<MarketingAppendix>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const l = await s.value.ports.store.list(client, "document", (d) =>
    d.envelope.artifact.startsWith("assessment-"));
  const docs = l.ok ? l.records.map((r) => r.record) : [];
  return yes(marketingAppendix(docs as never));
}
