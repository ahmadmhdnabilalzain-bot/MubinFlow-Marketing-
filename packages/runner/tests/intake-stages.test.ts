// What the staged questions add to the intake agents (LEDGER 4pj): the
// reply tool takes the fields of this service only, the agent is shown
// the service's set with what is answered, and the rules name the
// stages and the guardrails. No model is called.
import path from "node:path";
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
      const agent = runnerIntakeAgent({ root: ROOT, model: "m",
        limits: LIMITS, session: spy(seen, "reply", { say: "Hi" }) },
      newStats());
      await agent({ state: st("organic-social", { contact: { value: "x",
        at } }), floorMissing: ["offer"], prefilled: [],
        open: ["x"], sectors: [],
        siteFacts: [], turnFiles: [] });
      const r = seen[0]!;
      const reply = r.tools.find((t) => t.name === "reply")!;
      const props = reply.inputSchema["properties"] as Record<string,
        { items?: { properties: { field: { enum: string[] } } } }>;
      const fields = props["floor"]!.items!.properties.field.enum;
      expect(fields).toContain("cadence");
      expect(fields).not.toContain("enquiries");
      expect(Object.keys(props)).toEqual(expect.arrayContaining([
        "benchmarks", "directionPick", "assets", "deliverables"]));
      expect(r.first).toMatch(/"usuallyNeeded"/);
      expect(r.first).not.toMatch(/"stage"/);
      expect(r.first).toMatch(/Organic social/);
      expect(r.first).toMatch(/"answered": true/);
      expect(r.system).toMatch(/no stages, no order and no script/);
      expect(r.system.length).toBeLessThan(20_000);
      expect(reply.inputSchema["required"]).toContain("needs");
      expect(r.system).not.toMatch(/ordered a website/);
    });
});

describe("a handle in the reply", () => {
  it("is taken as a handle with its platform, not as an address",
    async () => {
      const agent = runnerIntakeAgent({ root: ROOT, model: "m",
        limits: LIMITS, session: spy([], "reply", { say: "Noted",
          benchmarks: [{ handle: "@a.b", platform: "instagram",
            like: "calm" }] }) }, newStats());
      const t = await agent({ state: st("organic-social"),
        floorMissing: [], prefilled: [], open: [], siteFacts: [], turnFiles: [],
        sectors: [] });
      expect(t.benchmarks).toEqual([{ handle: "@a.b",
        platform: "instagram", like: "calm" }]);
    });
});

describe("the rules", () => {
  it("hold a free talk, with the guardrails and the confirming word",
    () => {
      const t = stagedChatRules("website");
      expect(t).not.toMatch(/stage order|`questionSet`|staged-questions/);
      expect(t).toMatch(/matters most for this business/);
      expect(t).toMatch(/answer what the client asked/i);
      expect(t).toMatch(/what they still owe/);
      expect(t).toMatch(/directionPick/);
      expect(t).toMatch(/placeholder/);
      expect(t).toMatch(/read-back comes last/);
      expect(t).toMatch(/whether the client has a website/);
      expect(stagedChatRules("conversion")).not.toMatch(
        /has a website and its address/);
    });
  it("never ask a third time: a recommended answer is taken", () => {
    for (const svc of ["website", "search-optimisation",
      "paid-social"] as const) {
      const t = stagedChatRules(svc);
      expect(t).toMatch(/Never ask the same question a third time/);
      expect(t).toMatch(/take that recommended answer/);
      expect(t).toMatch(/corrects it at the read-back/);
    }
  });
  it("ask the reviewer for the list and the assets", () => {
    expect(stagedReviewRules("website")).toMatch(/upgrade/);
    expect(stagedReviewRules("paid-search")).not.toMatch(/upgrade/);
    expect(stagedReviewRules("paid-search")).toMatch(/deliverable list/);
  });
  it("reach the reviewer's run", async () => {
    const seen: SessionRequest[] = [];
    const rv = runnerIntakeReviewer({ root: ROOT, model: "m",
      limits: LIMITS, session: spy(seen, "verdict", { enough: true,
        gaps: [] }) });
    await rv({ service: "logo-identity", scenario: "new", floor: {},
      brief: { A: "b" }, study: null, uploads: [], benchmarks: [],
      directionPicked: undefined, assetsMissing: undefined,
      deliverables: ["a logo"] });
    expect(seen[0]!.system).toMatch(/Logo and identity/);
  });
  it("keeps the talk short", () => {
    const rules = stagedChatRules("website");
    expect(rules).toMatch(/at most two closely tied questions/);
    expect(rules).toMatch(/read.*files.*site.*before you ask/i);
    expect(rules).toMatch(/after payment.*not asked now/i);
    expect(rules).not.toContain("one thing asked");
  });

  it("puts the business before admin and does not press a stuck client",
    () => {
      for (const s of ["website", "organic-social", "paid-social"]) {
        const rules = stagedChatRules(s as never);
        expect(rules).toMatch(/a term only when asked/);
        expect(rules).toMatch(/name, number, handle.*come after/);
        expect(rules).toMatch(/Never ask again/);
        expect(rules).toMatch(/ask nothing else in that message/);
        expect(rules).toMatch(/what you need from them.*about the business/);
        expect(rules).toMatch(/Do not name again a file/);
      }
    });

  it("tells the agent the service's terms and asks for claims", () => {
    expect(stagedSetData(st("organic-social")).terms.join(" "))
      .toContain("not answered by then counts as approved");
    const rules = stagedChatRules("website");
    expect(rules).toMatch(/agree.*`terms`/s);
    expect(rules).toContain("`claims`");
    expect(rules).toContain("`answer`");
  });

  it("show the set with each question answered or not", () => {
    const d = stagedSetData(st("website", { contact: { value: "x", at } }));
    const q = d.usuallyNeeded;
    expect(q.find((x) => x.id === "contact")!.answered).toBe(true);
    expect(q.find((x) => x.id === "offer")!.answered).toBe(false);
    expect(d.directions).toHaveLength(3);
  });
});
