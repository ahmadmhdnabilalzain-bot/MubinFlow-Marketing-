// The research before the brief (LEDGER 4zd): a finding is kept only
// when its page was really seen in that run, and the chat agent is told
// about the positioning. No model is called.
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  runnerIntakeAgent, runnerPositioningResearch, type ModelSession,
  type SessionRequest,
} from "../src";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const LIMITS = { maxTurns: 6, maxSeconds: 30, maxCostMicros: 100_000 };
const usage = { inputTokens: 1, outputTokens: 1, cachedTokens: 0 };
const END = { reason: "finished" as const, turns: 1, costMicros: 1, usage };
const SEEN = "https://example.ae/trade";

function searching(seen: SessionRequest[], findings: object[]):
ModelSession {
  return { run: async (r) => {
    seen.push(r);
    r.emit({ kind: "native", name: "web_search", input: { query: "q" },
      answer: JSON.stringify([{ url: `${SEEN}/` }]) });
    await r.dispatch("findings", { findings, names: ["Rival Co"] });
    return END;
  } };
}

const cfg = (session: ModelSession) =>
  ({ root: ROOT, model: "m", limits: LIMITS, session });
const ASKED = { service: "organic-social" as const, sector: "auto",
  sectorWords: "car workshop", answers: { offer: "car repair" },
  siteFacts: [] };

describe("the positioning research", () => {
  it("keeps only findings whose page the run saw, dated today",
    async () => {
      const seen: SessionRequest[] = [];
      const research = runnerPositioningResearch(cfg(searching(seen, [
        { kind: "today", say: "Drivers ask friends", url: SEEN },
        { kind: "today", say: "From memory", url: "https://other.ae/x" },
        { kind: "guess", say: "Bad kind", url: SEEN },
      ])), undefined, () => "2026-12-22T10:00:00.000Z");
      const out = await research(ASKED);
      expect(out.findings).toEqual([{ kind: "today", url: SEEN,
        say: "Drivers ask friends", readAt: "2026-12-22" }]);
      expect(out.names).toEqual(["Rival Co"]);
      expect(seen[0]!.native).toEqual(["web_search", "web_fetch"]);
      expect(seen[0]!.system).toMatch(/United Arab Emirates only/);
    });

  it("cuts too many names, never losing the research", async () => {
    const names = Array.from({ length: 30 }, (_, n) => `Rival ${n}`);
    const research = runnerPositioningResearch(cfg({ run: async (r) => {
      await r.dispatch("findings", { findings: [], names });
      return END;
    } }));
    expect((await research(ASKED)).names).toHaveLength(20);
  });

  it("fails loudly when the seat hands nothing back", async () => {
    const research = runnerPositioningResearch(cfg({ run: async () => END }));
    await expect(research(ASKED)).rejects.toThrow(/no answer/);
  });
});

describe("the chat agent", () => {
  it("may write the positioning and is shown the research", async () => {
    const seen: SessionRequest[] = [];
    const agent = runnerIntakeAgent(cfg({ run: async (r) => {
      seen.push(r);
      await r.dispatch("reply", { say: "Hi", positioning: { x: 1 } });
      return END;
    } }));
    const state = { service: "organic-social", turns: [], floor: {},
      brief: {}, uploads: [], scenario: null, benchmarks: [] } as never;
    const turn = await agent({ state, floorMissing: [], prefilled: [],
      open: [], sectors: [], siteFacts: [], turnFiles: [],
      research: [{ kind: "today", say: "Asks friends",
        source: `${SEEN} (read 2026-12-22)` }] });
    expect(turn.positioning).toEqual({ x: 1 });
    const reply = seen[0]!.tools.find((t) => t.name === "reply")!;
    expect(Object.keys(reply.inputSchema["properties"] as object))
      .toContain("positioning");
    expect(seen[0]!.first).toContain("Asks friends");
    expect(seen[0]!.system).toMatch(/word for word/);
  });
});
