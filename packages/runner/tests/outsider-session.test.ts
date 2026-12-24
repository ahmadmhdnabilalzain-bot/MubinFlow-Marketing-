import { mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { withUsage } from "../../../tools/lib/usage.mjs";
import { outsiderSession } from "../src/index";
import type { ModelSession } from "../src/types";

const usage = { inputTokens: 5, outputTokens: 3, cachedTokens: 7 };

describe("the outsider session", () => {
  it("records the spend and hands over no knowledge", async () => {
    const root = mkdtempSync(path.join(os.tmpdir(), "outsider-"));
    let sent = { system: "", first: "" };
    const inner: ModelSession = { run: async (r) => {
      sent = { system: r.system, first: r.first };
      return { reason: "finished", costMicros: 20_000, turns: 1, usage };
    } };
    await withUsage({ root, job: "INT-practice", step: "practice",
      role: "practice-outsider", service: "website" },
    () => outsiderSession(inner).run({ system: "Judge this talk.",
      first: "the talk", model: "claude-opus-5-6", tools: [], native: [],
      limits: { maxTurns: 1, maxSeconds: 5, maxCostMicros: 1 },
      signal: new AbortController().signal, emit: () => {},
      dispatch: async () => ({ text: "", images: [] }) }));
    expect(sent.first).toBe("the talk");
    expect(sent.system.endsWith("Judge this talk.")).toBe(true);
    expect(sent.system.length).toBeLessThan(200);
    const line = JSON.parse(readFileSync(path.join(root, "internal",
      "INT-practice", "usage.jsonl"), "utf8").trim().split("\n").at(-1)!);
    expect(line.kind).toBe("outsider");
    expect(line.costUsd).toBe(0.02);
  });
});
