// The agent on each client step (LEDGER 4lx) is a constant of the
// code, taken from the roster, so the chart can probe it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MARKETING_STEP_AGENTS, marketingHostingAnswered, marketingMemoryStore,
  marketingOpenJob, marketingStepAgent, type MarketingStepAgentId,
} from "../../src/marketing";

const roster = (JSON.parse(readFileSync(new URL(
  "../../../../org/org.json", import.meta.url), "utf8")) as
  { agents: { id: string }[] }).agents;

const WANT: Record<MarketingStepAgentId, string> = {
  "sign-up": "account-manager", payment: "account-manager",
  "hosting-answer": "account-manager", connection: "web-developer",
  guide: "web-developer", "dns-change": "web-developer",
  "grant-close": "web-developer" };

describe("which agent is on each client step", () => {
  it.each(Object.entries(WANT))("%s is the %s", (step, agent) => {
    expect(MARKETING_STEP_AGENTS[step as MarketingStepAgentId].agent)
      .toBe(agent);
    expect(marketingStepAgent(step as MarketingStepAgentId))
      .toMatchObject({ kind: "agent", id: agent, step });
  });
  it("every agent named is in the roster (org/org.json)", () => {
    for (const s of Object.values(MARKETING_STEP_AGENTS)) {
      const r = roster.find((x) => x.id === s.agent);
      expect(r, s.agent).toBeDefined();
    }
  });
  it("the hosting answer says who received it", async () => {
    const store = marketingMemoryStore();
    const C = "demo-bakery";
    const now = () => "2026-12-16T10:00:00.000Z";
    await store.create("operator-own", "client-number", { client:
      "operator-own", n: 3, owner: C, at: now() });
    await store.create(C, "client-file", { client: C, number: "C-0003",
      strict: true, createdAt: now() });
    const env = { store, now };
    const j = await marketingOpenJob(env, { client: C, kind: "website",
      title: "Site", by: { kind: "agent", id: "account-manager" } });
    if (!j.ok) throw new Error(j.message);
    const r = await marketingHostingAnswered(env, C, j.job.number,
      { kind: "client", id: "owner" }, { host: "cloudflare",
        registrar: "Cloudflare", domain: "client-site.ae",
        dnsHolder: "cloudflare" });
    expect(r.ok && r.receivedBy).toMatchObject({ id: "account-manager",
      step: "hosting-answer" });
  });
});
