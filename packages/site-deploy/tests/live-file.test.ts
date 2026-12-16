// The live check is filed on the job (LEDGER 4lo, 4lc): a pass and a
// failure are both on the record, and the launch needs a pass.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingOpenJob, marketingStartJobStep,
  marketingCloseStep, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import { marketingCheckLiveAndFile, type Resolver } from "../src";
import { on, reply, scripted } from "./kit";

const D = "demobakery.example", C = "demo-bakery", OP = "operator-own";
const enc = (s: string) => new TextEncoder().encode(s);
const res = (a: string[]): Resolver => ({ a: async () => a,
  cname: async () => [] });
const agent = { kind: "agent", id: "project-manager" } as const;

async function world() {
  const store = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 7, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0007",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: agent });
  return { env, store, job: j.ok ? j.job.number : "" };
}
const input = (job: string) => ({ jobNumber: job, domain: D,
  pointsAt: { type: "A" as const, content: "198.51.100.7" }, version: 1,
  pages: [{ path: "/", bytes: enc("<h1>Home</h1>") }] });
const site = (body: string) => scripted(
  on("GET", `https://${D}/`, reply(200, body))).http;

describe("the live check, filed", () => {
  it("files a pass as the job's live check", async () => {
    const w = await world();
    const r = await marketingCheckLiveAndFile(w.env, C, agent,
      { http: site("<h1>Home</h1>"), resolver: res(["198.51.100.7"]) },
      input(w.job));
    expect(r.result.passed).toBe(true);
    expect(r.filed.ok).toBe(true);
    const all = await w.store.list(C, "job-live-check");
    expect(all.ok && all.records.map((x) => x.record.passed))
      .toEqual([true]);
  });
  it("files a failure too, and it stands in the history", async () => {
    const w = await world();
    const r = await marketingCheckLiveAndFile(w.env, C, agent,
      { http: site("<h1>Other</h1>"), resolver: res(["198.51.100.7"]) },
      input(w.job));
    expect(r.result.passed).toBe(false);
    const all = await w.store.list(C, "job-live-check");
    expect(all.ok && all.records[0]?.record.passed).toBe(false);
    const k = { client: C, job: w.job, artifact: "website-launch",
      kind: "sign-off" as const, role: "operations-manager", round: 1 };
    await marketingStartJobStep(w.env, k, agent, "sonnet", 1);
    const closed = await marketingCloseStep(w.env, k, agent, "approved");
    expect(closed.ok).toBe(false);
  });
});
