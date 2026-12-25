// The real session, unmocked, inside a test: it starts no client (4sm).
import { describe, expect, it } from "vitest";
import { DEAD, REFUSED } from "../../../tools/lib/no-live-model.mjs";
import { sdkSession } from "../src/sdk-session";

describe("the real model session under a test runner", () => {
  it("is refused at the client's start, whatever is set", async () => {
    const held = process.env["ANTHROPIC_BASE_URL"];
    // dead, never unset: a broken guard must reach no model from here
    process.env["ANTHROPIC_BASE_URL"] = DEAD;
    try {
      const end = await sdkSession().run({ system: "s", first: "f",
        model: "claude-sonnet-5-6", tools: [], native: [],
        limits: { maxTurns: 1, maxSeconds: 5 },
        signal: new AbortController().signal, emit: () => undefined,
        dispatch: async () => ({ text: "", images: [] }) } as never)
        .catch((e: Error) => ({ error: e.message }));
      expect(end.error).toContain(REFUSED);
      expect(DEAD).toMatch(/^http:\/\/127\.0\.0\.1:/);
    } finally {
      delete process.env["ANTHROPIC_BASE_URL"];
      if (held !== undefined) process.env["ANTHROPIC_BASE_URL"] = held;
    }
  }, 20_000);
});
