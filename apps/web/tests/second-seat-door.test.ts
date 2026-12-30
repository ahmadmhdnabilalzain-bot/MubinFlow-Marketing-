// The web app's own second reader, with only the model stood in: it gets
// past the money door from each of the app's chats.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

const seen = vi.hoisted(() => ({ runs: 0 }));
vi.mock("@payroll/marketing-runner", async (real) => ({
  ...await real<object>(),
  // the model: it calls the one answer tool it is given
  sdkSession: () => ({ run: async (r: { tools: { name: string }[];
    dispatch: (n: string, i: unknown) => Promise<unknown> }) => {
    seen.runs += 1;
    await r.dispatch(r.tools.at(-1)!.name, { pictures: [{ picture: "x",
      says: "not_mentioned", condition: false }], sentences: [] });
    return { reason: "finished", turns: 1, costMicros: 1000,
      usage: { inputTokens: 10, outputTokens: 10 } };
  } }),
}));

describe("the web app's second reader", () => {
  it("is paid under the client's intake job", async () => {
    const jobs = mkdtempSync(path.join(tmpdir(), "jobs-"));
    vi.stubEnv("MF_JOBS_ROOT", jobs);
    const { marketingReadingJob, marketingMemoryStore } = await import(
      "@payroll/marketing/marketing");
    const { runnerSecondSeatOf } = await import(
      "../src/server/chat-people");
    const second = runnerSecondSeatOf(path.resolve(import.meta.dirname,
      "../../.."));
    const store = marketingMemoryStore();
    for (const chat of ["intake-chat/website", "page/talk",
      "combo-chat/c1"]) {
      const job = await marketingReadingJob(store, "demo-bakery", chat);
      expect(job).toBe("INT-intake-demo-bakery");
      await expect(second({ words: "thank you", pictures: ["a.png"],
        client: "demo-bakery", chat, job }))
        .resolves.toHaveProperty("pictures.length", 1);
    }
    expect(seen.runs).toBe(3);
    expect(readFileSync(path.join(jobs, "internal",
      "INT-intake-demo-bakery", "usage.jsonl"), "utf8"))
      .toContain("consent-read");
  }, 60_000);
});
