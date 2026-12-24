// An approval counts only while what the client was shown still stands:
// for the zip, for closing the job, and again after a change and back.
import { describe, expect, it } from "vitest";
import {
  marketingCloseStep, marketingDeliverZip, marketingFinalApproval,
  marketingLaunchProblems, marketingRecordHosting,
} from "../../src/marketing";
import {
  agent, C, client, ready, reportsFor, RIGHTS, SITE, V, W, world, PACK,
} from "./zip-kit";

const A = "a".repeat(64), B = "b".repeat(64);
const CHANGED = "changed since the client approved it";

const approve = (w: W, fingerprint: string) =>
  marketingFinalApproval(w.env, client, { client: C, jobNumber: w.job,
    version: V, at: w.now(), fingerprint,
    approvedBy: { name: "Layla", role: "founder" },
    proof: "the approve button on the job page" });

const noHost = (w: W) => marketingRecordHosting(w.env, { client: C,
  jobNumber: w.job, host: "none-yet", domain: "demo-bakery.ae",
  registrar: "not yet chosen", dnsHolder: "unknown", at: w.now(),
  by: client });

const deliver = (w: W) => marketingDeliverZip(w.env, agent, { client: C,
  job: w.job, version: V, name: "Rimal Cafe", files: SITE,
  reports: reportsFor(), pack: PACK, rights: RIGHTS, pageRate: async () => [],
    keep: (n) => `deliveries/${n}` });

async function approved(stands: () => string) {
  const w = await world();
  await ready(w);
  await noHost(w);
  expect((await approve(w, A)).ok).toBe(true);
  w.env.stands = async () => stands();
  return w;
}

describe("an approval of what no longer stands", () => {
  it("sends no zip", async () => {
    const w = await approved(() => B);
    const d = await deliver(w);
    expect(d.ok ? "" : d.message).toContain(CHANGED);
  });
  it("closes no launch step", async () => {
    const w = await approved(() => B);
    const r = await marketingCloseStep(w.env, { client: C, job: w.job,
      artifact: "website-launch", kind: "sign-off" as const,
      role: "operations-manager", round: 1 },
    agent, "approved");
    expect(r.ok ? "" : r.message).toContain(CHANGED);
  });
  it("still counts while it stands", async () => {
    const w = await approved(() => A);
    const p = await marketingLaunchProblems(w.store, C, w.job,
      { zip: true, stands: await w.env.stands!(C, w.job) });
    expect(p).toEqual([]);
    expect((await deliver(w)).ok).toBe(true);
  });
  it("is given again after a change and back", async () => {
    const w = await approved(() => A);
    expect((await approve(w, B)).ok).toBe(true);
    expect((await approve(w, A)).ok).toBe(true);
    const again = await approve(w, A);
    expect(again.ok ? "" : again.code).toBe("exists");
  });
});
