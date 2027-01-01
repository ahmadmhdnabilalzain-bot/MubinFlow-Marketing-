import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  clientStep, newOrder, nextStep, SEARCH_STEPS, tick,
  type SearchOrder, type SearchPorts,
} from "../src/search-order";
import { clientApprove } from "../src/search-client";
import type { Approval, FindingIn } from "../src/search-set";

const approvals = JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8"));
const matter = approvals.matters.performance;
const rules = { seat: matter.seat as string };
const ev = [{ url: "https://client.example/" }];
const F: Record<string, FindingIn[]> = {
  "audit-technical": [{ id: "redirect-chain", level: "medium",
    owner: "seo-specialist", count: 3, evidence: ev }],
  "audit-onpage": [{ id: "title-missing", level: "high",
    owner: "seo-specialist", count: 2, evidence: ev }],
  "audit-local": [{ id: "hreflang-missing", level: "medium",
    owner: "seo-specialist", count: 1, evidence: ev }],
  "audit-geo": [{ id: "ai-no-jsonld", level: "medium",
    owner: "seo-specialist", count: 1, evidence: [] }],
};
const seen: string[] = [];
const ports = (verdicts: ("approved" | "returned")[] = ["approved"]):
SearchPorts => ({
  seen: async (_o: unknown, work: string) =>
    ({ brief: "b", client: "c", work }),
  audit: async (step) => { seen.push(step); return F[step] ?? []; },
  approve: async (_s, seat): Promise<Approval> => ({ seat,
    verdict: verdicts[0] ?? "approved", at: "",
    notes: verdicts.shift() === "returned" ? ["Mend the title."] : [] }),
  store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip",
  report: async () => "report made",
});
/** Runs to the client's preview, approves it, and runs on. */
const approved = async (o: SearchOrder, p = ports()) => {
  const r = await tick(o, p, "2026-12-20", rules);
  expect(r.waitingFor).toBe("client-approval");
  expect(clientApprove(o).ok).toBe(true);
  return tick(o, p, "2026-12-20", rules);
};
const paidOrder = (monthly = false): SearchOrder => {
  const o = newOrder("S-1", "c1", "https://client.example/", monthly,
    undefined, ["en", "ar"]);
  expect(clientStep(o, "brief").ok).toBe(true);
  expect(clientStep(o, "readback", "typed yes").ok).toBe(true);
  expect(clientStep(o, "payment", "evt-1").ok).toBe(true);
  return o;
};

describe("the search order", () => {
  it("has no step of a person of ours", () => {
    for (const s of SEARCH_STEPS) {
      expect(["client", "agent"]).toContain(s.who);
      expect(s.id).not.toMatch(/owner|operator/);
    }
  });
  it("runs from payment to the hand-over with no one else", async () => {
    const o = paidOrder();
    const r = await approved(o);
    expect(r.waitingFor).toBeNull();
    expect(o.done).toContain("handover");
    expect(o.done).not.toContain("monthly-report");
    expect(Object.keys(o.pack ?? {})).toContain("guide.ar.md");
    expect(o.set?.approval?.seat).toBe("performance-lead");
    expect(o.set?.items.map((i) => i.section).sort()).toEqual(["geo",
      "local", "onpage", "technical"]);
  });
  it("stops at the client's steps", async () => {
    const o = newOrder("S-2", "c1", "https://client.example/", false,
      undefined, ["en", "ar"]);
    expect((await tick(o, ports(), "d", rules)).waitingFor).toBe("brief");
  });
  it("runs the monthly report only when it was sold", async () => {
    const o = paidOrder(true);
    await approved(o);
    // made when its month has passed, not on the day of the hand-over
    expect(o.done).not.toContain("monthly-report");
    o.handedAt = "2026-01-01T00:00:00.000Z";
    await tick(o, ports(), "2026-03-01T00:00:00.000Z", rules);
    expect(o.done).toContain("monthly-report");
    expect(o.log).toContain("report made");
  });
});

describe("planted faults", () => {
  it("no audit before payment (pay first)", async () => {
    const o = newOrder("S-3", "c1", "https://client.example/", false,
      undefined, ["en", "ar"]);
    o.done.push("brief", "readback", "payment");
    const before = seen.length;
    const r = await tick(o, ports(), "d", rules);
    expect(r.ran).toEqual([]);
    expect(seen.length).toBe(before);
    expect(o.log[0]).toMatch(/pay first/);
  });
  it("a client step out of order, or without proof, is refused", () => {
    const o = newOrder("S-4", "c1", "https://client.example/", false,
      undefined, ["en", "ar"]);
    expect(clientStep(o, "payment", "x").ok).toBe(false);
    expect(clientStep(o, "brief").ok).toBe(true);
    expect(clientStep(o, "readback").ok).toBe(false);
    expect(clientStep(o, "audit-geo").ok).toBe(false);
  });
  it("approval by the wrong seat is refused", async () => {
    const o = paidOrder();
    const bad: SearchPorts = { ...ports(), approve: async () => ({
      seat: "seo-specialist", verdict: "approved", at: "", notes: [] }) };
    await tick(o, bad, "d", rules);
    expect(o.done).not.toContain("approval");
    expect(o.log.join()).toMatch(/not performance-lead/);
  });
  it("a return with no seat to answer it holds the order by the talk's "
    + "name", async () => {
    const o = paidOrder();
    for (let i = 0; i < 3; i += 1) {
      // talk-calls.ts (b, c): the silent seat's waits have to run out
      await tick(o, ports(["returned"]),
        `2026-12-2${i}T00:00:00.000Z`, rules);
    }
    expect(o.stuck)
      .toMatch(/talk S-1\/change-set\/1 is not confirmed, it waits for seo/);
    expect(o.done).not.toContain("approval");
  });
  it("no hand-over without an approved set", async () => {
    const o = paidOrder();
    o.done.push("audit-technical", "audit-onpage", "audit-local",
      "audit-geo", "change-set", "approval", "preview", "client-approval");
    await tick(o, ports(), "d", rules);
    expect(o.done).not.toContain("handover");
    expect(o.log.join()).toMatch(/before the change set is approved/);
  });
  it("a finding with no words stops the change set", async () => {
    const o = paidOrder();
    const p = { ...ports(), audit: async (s: string) => (s === "audit-geo"
      ? [{ id: "brand-new-rule", level: "low", owner: "x", count: 1,
        evidence: ev } as FindingIn] : []) };
    await tick(o, p, "d", rules);
    expect(o.done).not.toContain("change-set");
    expect(o.log.join()).toMatch(/no words for brand-new-rule/);
  });
  it("a step that keeps failing is stuck after three tries", async () => {
    const o = paidOrder();
    const p = { ...ports(), audit: async () => { throw new Error("down"); } };
    for (let i = 0; i < 3; i += 1) await tick(o, p, "d", rules);
    expect(o.stuck).toMatch(/audit-technical: down/);
    expect(nextStep(o)?.id).toBe("audit-technical");
  });
});
