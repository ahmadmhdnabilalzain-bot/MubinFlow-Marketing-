// LEDGER 4nd: until the build is finished no Claude call of the floor
// step carries a cost ceiling, and the job's cap does not stop a run
// whose seats are all Claude. The switch back is one line
// (org/claude-uncapped.json); with it off the old refusals return.
import { describe, expect, it, vi } from "vitest";
import {
  marketingFloorGuidelines, marketingFloorPreflight,
  MARKETING_CLAUDE_UNCAPPED_DURING_BUILD, type MarketingCouncilMember,
} from "../../src/marketing";
import {
  checkerOn, CHECKER_MODEL, floorRoot, goodDraft, onceRefusing, studyOf,
  WRITER_MODEL,
} from "./floor-guide-kit";

const ceilings: (number | undefined)[] = [];
const spy = (m: MarketingCouncilMember): MarketingCouncilMember => ({
  ...m, async ask(a) { ceilings.push(a.maxCostUsd); return m.ask(a); } });

describe("no cost ceiling on a Claude floor call (4nd)", () => {
  it("is switched on", () => {
    expect(MARKETING_CLAUDE_UNCAPPED_DURING_BUILD).toBe(true);
  });
  const go = async (oneCallChars?: number) => {
    const root = floorRoot();
    const sites = studyOf(root).sites;
    let slip = true;
    const writer = { id: "w", vendor: "anthropic", model: WRITER_MODEL,
      async ask() {
        if (slip) { slip = false; return { text: "no", costUsd: 0.1 }; }
        return { text: JSON.stringify(goodDraft(sites)), costUsd: 0.1 };
      } };
    const refuse = onceRefusing({ "general-type": "vague, no number" });
    const checker = checkerOn((n, k) => refuse(n, k));
    return marketingFloorGuidelines({ root, writer: spy(writer),
      checker: spy(checker),
      ...(oneCallChars === undefined ? {} : { oneCallChars }),
      now: () => "2026-12-17T08:00:00Z" });
  };
  it("in one call, a repair turn and a round back", async () => {
    ceilings.length = 0;
    expect((await go()).status).toBe("accepted");
    expect(ceilings.length).toBeGreaterThan(3);
    expect(ceilings.every((c) => c === undefined)).toBe(true);
  });
  it("in parts, a repair turn and a round back", async () => {
    ceilings.length = 0;
    expect((await go(0)).status).toBe("accepted");
    expect(ceilings.every((c) => c === undefined)).toBe(true);
  });
  it("the preflight of a Claude pair ignores the job's cap", () => {
    const p = marketingFloorPreflight({ root: floorRoot(),
      job: "INT-floor-test", live: true,
      writer: { id: "w", vendor: "anthropic", model: WRITER_MODEL },
      checker: { id: "c", vendor: "anthropic", model: CHECKER_MODEL },
      prices: { inUsdPerToken: 2e-6, outUsdPerToken: 10e-6 },
      cap: { capUsd: 1, spentUsd: 99 } });
    expect(p.problems).toEqual([]);
    expect(p.worstUsd).toBeGreaterThan(0);
  });
});

describe("the caps come back with the switch off", () => {
  it("refuses a missing cap and one below the worst case", async () => {
    vi.resetModules();
    vi.doMock("../../src/marketing/services/claude-uncapped", () => ({
      CLAUDE_UNCAPPED_DURING_BUILD: false, marketingUncapped: () => false }));
    const m = await import("../../src/marketing/services/floor-guide-pre");
    const i = { root: floorRoot(), job: "INT-floor-test", live: true,
      writer: { id: "w", vendor: "anthropic", model: WRITER_MODEL },
      checker: { id: "c", vendor: "anthropic", model: CHECKER_MODEL },
      prices: { inUsdPerToken: 2e-6, outUsdPerToken: 10e-6 } };
    expect(m.marketingFloorPreflight({ ...i, cap: null }).problems.join())
      .toMatch(/no cap/);
    expect(m.marketingFloorPreflight({ ...i, cap: { capUsd: 1,
      spentUsd: 0 } }).problems.join()).toMatch(/does not cover/);
    vi.doUnmock("../../src/marketing/services/claude-uncapped");
  });
});
