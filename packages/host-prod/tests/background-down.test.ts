// A half of the background that dies is alerted to our team and named by
// the health address, which stays 200: the process serves clients too.
import { describe, expect, it, vi } from "vitest";
import { serveBackground, startHealth } from "../src";
import { freshDb, host } from "./kit";

vi.mock("../src/worker", async (real) => ({
  ...(await real<typeof import("../src/worker")>()),
  serveWorker: () => Promise.reject(new Error("the queue is gone")),
}));

describe("a half of the background that stops", () => {
  it("is alerted once and named, with 200", async () => {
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
    expect(got.status).toBe(200);
    expect(got.body).toMatchObject({ stopped: ["worker"] });
    expect(await h.alerts.book.get("work-stopped:x:worker"))
      .toMatchObject({ subject: "worker stopped" });
    await health.close();
  }, 120_000);
});
