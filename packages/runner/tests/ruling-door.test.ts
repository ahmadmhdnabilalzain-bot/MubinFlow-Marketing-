// A ruling asked through a model door goes out on the ruling model, and
// the usage line carries the model really used (LEDGER 5dh).
import { mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { marketingRuling } from "@payroll/contract/ruling";
import runtime from "../../../org/runtime.json";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { outsiderSession } from "../src/index";
import type { ModelSession } from "../src/types";

const usage = { inputTokens: 5, outputTokens: 3, cachedTokens: 7 };

async function door() {
  const root = mkdtempSync(path.join(os.tmpdir(), "ruling-door-"));
  let sent = "";
  const inner: ModelSession = { run: async (r) => {
    sent = r.model;
    return { reason: "finished", costMicros: 20_000, turns: 1, usage };
  } };
  await withUsage({ root, job: "INT-practice", step: "practice",
    role: "practice-outsider", service: "website" },
  () => outsiderSession(inner).run({ system: "Rule.", first: "the talk",
    model: "claude-sonnet-5-6", tools: [], native: [],
    limits: { maxTurns: 1, maxSeconds: 5, maxCostMicros: 1 },
    signal: new AbortController().signal, emit: () => {},
    dispatch: async () => ({ text: "", images: [] }) }));
  const line = readFileSync(path.join(root, "internal", "INT-practice",
    "usage.jsonl"), "utf8").trim().split("\n").at(-1)!;
  return { sent, line };
}

describe("a model door", () => {
  it("sends a ruling out on the ruling model and records it", async () => {
    const got = await marketingRuling(door)();
    expect(got.sent).toBe(runtime.rulingModel);
    expect(got.line).toContain(runtime.rulingModel);
  });

  it("leaves every other call its own model", async () => {
    const got = await door();
    expect(got.sent).toBe("claude-sonnet-5-6");
    expect(got.line).not.toContain(runtime.rulingModel);
  });
});
