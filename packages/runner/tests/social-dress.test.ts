// No generated person wears Emirati national dress or is presented as
// Emirati (org/settled): the writer's piece is refused at the schema.
import path from "node:path";
import { describe, expect, it } from "vitest";
import { newStats, runnerSocialAgents, type ModelSession } from "../src";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const BRIEF = { business: "Kestrel Bakery", sector: "bakery",
  goals: "orders", tone: "warm", languages: ["en"] as ("en" | "ar")[] };
const POST = { kind: "post" as const, platform: "instagram",
  day: "2026-12-28", picture: "Loaves on marble in morning light",
  caption: { en: "Fresh at dawn." } };

const writes = async (piece: object) => {
  const session: ModelSession = { run: async (r) => {
    const out = await r.dispatch("pieces", { pieces: [piece] });
    const said = JSON.stringify(out);
    if (/national dress/i.test(said)) throw new Error(said);
    return { reason: "finished", turns: 1, costMicros: 1,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } };
  const a = runnerSocialAgents({ root: ROOT, session, model: "m",
    limits: { maxTurns: 1, maxSeconds: 30, maxCostMicros: 1000 } },
  newStats());
  return a.write(BRIEF, ["2026-12-28"], "instagram", "", []);
};

const BREAD = { family: "poster", copy: { en: { headline: "Bread" } } };

describe("the writer's generated people", () => {
  it.each([
    { picture: "A man in a white kandura holding bread" },
    { design: { ...BREAD, people: { who: "an Emirati woman" } } },
    { design: { ...BREAD, people: { who: "a baker", dress: "abaya" } } },
  ])("refuses national dress: %o", async (extra) => {
    await expect(writes({ ...POST, ...extra })).rejects.toThrow(
      /national dress/i);
  });
  it("keeps modest dress", async () => {
    await expect(writes({ ...POST, design: { ...BREAD,
      people: { who: "a baker", dress: "a long-sleeved shirt" } } }))
      .resolves.toHaveLength(1);
  });
});
