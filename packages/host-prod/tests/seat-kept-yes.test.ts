// The server's worker asks for the client's kept yes at every tick, with
// the server's own release gate.
import { describe, expect, it } from "vitest";
import { serveWorker } from "../src";
import { pgRecords } from "../src/kv";
import { freshDb, host } from "./kit";

describe("a kept yes on the server", () => {
  it("is asked for by the worker's clock", async () => {
    const db = await freshDb();
    const h = await host(db);
    const records = pgRecords(h.db, h.time.iso);
    const stop = new AbortController();
    const run = serveWorker(h, stop.signal);
    let job: unknown;
    for (let i = 0; i < 200 && !job; i += 1) {
      await new Promise((r) => setTimeout(r, 100));
      job = await records.get("job-state", "-/kept-approvals");
    }
    stop.abort();
    await run;
    expect(job).toMatchObject({ state: "done" });
    await h.close();
  }, 60_000);
});
