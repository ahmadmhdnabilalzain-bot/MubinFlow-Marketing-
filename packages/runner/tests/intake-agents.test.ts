// The intake chat's two agents over a scripted session (LEDGER 4lq):
// each reads its own packs (knowledge search, read), answers with its
// one tool, and a run that gives no answer or a wrong shape fails
// loudly. No model is called.
import path from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  INTAKE_CHAT_TOOLS, INTAKE_CHAT_TOOLSET, newStats, runnerIntakeAgent,
  runnerIntakeReviewer, type ModelSession, type SessionRequest,
} from "../src";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const LIMITS = { maxTurns: 6, maxSeconds: 30, maxCostMicros: 100_000 };

/** A session that runs `steps` against the dispatcher, then ends. */
function session(steps: (r: SessionRequest) => Promise<void>,
  seen: SessionRequest[] = []): ModelSession {
  return { run: async (r) => {
    seen.push(r);
    await steps(r);
    return { reason: "finished", turns: 2, costMicros: 12_000,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } };
}
const state = { turns: [], floor: {}, brief: {}, uploads: [],
  scenario: null, service: "website", benchmarks: [] } as never;
const input = { state, floorMissing: ["contact"], prefilled: [],
  open: ["no brief"],
  sectors: ["health"],
  turnFiles: [] };

describe("the intake agent over the runner", () => {
  it("holds no reading tool, answers with reply and is counted", async () => {
    const seen: SessionRequest[] = [];
    const stats = newStats();
    const agent = runnerIntakeAgent({ root: ROOT,
      limits: LIMITS, session: session(async (r) => {
        const k = await r.dispatch("read",
          { path: "client-onboarding/SKILL.md" });
        expect(k.text).toContain("refused");
        await r.dispatch("reply", { say: "Hello, who am I speaking to?" });
      }, seen) }, stats);
    const t = await agent(input);
    expect(t.say).toBe("Hello, who am I speaking to?");
    expect(stats).toMatchObject({ calls: 1, costMicros: 12_000,
      failed: 0 });
    const names = seen[0]!.tools.map((x) => x.name);
    expect(names.sort()).toEqual([...INTAKE_CHAT_TOOLS].filter((n) =>
      n !== "verdict").sort());
    expect(INTAKE_CHAT_TOOLSET).toBe("intake-chat");
    expect(seen[0]!.system).not.toMatch(/knowledge_search|skills\//);
    expect(seen[0]!.first).toMatch(/DATA from chat/);
  });
  it("carries a question to a colleague and its answer's verdict "
    + "through (5dp)", async () => {
    const seen: SessionRequest[] = [];
    const colleague = { seat: "marketing-strategist", question: "Which?",
      points: ["cakes"] };
    const talk = { id: "chat-ask-o1-1", confirm: true, why: "Settled." };
    const agent = runnerIntakeAgent({ root: ROOT,
      limits: LIMITS, session: session(async (r) => {
        await r.dispatch("reply", { say: "I am checking.", remember: [],
          colleague, talk });
      }, seen) });
    const t = await agent({ ...input, colleagues: [{ id: "chat-ask-o1-1",
      seat: "marketing-strategist", asked: "Which?", answer: "Cakes.",
      confirmed: false, yours: true }] });
    expect(t).toMatchObject({ colleague, talk });
    expect(seen[0]!.first).toMatch(/"colleagues"[\s\S]*Cakes\./);
    const reply = seen[0]!.tools.find((x) => x.name === "reply")!;
    expect(Object.keys((reply.inputSchema as { properties: object })
      .properties)).toEqual(expect.arrayContaining(["colleague", "talk"]));
  });
  it("am-1: is given the exact files of the turn with their read "
    + "status", async () => {
    const seen: SessionRequest[] = [];
    const agent = runnerIntakeAgent({ root: ROOT,
      limits: LIMITS, session: session(async (r) => {
        await r.dispatch("reply", { say: "ok" });
      }, seen) });
    await agent({ ...input, turnFiles: [{ name: "a.png", read: true },
      { name: "b.psd", read: false }] });
    expect(seen[0]!.first).toMatch(/"filesOfThisTurn"/);
    expect(seen[0]!.first).toMatch(/"count": 2/);
    expect(seen[0]!.first).toMatch(/"name": "b.psd",\s+"read": false/);
  });
  it("am-6: a file sent again is listed once, read when any send was",
    async () => {
      const seen: SessionRequest[] = [];
      const agent = runnerIntakeAgent({ root: ROOT,
        limits: LIMITS, session: session(async (r) => {
          await r.dispatch("reply", { say: "ok" });
        }, seen) });
      const ups = [{ name: "f.png", read: false, summary: "x", at: "1" },
        { name: "f.png", read: true, summary: "a favicon", at: "2" }];
      await agent({ ...input, state: { ...(state as object),
        uploads: ups } as never });
      const first = seen[0]!.first;
      expect(first.match(/"name": "f.png"/g)).toHaveLength(1);
      expect(first).toMatch(/"name": "f.png",\s+"read": true/);
    });
  it("is told the social topics and the order's form, and both of its "
    + "answers come back", async () => {
    const seen: SessionRequest[] = [];
    const agent = runnerIntakeAgent({ root: ROOT, limits: LIMITS,
      session: session(async (r) => {
        await r.dispatch("reply", { say: "Which music?",
          social: { music: "calm" }, orderForm: { goal: "followers" } });
      }, seen) });
    const t = await agent({ ...input, social: { topics: ["music"] },
      orderForm: { asks: "goal: followers", held: {} } } as never);
    expect(t).toMatchObject({ social: { music: "calm" },
      orderForm: { goal: "followers" } });
    const props = (seen[0]!.tools.find((x) => x.name === "reply")!
      .inputSchema as { properties: object }).properties;
    expect(Object.keys(props)).toEqual(
      expect.arrayContaining(["social", "orderForm"]));
    expect(seen[0]!.first).toContain("goal: followers");
  });
  it("fails loudly with no answer or a wrong shape", async () => {
    const mk = (act: (r: SessionRequest) => Promise<void>) =>
      runnerIntakeAgent({ root: ROOT, limits: LIMITS,
        session: session(act) });
    await expect(mk(async () => {})(input)).rejects.toThrow(/no answer/);
    await expect(mk(async (r) => { await r.dispatch("reply",
      { say: "" }); })(input)).rejects.toThrow(/not the asked shape/);
  });
  it("answers only the first submission", async () => {
    const agent = runnerIntakeAgent({ root: ROOT,
      limits: LIMITS, session: session(async (r) => {
        await r.dispatch("reply", { say: "first" });
        await r.dispatch("reply", { say: "second" });
      }) });
    expect((await agent(input)).say).toBe("first");
  });
});

describe("the reviewer over the runner", () => {
  it("shows the reader the logo file and keeps its answer", async () => {
    const seen: SessionRequest[] = [];
    let bytes: Buffer | undefined;
    const rv = runnerIntakeReviewer({ root: ROOT,
      limits: LIMITS, session: session(async (r) => {
        bytes = readFileSync(r.firstImages![0]!.path);
        await r.dispatch("verdict", { enough: true, gaps: [],
          words: "ok", lines: [{ field: "logoFiles", whole: true,
            proven: "no" }] });
      }, seen) });
    const v = await rv({ service: "website", scenario: "new", floor: {},
      brief: { A: "b" }, study: null, uploads: [], benchmarks: [],
      assetsMissing: undefined, deliverables: [],
      lines: [{ field: "logoFiles", holds: "the logo", said: ["here"],
        saved: "a file", prove: "Is this their logo?",
        file: { ref: "e/shop.png", name: "shop.png", kind: "png" },
        picture: { bytes: new Uint8Array([7, 8, 9]),
          mediaType: "image/png" } }] });
    expect(v.lines![0]!.proven).toBe("no");
    expect([...bytes!]).toEqual([7, 8, 9]);
    expect(seen[0]!.firstImages![0]!.mediaType).toBe("image/png");
    // the picture is shown, not typed into the brief
    expect(seen[0]!.first).not.toContain('"bytes"');
    expect(seen[0]!.system).toContain("`proven`");
    expect(seen[0]!.system).toContain("`record`");
    expect(existsSync(seen[0]!.firstImages![0]!.path)).toBe(false);
  });
  it("gives a verdict from the brief alone", async () => {
    const seen: SessionRequest[] = [];
    const rv = runnerIntakeReviewer({ root: ROOT,
      limits: LIMITS, session: session(async (r) => {
        await r.dispatch("verdict", { enough: false,
          gaps: ["no photos held"] });
      }, seen) });
    const v = await rv({ service: "website", scenario: "new", floor: {},
      brief: { A: "b" }, study: null, uploads: [], benchmarks: [],
      assetsMissing: undefined,
      deliverables: [] });
    expect(v).toEqual({ enough: false, gaps: ["no photos held"] });
    expect(seen[0]!.first).toMatch(/"brief"/);
    expect(seen[0]!.first).not.toMatch(/transcript/);
    expect(seen[0]!.tools.map((x) => x.name)).toContain("verdict");
  });
  it("is sent each line and asked for one answer a line", async () => {
    const seen: SessionRequest[] = [];
    const lines = [{ field: "offer", holds: "what is sold and prices",
      said: ["Cakes."], saved: "Cakes" }];
    const rv = runnerIntakeReviewer({ root: ROOT,
      limits: LIMITS, session: session(async (r) => {
        await r.dispatch("verdict", { enough: false, gaps: [],
          words: "No price.", lines: [{ field: "offer", whole: false,
            missing: "the price" }] });
      }, seen) });
    const v = await rv({ service: "website", scenario: "new", floor: {},
      brief: {}, study: null, uploads: [], benchmarks: [],
      assetsMissing: undefined, deliverables: [], lines });
    expect(v.lines).toEqual([{ field: "offer", whole: false,
      missing: "the price" }]);
    expect(seen[0]!.first).toContain("what is sold and prices");
    expect(seen[0]!.system).toMatch(/whole: false/);
    const tool = seen[0]!.tools.find((x) => x.name === "verdict")!;
    expect(tool.inputSchema).toMatchObject({
      required: expect.arrayContaining(["lines"]) });
  });
  it("is never stopped by its cost expectation (4ui)", async () => {
    const stats = newStats();
    const agent = runnerIntakeAgent({ root: ROOT,
      limits: { ...LIMITS, maxCostMicros: 1_000 },
      session: { run: async (r) => {
        // the speaker is on Opus: twice the Sonnet figure
        expect(r.limits.maxCostMicros).toBe(2_000);
        await r.dispatch("reply", { say: "Hello." });
        return { reason: "finished", turns: 1, costMicros: 590_000,
          usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
      } } }, stats);
    const t = await agent(input as never);
    expect(t.say).toBe("Hello.");
    expect(stats.failed).toBe(0);
    expect(stats.costMicros).toBe(590_000);
  });
});

describe("the intake agent's own browser (LEDGER 5dq)", () => {
  const browse = { open: async (a: string) => ({ text: `page ${a}`,
    images: [] }), look: async (a: string, view: string) => ({
    text: `look ${a} ${view}`, images: [{ path: "/p.png",
      mediaType: "image/png" }] }),
    search: async () => ({ text: "", images: [] }),
    find: async () => ({ text: "", images: [] }) };

  it("opens, looks and searches the web when it is given one",
    async () => {
      const seen: SessionRequest[] = [];
      const agent = runnerIntakeAgent({ root: ROOT, limits: LIMITS,
        session: session(async (r) => {
          const a = await r.dispatch("web_open",
            { address: "https://x.example/" });
          expect(a.text).toMatch(/DATA from web_open/);
          expect(a.text).toContain("page https://x.example/");
          const b = await r.dispatch("web_look",
            { address: "https://x.example/", view: "mobile" });
          expect(b.images).toHaveLength(1);
          await r.dispatch("reply", { say: "ok" });
        }, seen) });
      await agent({ ...input, browse });
      expect(seen[0]!.tools.map((t) => t.name))
        .toEqual(expect.arrayContaining(["web_open", "web_look"]));
      // search is the host's, so that its words are checked and paid
      expect(seen[0]!.native).toEqual([]);
      expect(seen[0]!.system).toMatch(/your own browser/);
    });

  it("has none of it without a browser", async () => {
    const seen: SessionRequest[] = [];
    const agent = runnerIntakeAgent({ root: ROOT, limits: LIMITS,
      session: session(async (r) => {
        await r.dispatch("reply", { say: "ok" });
      }, seen) });
    await agent(input);
    expect(seen[0]!.native).toEqual([]);
    expect(seen[0]!.tools.map((t) => t.name)).not.toContain("web_open");
    expect(seen[0]!.system).not.toMatch(/your own browser/);
  });
});
