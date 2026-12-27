// Money taken for a plan with no approval kept has a row on the team's
// list, once, until the approval is written again.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src/records";
import { unapprovedRows } from "../src/unapproved-rows";

const AT = "2026-12-05T09:00:00Z";
const charge = (id: string, state: string, approval: string) => ({
  record: { id, state, for: { kind: "plan", planApproval: approval } } });

describe("a plan charge with no approval", () => {
  it("has one row, closed once the approval is kept", async () => {
    let approvals: { record: { id: string } }[] = [];
    const ports = { store: { list: async (_c: string, kind: string,
      keep?: (r: any) => boolean) => ({ ok: true, records: (kind
      === "charge" ? [charge("ch1", "succeeded", "p1"),
        charge("ch2", "failed", "p2")] : approvals)
      .filter((r) => !keep || keep(r.record)) }) } };
    const records = memoryRecords();
    const step = () => unapprovedRows(ports as never, records, "c1", AT);
    const rows = async () => (await records.list<object>("senior-queue"))
      .map((x) => x.value);
    await step();
    await step();
    expect(await rows()).toMatchObject([{ status: "open",
      kind: "payment-held", client: "c1" }]);
    approvals = [{ record: { id: "p1" } }];
    await step();
    expect(await rows()).toMatchObject([{ status: "closed" }]);
  });
});
