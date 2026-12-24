// W-REVIEW film: the social writer's film ask must be able to carry the
// long film (LEDGER 4wi): `script` + `seconds` (up to 60 s), or up to
// twelve `shots`. A step the order cannot reach is a bug.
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
  caption: { en: "Fresh at dawn.", ar: "طازج عند الفجر." } };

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

const write = async (film: unknown) => {
  const a = agentsOf(async (r) => { await r.dispatch("pieces", {
    pieces: [{ ...REEL, film }] }); });
  return a.write(BRIEF, ["2026-12-28"], "instagram");
};

describe("the long film reaches the order (4wi)", () => {
  it("a script with a total length is kept, not stripped", async () => {
    const film = { script: ["Dough is kneaded", { scene: "Loaves rise",
      seconds: 10 }], seconds: 45 };
    const got = await write(film);
    expect(got[0]!.film).toEqual(film);
  });
  // the shape holds no ceiling (4za): the film plan refuses, in words,
  // what cannot be made, and the writer is asked again
  it("thirteen shots are made; past a minute the plan refuses", async () => {
    const n = (k: number) => ({ shots: Array.from({ length: k },
      (_x, i) => ({ scene: `shot ${i + 1}`, seconds: 4 })) });
    expect((await write(n(13)))[0]!.film?.shots).toHaveLength(13);
    const long = (await write(n(16)))[0]!.film;
    const { filmRefusal } = await import(
      "../../../tools/lib/social-genfilm-plan.mjs" as string);
    expect(filmRefusal(long).join()).toMatch(/60 s is the limit/);
  });
  it("the tool schema the writer sees names script and seconds",
    async () => {
      const seen: SessionRequest[] = [];
      const a = agentsOf(async (r) => { await r.dispatch("pieces", {
        pieces: [{ ...REEL, film: { script: ["x scene"] } }] }); }, seen);
      await a.write(BRIEF, ["2026-12-28"], "instagram");
      const text = JSON.stringify(seen[0]!.tools);
      expect(text).toMatch(/"script"/);
      expect(text).toMatch(/"seconds"/);
      expect(text).not.toMatch(/one to three shots/);
    });
  it("a film with neither shots nor script is refused", async () => {
    await expect(write({ seconds: 30 })).rejects.toThrow(
      /not the asked shape/);
  });
});

describe("every step the studio's motion may carry reaches the order",
  () => {
    it("reframe, beats and handoff are kept, not stripped", async () => {
      const step = { reframe: { subject: "auto" },
        beats: { bed: "pulse-120" }, handoff: { to: "premiere" } };
      const a = agentsOf(async (r) => { await r.dispatch("pieces", {
        pieces: [{ ...REEL, motion: { family: "f", component: "c",
          props: {}, ...step } }] }); });
      const got = await a.write(BRIEF, ["2026-12-28"], "instagram");
      expect(got[0]!.motion).toMatchObject(step);
    });
  });
