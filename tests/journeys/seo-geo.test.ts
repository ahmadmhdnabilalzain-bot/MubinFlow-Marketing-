// The SEO, GEO and related services journey (LEDGER 4sy, 4rw, 4re,
// 4rr, 4rz). Part one walks the real sign-up and stops at the first
// step the code cannot take. Part two runs the order machine after
// it: payment on a signed Stripe event through the real verify, the
// audits as recorded findings, the senior seat's approval, and the
// hand-over pack with its guides in both languages.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  clientStep, newOrder, tick, type SearchPorts,
} from "../../packages/worker-service/src/search-order";
import type { Approval, FindingIn }
  from "../../packages/worker-service/src/search-set";
import { serviceJobs } from "../../packages/host-prod/src";
import { stripePay } from "../../packages/pay-stripe/src";
import { LANGS, signedPaid, Trail, wired, type Lang } from "./kit";
import { payAndStart, signUp, world } from "./world";

const approvals = JSON.parse(readFileSync(new URL(
  "../../org/approvals.json", import.meta.url), "utf8"));
const matter = approvals.matters.performance;
const rules = { seat: matter.seat as string, escalateTo:
  approvals.escalation[matter.seat] as string,
maxReturns: approvals.maxReturns as number };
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
const portsOf = (): SearchPorts => ({
  audit: async (step) => F[step] ?? [],
  approve: async (_s, seat): Promise<Approval> => ({ seat,
    verdict: "approved", at: "", notes: [] }),
  store: async () => undefined,
  report: async () => "report made" });

describe.each(LANGS)("seo-geo journey (%s)", (lang: Lang) => {
  it("runs from sign-up on, or names the missing step", async () => {
    const t = new Trail("seo-geo", lang, "SEO-AR");
    const w = await world();
    const up = await signUp(w, "search-optimisation");
    if (!up.order) {
      t.stop("sign-up", "SEO-01", `the order cannot be started: `
        + `${up.refused?.code} "${up.refused?.message}" (sign-up lists `
        + "only the website in MARKETING_SIGNUP_SERVICES)");
    }
    t.did("sign-up");
    const unit = await payAndStart(w, t, up as Required<typeof up>);
    if (unit.includes("no order machine")) {
      t.stop("making", "SEO-07", "the paid unit ended with no machine "
        + "joined for the service ("
        + "the search machine has no production doors for the "
        + "audits and the senior seat"
        + `): ${unit.slice(0, 160)}`);
    }
    t.did("making");
    t.end();
  });
});

describe.each(LANGS)("seo-geo after sign-up (%s)", (lang: Lang) => {
  it("pays on a signed event, audits, approves by the senior seat and "
    + "hands over a pack with guides", async () => {
    const pay = stripePay({ key: async () => "sk_test",
      webhookSecret: async () => "whsec_t",
      http: async () => ({ status: 404, body: "{}" }) });
    const now = Date.parse("2026-12-21T08:00:00Z");
    const e = signedPaid({ session: "cs_s", client: "c1", order: "S-1",
      amount: 150000, secret: "whsec_t", nowMs: now, id: "q1" });
    expect((await pay.verify(e.body, "t=1,v1=00", now)).ok).toBe(false);
    const v = await pay.verify(e.body, e.header, now);
    expect(v.ok).toBe(true);
    const o = newOrder("S-1", "c1", "https://client.example/", true);
    expect(clientStep(o, "brief").ok).toBe(true);
    // no payment before the read-back is confirmed
    expect(clientStep(o, "payment", "evt").ok).toBe(false);
    expect(clientStep(o, "readback", "typed yes").ok).toBe(true);
    // nothing is audited before the verified event
    expect((await tick(o, portsOf(), "2026-12-21", rules)).waitingFor)
      .toBe("payment");
    expect(clientStep(o, "payment", v.ok ? v.event.id : "").ok).toBe(true);
    const r = await tick(o, portsOf(), "2026-12-21", rules);
    expect(r.waitingFor).toBeNull();
    expect(o.done).toEqual(expect.arrayContaining(["audit-technical",
      "audit-onpage", "audit-local", "audit-geo", "change-set", "approval",
      "handover", "monthly-report"]));
    expect(o.set?.approval?.seat).toBe(rules.seat);
    const pack = o.pack ?? {};
    expect(Object.keys(pack)).toEqual(expect.arrayContaining([
      `guide.${lang}.md`, `change-set.${lang}.md`, "README.md"]));
    expect(pack[`guide.${lang}.md`]!.length).toBeGreaterThan(40);
  });
});
