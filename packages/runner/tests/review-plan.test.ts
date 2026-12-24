// W-REVIEW plan: the writer's `shape` and `adScript` must survive the
// writer's schema. Stripped, the order's script check (a piece that
// names a shape MUST carry its script) never sees them on the real path.
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  newStats, runnerSocialAgents, type ModelSession, type SessionRequest,
} from "../src";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const LIMITS = { maxTurns: 6, maxSeconds: 30, maxCostMicros: 100_000 };
const BRIEF = { business: "Kestrel Bakery", sector: "bakery",
  goals: "orders", tone: "warm",
  languages: ["en", "ar"] as ("en" | "ar")[] };
const REEL = { kind: "reel" as const, platform: "instagram",
  day: "2026-12-28", picture: "Loaves on marble in morning light",
  caption: { en: "Fresh at dawn.", ar: "طازج عند الفجر." },
  motion: { family: "kinetic", component: "Title", props: {} } };

function agentsOf(answer: (r: SessionRequest) => Promise<void>,
  seen: SessionRequest[] = []) {
  const session: ModelSession = { run: async (r) => {
    seen.push(r); await answer(r);
    return { reason: "finished", turns: 1, costMicros: 5_000,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } };
  return runnerSocialAgents({ root: ROOT, session, model: "m",
    limits: LIMITS }, newStats());
}

describe("the script of a reel reaches the order", () => {
  const adScript = { shape: "explainer", job: "reach",
    lead: [{ t0: 0, t1: 3, say: "Why is bread dear?" }] };
  it("shape and adScript are kept, not stripped", async () => {
    const a = agentsOf(async (r) => { await r.dispatch("pieces", {
      pieces: [{ ...REEL, shape: "explainer", adScript }] }); });
    const got = await a.write(BRIEF, ["2026-12-28"], "instagram");
    expect(got[0]).toMatchObject({ shape: "explainer", adScript });
  });
  it("the tool schema the writer sees names shape and adScript",
    async () => {
      const seen: SessionRequest[] = [];
      const a = agentsOf(async (r) => { await r.dispatch("pieces", {
        pieces: [REEL] }); }, seen);
      await a.write(BRIEF, ["2026-12-28"], "instagram");
      const text = JSON.stringify(seen[0]!.tools);
      expect(text).toMatch(/"adScript"/);
      expect(text).toMatch(/"shape"/);
    });
  it("a repaired piece keeps its script too", async () => {
    const a = agentsOf(async (r) => { await r.dispatch("piece", {
      ...REEL, shape: "explainer", adScript }); });
    const got = await a.repair(BRIEF, REEL, ["fix it"]);
    expect(got).toMatchObject({ shape: "explainer", adScript });
  });
});
