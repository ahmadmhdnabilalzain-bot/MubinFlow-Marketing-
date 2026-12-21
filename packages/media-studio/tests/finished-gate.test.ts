// The delivery route runs the finished gate (LEDGER 4ae): a final of a
// piece with no motion blur or no depth of field is refused before any
// render, and a draft is not held to it. Needs no browser.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingStudioValidate } from "@payroll/marketing-studio";
import { MARKETING_RENDER_LIMITS } from "@payroll/contract";
import { routeComposition } from "../src/route-composition";
import { COMPOSITION, UNFINISHED } from "./kit";

const input = (source: string, mode: "final" | "draft") => ({
  work: fs.mkdtempSync(path.join(os.tmpdir(), "finished-gate-")), source,
  files: [], mode, times: [], opts: { files: {} as never,
    clock: {} as never },
  limits: { maxSeconds: MARKETING_RENDER_LIMITS.maxSeconds,
    maxFrames: MARKETING_RENDER_LIMITS.maxFrames, jobMs: 60_000,
    maxFileBytes: 1e9 } });

describe("the delivery route and the finished gate", () => {
  it("refuses a final with no blur and no depth of field", async () => {
    const r = await routeComposition(input(UNFINISHED, "final") as never);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.message).toMatch(/no motion blur/);
      expect(r.message).toMatch(/no depth of field/);
    }
  });
  it("a finished piece passes the same gate", () => {
    const v = marketingStudioValidate(JSON.parse(COMPOSITION),
      { finished: true });
    expect(v.ok).toBe(true);
    expect(marketingStudioValidate(JSON.parse(UNFINISHED),
      { finished: true }).ok).toBe(false);
    expect(marketingStudioValidate(JSON.parse(UNFINISHED)).ok).toBe(true);
  });
});
