// A job that gave up, ran slow or cannot read its order is on the team's
// queue, and the team is told once for each matter.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src";
import type { JobEnv } from "../src/jobs";
import { noteStepTime } from "../src/order-timing";
import { clearMatter, fileMatter } from "../src/team-matter";
import { triage } from "../src/triage";

const AT = "2026-12-23T08:00:00.000Z";
function env() {
  const e = { records: memoryRecords(), settings: {},
    host: { ports: { clock: { now: () => AT } } }, ports: {} };
  return { e: e as unknown as JobEnv };
}
const queue = async (e: JobEnv) => (await e.records.list<{ kind: string;
  status: string; at: string }>("senior-queue")).map((x) => x.value);

describe("the team's matters", () => {
  it("files one matter, whatever repeats", async () => {
    const { e } = env();
    const m = { client: "cafe", seat: "operations-manager" as const,
      kind: "schedule-config-fault", at: AT,
      reasons: ["bad file"] };
    await fileMatter(e, "cafe/o1/config", m);
    await fileMatter(e, "cafe/o1/config", { ...m, at: "later" });
    expect(await queue(e)).toMatchObject([{ status: "open", at: AT }]);
    await clearMatter(e, "cafe/o1/config");
    expect(await queue(e)).toMatchObject([{ status: "cleared" }]);
    await fileMatter(e, "cafe/o1/config", m);
    expect(await queue(e)).toMatchObject([{ status: "open" }]);
  });
  it("puts a slow step and a job that gave up on it", async () => {
    const { e } = env();
    // the client's own delay message is queued already
    await e.records.put("client-message", "cafe/delay/read-day/d1",
      { client: "cafe", key: "delay/read-day/d1", told: true });
    await noteStepTime(e, "cafe", "o1", "website-build", 100_000, AT);
    await triage(e, "cafe", { job: "read-day", slot: "d1",
      lastError: "no answer" } as never, AT);
    expect((await queue(e)).map((m) => m.kind))
      .toEqual(["triage", "triage"]);
  });
  it("opens again a matter marked done while the fault stands", async () => {
    const { e } = env();
    const m = { client: "cafe", seat: "operations-manager" as const,
      kind: "schedule-config-fault", at: AT,
      reasons: ["x"] };
    await fileMatter(e, "k", m);
    await e.records.put("senior-queue-work", "k", { of: AT,
      done: { at: "2026-12-23T08:05:00.000Z" }, log: [] });
    // not at once: the person has an hour to mend it
    await fileMatter(e, "k", { ...m, at: "2026-12-23T08:30:00.000Z" });
    expect(await queue(e)).toMatchObject([{ at: AT }]);
    const later = "2026-12-23T09:30:00.000Z";
    await fileMatter(e, "k", { ...m, at: later });
    expect(await queue(e)).toMatchObject([{ at: later }]);
  });
  it("clears a slow step's matter once it runs well", async () => {
    const { e } = env();
    await noteStepTime(e, "cafe", "o1", "website-build", 100_000, AT);
    await noteStepTime(e, "cafe", "o1", "website-build", 1, AT);
    expect(await queue(e)).toMatchObject([{ status: "cleared" }]);
  });
  it("keeps a reason whole", async () => {
    const { e } = env();
    await e.records.put("client-message", "cafe/delay/read-day/d1",
      { client: "cafe", key: "delay/read-day/d1", told: true });
    const long = "x".repeat(900);
    await triage(e, "cafe", { job: "read-day", slot: "d1",
      lastError: long } as never, AT);
    const [m] = await e.records.list<{ reasons: string[] }>("senior-queue");
    expect(m!.value.reasons[0]).toContain(long);
  });
  it("takes the newest reason, and opens anew when it got worse",
    async () => {
      const { e } = env();
      const m = { client: "cafe", seat: "operations-manager" as const,
      kind: "launch-stuck", at: AT,
        reasons: ["the host did not answer"] };
      await fileMatter(e, "k", m);
      await fileMatter(e, "k", { ...m, at: "later", reasons: ["slow"] });
      expect(await queue(e)).toMatchObject([{ at: AT,
        reasons: ["slow"] }]);
      await fileMatter(e, "k", { ...m, at: "worse", grave: true,
        reasons: ["NOT restored"] });
      expect(await queue(e)).toMatchObject([{ at: "worse",
        reasons: ["NOT restored"] }]);
    });
});
