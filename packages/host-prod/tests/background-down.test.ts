// A half of the background that dies turns the host's health address red:
// a log line alone would leave the clock stopped with everything green.
import { describe, expect, it, vi } from "vitest";
import { serveBackground, startHealth } from "../src";
import { freshDb, host } from "./kit";

vi.mock("../src/worker", async (real) => ({
  ...(await real<typeof import("../src/worker")>()),
  serveWorker: () => Promise.reject(new Error("the queue is gone")),
}));

describe("a half of the background that stops", () => {
  it("is said by the health address", async () => {
    const h = await host(await freshDb());
    const stopped: string[] = [];
    const health = await startHealth(h, 0, "app", stopped);
    const read = async () => {
      const r = await fetch(`http://127.0.0.1:${health.port}/health`);
      return { status: r.status, body: await r.json() as
        { ok: boolean; stopped?: string[] } };
    };
    expect((await read()).status).toBe(200);
    const stop = new AbortController();
    await serveBackground(h, stop.signal, { wiring: { env: {} }, id: "x",
      env: { MARKETING_RUNNER: "off" }, stopped: (n) => stopped.push(n) });
    const got = await read();
    expect(got.status).toBe(503);
    expect(got.body).toMatchObject({ ok: false, stopped: ["worker"] });
    await health.close();
  }, 120_000);
});
