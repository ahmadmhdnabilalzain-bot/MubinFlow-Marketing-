// A job's matter has its agent (owner's order, task 4): an order loop
// that throws is filed, and an open row follows the agent now named.
import { describe, expect, it } from "vitest";
import { runJobs, type JobEnv } from "../src/jobs";
import { memoryRecords } from "../src/records";
import { fileMatter } from "../src/team-matter";

const env = () => ({ records: memoryRecords() }) as unknown as JobEnv;
const rows = async (e: JobEnv) => new Map((await e.records
  .list<{ seat: string }>("senior-queue"))
  .map((x) => [x.key, x.value.seat]));

describe("a job's matter", () => {
  it("follows the agent an open row is filed for anew", async () => {
    const e = env();
    const m = { client: "c", kind: "triage", at: "2026-12-07T05:00:00Z",
      reasons: ["broke"] };
    await fileMatter(e, "c/x", { ...m, seat: "copywriter" });
    await fileMatter(e, "c/x", { ...m, seat: "web-developer" });
    expect((await rows(e)).get("c/x")).toBe("web-developer");
  });

  it("is filed for each order loop that throws", async () => {
    const e = { ...env(), locked: async () => {
      throw new Error("broken");
    } } as unknown as JobEnv;
    await runJobs(e, "c", "2026-12-07T05:00:00Z");
    const got = await rows(e);
    for (const id of ["website", "logo", "search", "schedule", "ads"]) {
      expect(got.get(`c/step/${id}-order`), id).toBe("project-manager");
    }
  });
});
