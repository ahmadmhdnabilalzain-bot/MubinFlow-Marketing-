import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { decideMatters } from "../src/team-decide";
import { TEAM_QUEUE, TEAM_WORK } from "../src/team-queue";

describe("a seat's note on a matter", () => {
  it("keeps every word the seat wrote", async () => {
    const records = memoryRecords();
    const why = `${"the order waits on the client. ".repeat(40)}The end.`;
    await records.put(TEAM_QUEUE, "c1/k1", { client: "c1", kind: "other",
      order: "O1", at: "2026-12-20T06:00:00Z", status: "open" });
    await decideMatters({ records, at: "2026-12-20T08:00:00Z",
      seat: async () => async () => ({ text: JSON.stringify({
        act: "hold", why }) }), fixes: {}, host: {} as never,
      owner: async () => undefined });
    const kept = await records.get<{ log: { note: string }[] }>(
      TEAM_WORK, "c1/k1");
    expect(kept?.log[0]?.note).toContain("The end.");
  });
});
