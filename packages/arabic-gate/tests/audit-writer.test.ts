import { describe, expect, it } from "vitest";
import { marketingArabicApproved, type MarketingSeat } from "../src/approve";
import { CLEAN, failing, LINES, NOW, PASS, rewrite, seat } from "./kit";

const gate = (writer: MarketingSeat) => marketingArabicApproved(
  { subject: "t", lines: LINES },
  { editor: seat("arabic-editor", "sonnet", [failing("a"), PASS]),
    second: seat("second", "opus", [PASS]), writer, now: NOW,
    runTools: async () => CLEAN });

describe("the writer's turn", () => {
  it("holds the text, with its record, when the writer is down", async () => {
    const down: MarketingSeat = { seat: "writer", model: "sonnet-test",
      pauseMs: 0, ask: async () => { throw new Error("no answer"); } };
    const r = await gate(down);
    expect(r.approved).toBe(false);
    expect(r.record.heldBecause).toContain("writer seat did not answer");
    expect(r.record.rounds).toHaveLength(1);
  });
  it("holds a rewrite that leaves an Arabic line without Arabic", async () => {
    const r = await gate(seat("writer", "sonnet",
      [rewrite("a", "Sign in to your GoDaddy account.")]));
    expect(r.approved).toBe(false);
    expect(r.record.heldBecause).toContain("Arabic");
  });
});
