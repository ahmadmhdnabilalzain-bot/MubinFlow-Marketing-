// The launch service checks itself that the client given owns the job.
import { describe, expect, it } from "vitest";
import {
  marketingAskAdjustment, marketingDoneAdjustment, marketingFileLiveCheck,
  marketingFileSiteBar, marketingMemoryStore, marketingOpenJob,
  marketingRecordHosting, type MarketingJobEnv,
} from "../../src/marketing";

const C = "rimal-cafe", OTHER = "other-cafe", OP = "operator-own";
const by = { kind: "agent", id: "operations-manager" } as const;
const AT = "2026-12-16T09:05:00.000Z";

describe("a job named with another client", () => {
  it("is refused and leaves nothing written", async () => {
    const store = marketingMemoryStore();
    let t = 0;
    const env: MarketingJobEnv = { store, now: () =>
      new Date(Date.UTC(2026, 11, 16, 9, 0, t++)).toISOString() };
    await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
      at: AT });
    await store.create(C, "client-file", { client: C, number: "C-0042",
      strict: true, createdAt: AT });
    const j = await marketingOpenJob(env, { client: C, kind: "website",
      title: "Site", by });
    const jobNumber = j.ok ? j.job.number : "";
    const x = { client: OTHER, jobNumber };
    const all = [
      await marketingRecordHosting(env, { ...x, host: "cpanel",
        registrar: "r", dnsHolder: "uae-registrar", at: AT, by }),
      await marketingAskAdjustment(env, by, { ...x, request: "bigger" }),
      await marketingDoneAdjustment(env, by, { ...x, round: 1 }, "done"),
      await marketingFileLiveCheck(env, by, { ...x, domain: "a.example",
        version: 1, at: AT, https: true, dnsPointsAtHost: true,
        pages: [{ path: "/", status: 200, matchesBuild: true }],
        passed: true }),
      await marketingFileSiteBar(env, by, { ...x, version: 1, at: AT,
        results: [{ id: "a11y", status: "PASS", evidence: "ok" }] } as never),
    ];
    for (const r of all) expect(r).toMatchObject({ ok: false,
      code: "no-job" });
    for (const col of ["job-hosting", "job-adjustment", "job-live-check",
      "job-site-bar"] as const) {
      const l = await store.list(OTHER, col);
      expect(l.ok && l.records).toEqual([]);
    }
  });
});
