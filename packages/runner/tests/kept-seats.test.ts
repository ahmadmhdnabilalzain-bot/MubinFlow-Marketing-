// The seats whose answer is kept have no tool but the one that hands the
// answer in: a tool added to either turns this red.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { command } from "../../../tools/lib/paid-answers.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { runnerMailReader } from "../src/intake-watch";
import { modelSorter } from "../src/sorter";

const root = mkdtempSync(path.join(tmpdir(), "seats-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const run = <T>(fn: () => Promise<T>) => command(() => withUsage(
  { job: "INT-intake-demo", step: "s", role: "r", root }, fn)) as Promise<T>;
process.env["MF_JOBS_ROOT"] = root;

describe("a seat whose answer is kept", () => {
  it("the watch offers one tool and is bought once", async () => {
    const offered: string[][] = [];
    const session = { run: async (r: any) => {
      offered.push([...r.tools.map((t: any) => t.name), ...r.native]);
      await r.dispatch("reading",
        { ok: true, lost: false, reason: "", words: "fine" });
      return { reason: "finished", turns: 1, costMicros: 5,
        usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
    } };
    const stats = { calls: 0, failed: 0, turns: 0, costMicros: 0,
      perCall: [] };
    const read = runnerMailReader({ session, limits: { maxSeconds: 30,
      maxTurns: 2, maxCostMicros: 1000 } } as never, stats as never);
    const mail = { client: "demo", mail: "hello", figures: [],
        job: "INT-intake-demo",
      role: "account-manager", service: "website" };
    for (let n = 0; n < 2; n += 1) {
      expect(await run(() => read(mail))).toEqual({ ok: true, reason: "" });
    }
    expect(offered).toEqual([["reading"]]);
  });

  it("the sorter is bought once for one client's statements", async () => {
    let paid = 0;
    const sorter = modelSorter(async () => {
      paid += 1;
      return JSON.stringify({ kinds: ["fact"] });
    });
    const input = { statements: ["We fit kitchens."], textHash: "h" };
    for (let n = 0; n < 2; n += 1) {
      await run(() => sorter.sort("demo", input as never));
    }
    expect(paid).toBe(1);
    await run(() => sorter.sort("other", input as never));
    expect(paid).toBe(2);
  });
});
