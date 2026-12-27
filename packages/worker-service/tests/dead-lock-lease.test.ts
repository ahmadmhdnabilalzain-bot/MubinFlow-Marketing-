// A job that meets a killed server's file lock waits for longer than its
// lease lasts. The wait never holds the process: the lease stays renewed,
// no second runner takes the job, and it ends done on its first try.
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { withFile } from "../../../tools/lib/file-lock.mjs";
import { memoryRecords } from "../src";
import { runSlot, type JobEnv } from "../src/jobs";
import type { JobRow } from "../src/jobs-table";

/** A lease store on the wall clock: one that is not renewed lapses. */
function leases() {
  const held = new Map<string, { owner: string; until: number }>();
  const seen = { renewed: 0 };
  type Ask = { owner: string; ttlSeconds: number; purpose: string };
  const take = async (_r: unknown, c: string, a: Ask) => {
    const has = held.get(`${c}/${a.purpose}`);
    if (has && has.owner !== a.owner && has.until > Date.now()) {
      return { ok: false };
    }
    held.set(`${c}/${a.purpose}`, { owner: a.owner,
      until: Date.now() + a.ttlSeconds * 1000 });
    return { ok: true };
  };
  const store = { acquireRunLease: take,
    renewRunLease: (r: unknown, c: string, a: Ask) => {
      seen.renewed += 1;
      return take(r, c, a);
    },
    releaseRunLease: async (_r: unknown, c: string, a: Ask) => {
      held.delete(`${c}/${a.purpose}`);
      return { ok: true };
    } };
  return { store, seen };
}

/** What the step does before its locked write: a letter filed under its
 * own key, and a model ask kept once answered, as after a kill. */
function step() {
  const letters = new Set<string>();
  const seen = { runs: 0, asks: 0 };
  let kept: string | undefined;
  const before = () => {
    seen.runs += 1;
    letters.add("cafe/trend-watch/2026-12-28");
    kept ??= (seen.asks += 1, "the answer");
  };
  return { before, seen, letters };
}

/** How the job's work meets the lock: it throws, or says it in words. */
const meets = {
  thrown: (file: string) => async () => {
    withFile(file, () => fs.appendFileSync(file, "written;"));
    return { ok: true as const };
  },
  said: (file: string) => async () => {
    try {
      return await meets.thrown(file)();
    } catch (x) {
      return { ok: false as const, code: "failed" as const,
        message: (x as Error).message };
    }
  },
};

describe("a job waiting on a killed server's file lock", () => {
  it.each(Object.keys(meets) as (keyof typeof meets)[])(
    "keeps its lease, is not taken, is done on try 1 (%s)", async (how) => {
      process.env["MF_LOCKS_SERVING"] = "1";
      const server = http.createServer((_q, res) => res.end("ok"));
      await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
      const port = (server.address() as { port: number }).port;
      let answered = 0;
      const ping = setInterval(() => {
        void fetch(`http://127.0.0.1:${port}/health`)
          .then(() => { answered += 1; });
      }, 1000);
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dead-lock-"));
      const file = path.join(dir, "order.json");
      fs.writeFileSync(`${file}.lock`, JSON.stringify({ pid: 1,
        host: "old-server", boot: "old", space: "pid:[1]" }));
      const records = memoryRecords(), { store, seen } = leases();
      const env = (owner: string) => ({ records, owner,
        settings: { retryMinutes: [15], leaseSeconds: 12 },
        host: { ports: { store } } }) as unknown as JobEnv;
      const row = { id: "trend-watch", every: "day" } as unknown as JobRow;
      const s = step();
      const go = (owner: string) => runSlot(env(owner), row, "cafe",
        "2026-12-28", "trend-watch", "2026-12-28T06:00:00.000Z",
        "Asia/Dubai", async () => { s.before(); return meets[how](file)(); });
      const first = go("worker");
      // past two whole leases: an unrenewed one would have lapsed
      await new Promise((f) => setTimeout(f, 30_000));
      expect(await go("runner")).toBeNull();
      expect(await first).toMatchObject({ state: "done" });
      clearInterval(ping);
      server.close();
      delete process.env["MF_LOCKS_SERVING"];
      expect(seen.renewed).toBeGreaterThanOrEqual(12);
      expect(answered).toBeGreaterThan(50);
      expect(await records.get("job-state", "cafe/trend-watch"))
        .toMatchObject({ state: "done", failures: 0 });
      expect(fs.readFileSync(file, "utf8")).toBe("written;");
      // one run met the lock, one ran after it: nothing is done twice
      expect(s.seen).toEqual({ runs: 2, asks: 1 });
      expect(s.letters.size).toBe(1);
      fs.rmSync(dir, { recursive: true, force: true });
    }, 150_000);
});
