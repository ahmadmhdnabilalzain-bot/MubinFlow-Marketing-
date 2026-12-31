import { join } from "node:path";
import { readFileSync } from "node:fs";
// What the staged questions add to the intake agents (LEDGER 4pj): the
// reply tool takes the fields of this service only, the agent is shown
// the service's set with what is answered, and the rules name the
// stages and the guardrails. No model is called.
import path from "node:path";
import { MARKETING_INTAKE_SERVICES } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  newStats, runnerIntakeAgent, runnerIntakeReviewer, type ModelSession,
  type SessionRequest,
} from "../src";
import {
  stagedChatRules, stagedReviewRules, stagedSetData,
} from "../src/intake-stages";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const LIMITS = { maxTurns: 6, maxSeconds: 30, maxCostMicros: 100_000 };
const at = "2026-12-18T09:00:00.000Z";
const st = (service: string, floor = {}) => ({ service, turns: [], floor,
  brief: {}, uploads: [], scenario: null, benchmarks: [] }) as never;

function spy(seen: SessionRequest[], tool: string,
  answer: object): ModelSession {
  return { run: async (r) => {
    seen.push(r);
    await r.dispatch(tool, answer);
    return { reason: "finished", turns: 1, costMicros: 1,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } };
}

describe("the agent of a service", () => {
  it("is shown its own set, and may record only its own fields",
    async () => {
      const seen: SessionRequest[] = [];
      const agent = runnerIntakeAgent({ root: ROOT,
        limits: LIMITS, session: spy(seen, "reply", { say: "Hi" }) },
      newStats());
      await agent({ state: st("organic-social", { contact: { value: "x",
        at } }), floorMissing: ["offer"], prefilled: [],
        open: ["x"], sectors: [],
        turnFiles: [] });
      const r = seen[0]!;
      const reply = r.tools.find((t) => t.name === "reply")!;
      const props = reply.inputSchema["properties"] as Record<string,
        { items?: { properties: { field: { enum: string[] } } } }>;
      const fields = props["floor"]!.items!.properties.field.enum;
      expect(fields).toContain("cadence");
      expect(fields).not.toContain("enquiries");
      expect(Object.keys(props)).toEqual(expect.arrayContaining([
        "benchmarks", "assets", "deliverables"]));
      expect(r.first).toMatch(/"questionSet"/);
      expect(r.first).toMatch(/Social media content creation/);
      expect(r.first).toMatch(/"answered": true/);
      expect(r.system).toMatch(/no fixed order and no scripted/);
      expect(r.system).not.toMatch(/ordered a website/);
    });
});

describe("a handle in the reply", () => {
  it("is taken as a handle with its platform, not as an address",
    async () => {
      const agent = runnerIntakeAgent({ root: ROOT,
        limits: LIMITS, session: spy([], "reply", { say: "Noted",
          benchmarks: [{ handle: "@a.b", platform: "instagram",
            like: "calm" }] }) }, newStats());
      const t = await agent({ state: st("organic-social"),
        floorMissing: [], prefilled: [], open: [], turnFiles: [],
        sectors: [] });
      expect(t.benchmarks).toEqual([{ handle: "@a.b",
        platform: "instagram", like: "calm" }]);
    });
});

describe("the rules", () => {
  it("say plainly what we do not sell, in every service's chat", () => {
    for (const s of MARKETING_INTAKE_SERVICES) {
      expect(stagedChatRules(s).replace(/\s+/g, " "), s).toContain(
        "a thing outside our five services (website, logo and identity, "
        + "social content, search, paid ads) is said plainly to be one "
        + "we do not do.");
    }
  });
  it("set no order, and keep the guardrails and the confirming word",
    () => {
      const t = stagedChatRules("website");
      expect(t).toMatch(/no fixed order and no scripted question/);
      expect(t).toMatch(/Never show the client the list of lines/);
      expect(t).not.toMatch(/stage order|a stage at a time/);
      expect(t).toMatch(/never a must/);
      expect(t).toMatch(/placeholder/);
      expect(t).toMatch(/read-back comes last/);
      expect(t).toMatch(/whether the client has a website/);
      expect(stagedChatRules("logo-identity")).not.toMatch(
        /has a website and its address/);
    });
  it("tells a client plainly we run no install ads and no lists", () => {
    const t = stagedChatRules("paid-social");
    expect(t).toMatch(/We do not run app-install ads/);
    expect(t).toMatch(/do not build audiences from customer lists/);
    expect(t).toMatch(/visits, enquiries, bookings and sales/);
  });
  // LEDGER 5dp: nothing a later step needs is taken for the client
  it("no answer is ever taken for a silent client", () => {
    for (const svc of ["website", "logo-identity", "organic-social",
      "search-optimisation", "paid-social"] as const) {
      const t = stagedChatRules(svc);
      expect(t).not.toMatch(/take that recommended answer|move on/);
      expect(t).toMatch(/Never take an answer for the client/);
      expect(t).toMatch(/record the choice once they confirm it/);
      expect(t).toMatch(/never for a fact, a file, a licence, a language/);
      expect(t).toMatch(/or a price/);
      expect(t).toMatch(/the order waits/);
      expect(t).toMatch(/send it later/);
    }
  });
  it("the guides the chat reads say the same", () => {
    const guide = (p: string) => readFileSync(join(ROOT,
      "skills/client-onboarding", p), "utf8").replace(/\s+/g, " ");
    const needs = guide("frameworks/needs-method.md");
    expect(needs).not.toMatch(/do not hold the order/);
    expect(needs).toMatch(/send it later[^.]*stays `open`/);
    const lead = guide("playbooks/lead-a-non-marketer.md");
    expect(lead).not.toMatch(/blank[^.]*choose the recommended answer/);
    expect(lead).toMatch(/only when the client says "you decide"/);
  });
  it("ask the reviewer for the list and the assets", () => {
    expect(stagedReviewRules("website")).toMatch(/upgrade/);
    expect(stagedReviewRules("paid-search")).not.toMatch(/upgrade/);
    expect(stagedReviewRules("paid-search")).toMatch(/deliverable list/);
  });
  it("reach the reviewer's run", async () => {
    const seen: SessionRequest[] = [];
    const rv = runnerIntakeReviewer({ root: ROOT,
      limits: LIMITS, session: spy(seen, "verdict", { enough: true,
        gaps: [] }) });
    await rv({ service: "logo-identity", scenario: "new", floor: {},
      brief: { A: "b" }, study: null, uploads: [], benchmarks: [],
      assetsMissing: undefined,
      deliverables: ["a logo"] });
    expect(seen[0]!.system).toMatch(/Logo and identity/);
  });
  it("show the set with each question answered or not", () => {
    const d = stagedSetData(st("website", { contact: { value: "x", at } }));
    expect(d).not.toHaveProperty("stages");
    const q = d.lines;
    expect(q.find((x) => x.id === "contact")!.answered).toBe(true);
    expect(q.find((x) => x.id === "offer")!.answered).toBe(false);
    expect(d).not.toHaveProperty("directions");
  });
});

describe("one checklist line at a time", () => {
  it.each(MARKETING_INTAKE_SERVICES)("stands in the rules of %s", (s) => {
    const rules = stagedChatRules(s);
    expect(rules).toContain("one line at a time");
    expect(rules).toContain("to confirm, asks none");
  });
});
