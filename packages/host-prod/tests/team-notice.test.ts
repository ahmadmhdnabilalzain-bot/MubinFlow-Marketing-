// One notice to the team for each job matter, however often the runner
// looks.
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { tellTeam } from "../src/team-notice";

describe("the team is told of a job's matter once", () => {
  it("tells triage and config faults only, once each", async () => {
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
    expect(await tellTeam(records, notify, "t")).toBe(2);
    expect(await tellTeam(records, notify, "t")).toBe(0);
    expect(sent.sort()).toEqual(["schedule-config-fault", "triage"]);
  });
});
