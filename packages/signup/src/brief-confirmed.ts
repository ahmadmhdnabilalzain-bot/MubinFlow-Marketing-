// LEDGER 4re: payment is asked only once the intake is complete and
// the client has confirmed the brief. The brief is the job's
// client-brief document: signed off, with the client's own approval
// on it (the read-back they typed their confirming word on).
import type { MarketingStore } from "@payroll/marketing/marketing";

/** Whether the job of this order holds a signed-off client brief that
 * the client approved. */
export function storeBriefConfirmed(s: Pick<MarketingStore, "list">) {
  return async (client: string, order: { id: string }) => {
    const jobs = await s.list(client, "job");
    const job = jobs.ok ? jobs.records.map((r) => r.record)
      .find((j) => j.order === order.id) : undefined;
    if (!job) return false;
    const docs = await s.list(client, "document", (d) =>
      d.jobNumber === job.number
      && d.envelope.artifact === "client-brief");
    return docs.ok && docs.records.some((d) =>
      ["signed-off", "released"].includes(d.record.envelope.status)
      && d.record.envelope.clientApproval !== undefined);
  };
}
