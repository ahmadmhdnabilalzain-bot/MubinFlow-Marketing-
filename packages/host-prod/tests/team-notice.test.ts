// One notice to the team for each job matter, however often the runner
// looks.
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { tellTeam } from "../src/team-notice";

describe("the team is told of a job's matter once", () => {
  it("tells each open matter, once each", async () => {
    const records = memoryRecords();
    const put = (k: string, kind: string, status = "open") =>
      records.put("senior-queue", k, { client: "cafe", kind, status });
    await put("a", "triage");
    await put("b", "schedule-config-fault");
    await put("c", "piece-held");
    await put("d", "triage", "cleared");
    const sent: string[] = [];
    let up = false;
    const notify = { put: async (_c: string, n: { refersTo: string[] }) => {
      if (up) sent.push(n.refersTo[1]!);
      return { ok: up };
    } } as never;
    expect(await tellTeam(records, notify, "t")).toBe(0);
    up = true;
    expect(await tellTeam(records, notify, "t")).toBe(3);
    expect(await tellTeam(records, notify, "t")).toBe(0);
    expect(sent.sort()).toEqual(
      ["piece-held", "schedule-config-fault", "triage"]);
  });
  it("tells again for a new opening, and every kind unless named",
    async () => {
      const records = memoryRecords();
      const put = (at: string) => records.put("senior-queue", "k",
        { client: "cafe", kind: "form-flood", status: "open", at });
      const notify = { put: async () => ({ ok: true }) } as never;
      await put("1");
      expect(await tellTeam(records, notify, "t")).toBe(1);
      expect(await tellTeam(records, notify, "t")).toBe(0);
      await put("2");
      expect(await tellTeam(records, notify, "t")).toBe(1);
    });
  it("tells once more when a matter asks it, the age unchanged",
    async () => {
      const records = memoryRecords();
      const put = (more: object) => records.put("senior-queue", "k",
        { client: "cafe", kind: "film-unwatched", status: "open", at: "1",
          ...more });
      const keys: string[] = [];
      const notify = { put: async (_c: string,
        n: { idempotencyKey: string }) => {
        keys.push(n.idempotencyKey);
        return { ok: true };
      } } as never;
      await put({});
      expect(await tellTeam(records, notify, "t")).toBe(1);
      await put({ again: "2" });
      expect(await tellTeam(records, notify, "t")).toBe(1);
      expect(await tellTeam(records, notify, "t")).toBe(0);
      expect(new Set(keys).size).toBe(2);
    });
  it("does not announce again what was told before", async () => {
    const records = memoryRecords();
    await records.put("senior-queue", "k", { client: "cafe",
      kind: "triage", status: "open", at: "1" });
    await records.put("team-told", "k", { at: "0" });
    const notify = { put: async () => ({ ok: true }) } as never;
    expect(await tellTeam(records, notify, "t")).toBe(0);
  });
});
