// The intake talk as the two agents are given it (LEDGER 5by, 5cw):
// the briefing heads the interviewer's instructions, no stage or
// written question reaches it on any service, and a guess only the
// client can settle shuts the payment page. No model is called.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  newStats, runnerIntakeAgent, runnerIntakeReviewer, type ModelSession,
  type SessionRequest,
} from "../src";
import { talkHeld, talkReviewRules, talkRules } from "../src/intake-talk";
import { INTAKE_BRIEFING } from "../src/intake-briefing";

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

const SERVICES = ["website", "organic-social", "paid", "paid-social",
  "paid-search", "search-keywords", "search-optimisation",
  "email-and-messaging", "conversion", "logo-identity"] as const;

type Row = { stages: { title: { en: string };
  questions: { en: string[] }[] }[] };
const written = (service: string) => {
  const set = JSON.parse(readFileSync(path.join(ROOT, "org", "intake",
    `${service}.json`), "utf8")) as Row;
  return set.stages.flatMap((s) => [`"${s.title.en}"`,
    ...s.questions.map((q) => q.en.join(" ").slice(0, 45))]);
};

describe("what reaches the interviewing agent", () => {
  it.each(SERVICES)("%s: the briefing first, and no stage or written "
    + "question", async (service) => {
    const seen: SessionRequest[] = [];
    const agent = runnerIntakeAgent({ root: ROOT, model: "m",
      limits: LIMITS, session: spy(seen, "reply", { say: "Hi" }) },
    newStats());
    await agent({ state: { ...(st(service) as object), brief: {
      "Still to settle": "Not yet answered: contact, site." } } as never,
    floorMissing: ["offer"], prefilled: [], open: ["ZZOPEN"], sectors: [],
    siteFacts: [], turnFiles: [] });
    const r = seen[0]!;
    const all = `${r.system}\n${r.first}\n${JSON.stringify(r.tools)}`;
    expect(r.system.startsWith(INTAKE_BRIEFING)).toBe(true);
    const leaked = written(service).filter((w) => all.includes(w));
    expect(leaked).toEqual([]);
    expect(all).not.toMatch(/questionSet|askInArabic|stage order/);
    expect(r.first).not.toMatch(/requiredStillMissing|ZZOPEN|Not yet/);
  });
  it("says the talk is the only chance and how to hold it", () => {
    expect(INTAKE_BRIEFING).toMatch(/only chance/);
    expect(INTAKE_BRIEFING).toMatch(/work backwards/);
    expect(INTAKE_BRIEFING).toMatch(/Look first/);
    expect(INTAKE_BRIEFING).toMatch(/one or two open questions/);
    expect(INTAKE_BRIEFING).toMatch(/I do not know/);
    expect(INTAKE_BRIEFING).toMatch(/read the whole back/);
  });
  it("may record only the fields of its service", async () => {
    const seen: SessionRequest[] = [];
    const agent = runnerIntakeAgent({ root: ROOT, model: "m",
      limits: LIMITS, session: spy(seen, "reply", { say: "Hi" }) },
    newStats());
    await agent({ state: st("organic-social"), floorMissing: [],
      prefilled: [], open: [], sectors: [], siteFacts: [], turnFiles: [] });
    const reply = seen[0]!.tools.find((t) => t.name === "reply")!;
    const props = reply.inputSchema["properties"] as Record<string,
      { items?: { properties: { field: { enum: string[] } } } }>;
    const fields = props["floor"]!.items!.properties.field.enum;
    expect(fields).toContain("cadence");
    expect(fields).not.toContain("enquiries");
  });
  it("is held only the service, its directions and the list's state", () => {
    const d = talkHeld(st("website"));
    expect(Object.keys(d)).toEqual(["service", "directions",
      "deliverablesConfirmed"]);
    expect(d.directions).toHaveLength(3);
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
  it("keep the guardrails, and ask websites where the site goes", () => {
    const t = talkRules("website");
    expect(t).toMatch(/directionPick/);
    expect(t).toMatch(/placeholder/);
    expect(t).toMatch(/read-back comes last/);
    expect(t).toMatch(/whether the client has a website/);
    expect(t).toMatch(/web space are/);
    expect(talkRules("conversion")).not.toMatch(
      /has a website and its address/);
    expect(talkRules("paid-social")).not.toMatch(/web space/);
  });
  it("never ask a third time: a proposal is put instead", () => {
    for (const svc of SERVICES) {
      const t = talkRules(svc);
      expect(t).toMatch(/Never put the same question a third time/);
      expect(t).toMatch(/take the client's yes/);
    }
  });
  it("ask the reviewer what each maker would guess", async () => {
    expect(talkReviewRules("website")).toMatch(/upgrade/);
    expect(talkReviewRules("paid-search")).not.toMatch(/upgrade/);
    expect(talkReviewRules("paid-search")).toMatch(/each later maker/);
    expect(talkReviewRules("website")).toMatch(/web space/);
    const seen: SessionRequest[] = [];
    const rv = runnerIntakeReviewer({ root: ROOT, model: "m",
      limits: LIMITS, session: spy(seen, "verdict", { enough: true,
        guesses: [] }) });
    await rv(BRIEF("logo-identity"));
    expect(seen[0]!.system).toMatch(/Logo and identity/);
  });
});

const BRIEF = (service: string) => ({ service, scenario: "new" as const,
  floor: {}, brief: { A: "b" }, study: null, uploads: [], benchmarks: [],
  directionPicked: undefined, assetsMissing: undefined,
  deliverables: ["a logo"] }) as never;

const judge = (service: string, answer: object) => runnerIntakeReviewer({
  root: ROOT, model: "m", limits: LIMITS,
  session: spy([], "verdict", answer) })(BRIEF(service));

const HOSTED = { domain: "with GoDaddy", webSpace: "none" };
const guess = (onlyClient: boolean) => ({ maker: "launch-plan",
  what: "the opening day", onlyClient });

describe("the verdict, in code", () => {
  it("shuts payment while one guess is the client's to settle", async () => {
    expect(await judge("paid-search", { enough: true,
      guesses: [guess(true)] })).toEqual({ enough: false,
      gaps: ["launch-plan: the opening day"] });
  });
  it("lets a guess a maker can settle itself pass", async () => {
    expect(await judge("paid-search", { enough: true,
      guesses: [guess(false)] })).toEqual({ enough: true, gaps: [] });
  });
  it("shuts a website while the domain or web space is unsaid",
    async () => {
      for (const hosting of [undefined, { domain: "none",
        webSpace: "unknown" }, { domain: "", webSpace: "none" }]) {
        const v = await judge("website", { enough: true, guesses: [],
          hosting });
        expect(v.enough).toBe(false);
        expect(v.gaps[0]).toMatch(/or that they have none/);
      }
      expect((await judge("website", { enough: true, guesses: [],
        hosting: HOSTED })).enough).toBe(true);
    });
});
