// A plan charge that was taken with no approval kept: a row on the
// team's queue at each clock step until the approval is there again, so
// the money is never only a notice.
import type { ServiceRecords } from "./records";
import type { ServicePorts } from "./types";

type Row = { status: string };

export async function unapprovedRows(ports: ServicePorts,
  records: ServiceRecords, client: string, now: string): Promise<void> {
  const [charges, plans] = await Promise.all([
    ports.store.list(client, "charge",
      (c) => c.for.kind === "plan" && c.state === "succeeded"),
    ports.store.list(client, "plan-approval")]);
  // an unread store opens and closes nothing
  if (!charges.ok || !plans.ok) return;
  const have = new Set(plans.records.map((r) => r.record.id));
  for (const { record: c } of charges.records) {
    if (c.for.kind !== "plan") continue;
    const key = `${client}/money-unapproved/${c.id}`;
    const open = (await records.get<Row>("senior-queue", key))?.status
      === "open";
    if (open === !have.has(c.for.planApproval)) continue;
    await records.put("senior-queue", key, { client, order: "-",
      seat: "account-manager", kind: "payment-held",
      status: open ? "closed" : "open", at: now,
      reasons: [open ? "the approval is kept" : "a plan was paid and no "
        + "approval of it is kept: write the approval again"],
      by: { kind: "system", id: "unapproved-rows" } });
  }
}
