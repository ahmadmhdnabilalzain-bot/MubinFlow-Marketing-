import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingCouncilMembers } from "../src";

const root = path.resolve(__dirname, "../../..");

describe("the council's seats (LEDGER 4ly, 4db)", () => {
  const seats = marketingCouncilMembers("INT-council", { root });
  it("are a Gemini 4 Carbon creative director and two Sonnet seats", () => {
    expect(seats.map((s) => [s.id, s.vendor, s.model])).toEqual([
      ["gemini-creative-director", "google", "gemini-4-carbon"],
      ["claude-sonnet", "anthropic", "claude-sonnet-5-5"],
      ["claude-sonnet-web", "anthropic", "claude-sonnet-5-5"]]);
  });
  it("read packs only where the model reaches them by itself", () => {
    expect(seats.map((s) => s.readsPacks === true))
      .toEqual([false, true, true]);
  });
});
