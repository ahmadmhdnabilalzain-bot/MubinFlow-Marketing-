// The watch-after seats name their job, service and kind: the judge's
// read is a review (its notes are not held to client copy), the
// rewritten line is made through the loop.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import { usageContext } from "../../../tools/lib/usage.mjs";
import { meteredWatch } from "../src/watch-seats";

const seen = vi.hoisted(() => [] as object[]);
vi.mock("../../../tools/lib/claude-ask.mjs", async (original) => ({
  ...await original<object>(),
  claudeAsk: async () => {
    seen.push({ ...usageContext() });
    return { text: "fine" };
  } }));

const ROOT = path.resolve(import.meta.dirname, "../../..");
const jobs = mkdtempSync(path.join(tmpdir(), "watch-seats-"));
afterAll(() => rmSync(jobs, { recursive: true, force: true }));

describe("the watch-after judge", () => {
  it("reads as a review, under the client's service and job", async () => {
    await meteredWatch(ROOT, jobs)({ kind: "read", client: "walk-client",
      service: "website", role: "account-manager",
      step: "intake-watch-after", system: "Judge.", task: "A line." });
    expect(seen).toEqual([expect.objectContaining({ stepKind: "review",
      job: "INT-intake-walk-client", services: ["website"] })]);
  });
});
