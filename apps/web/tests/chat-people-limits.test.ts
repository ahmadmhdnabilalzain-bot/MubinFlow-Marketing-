// LEDGER 4ui: the chat's cost figure is an expectation, the measured
// cold opening of a chat (W-BRIEFS runs: USD 0.47 to 0.59), and no
// part of the chat stops a call on it.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CHAT_LIMITS } from "../src/server/chat-people";

describe("the chat's limits", () => {
  it("expect the measured cold opening, about USD 0.59", () => {
    expect(CHAT_LIMITS.maxCostMicros).toBe(590_000);
    expect(CHAT_LIMITS.maxTurns).toBe(12);
  });
  it("reach no money stop: the model client is given no budget", () => {
    const src = readFileSync(path.resolve(import.meta.dirname, "..", "..",
      "..", "packages", "runner", "src", "sdk-session.ts"), "utf8");
    // the file that builds the model call, with no turn limit either
    expect(src).toMatch(/query\(\{ prompt: promptOf\(r\), options:/);
    expect(src).not.toMatch(/maxTurns:/);
    expect(src).not.toMatch(/maxBudgetUsd/);
  });
});
