import { describe, expect, it } from "vitest";
import {
  getUnit, PRIORITY, setLimits, workRound, type Handler,
} from "@payroll/marketing-queue";
import { CLIENT, freshDb, host } from "./kit";

const MIN = 60_000;
// The queue stamps units with the real clock; the test's own clock starts
// a minute after it, so that what it enqueues is never in its future.
const hand = (start = Date.now() + MIN) => {
  let t = start;
  return Object.assign(() => t, { add: (x: number) => { t += x; } });
};

/** The host's own handlers, with the agent made a counting script. */
async function rig() {
  const h = await host(await freshDb());
  const ran: string[] = [];
  const agent: Handler = { plan: () => ({ needs: [{ vendor: "v:model",
    keyId: "default", want: { requests: 1 } }], costCeilingMicros: 0 }),
  run: async (u) => { ran.push(u.id); return { ok: true,
    result: { run: { id: u.id } } }; } };
  const handlers = { ...h.queue.handlers, "agent-run": agent };
  const now = hand();
  const work = (id: string, slots = 4) => workRound({ db: h.db, now,
    handlers, id, slots, settings: h.queue.settings });
  return { h, ran, now, work };
}

describe("the table of kinds is data", () => {
  it("gives each kind its priority and its cap", async () => {
    const { h } = await rig();
    const k = Object.fromEntries(h.queue.kinds.map((x) => [x.kind, x]));
    expect(Object.keys(k).sort()).toEqual(["agent-run", "alarm-pass",
      "alert-pass", "daily-read", "due-action", "grant-renewal",
      "payment-callback", "post-read"]);
    expect(k["due-action"]!.priority).toBe(PRIORITY.person);
    expect(h.queue.settings.kinds["agent-run"]).toBe(6);
    await expect(h.queue.enqueue({ client: "demo-bakery",
      kind: "nope" })).rejects.toThrow(/no such kind/);
  });
});

describe("the vendor limits bind the queue", () => {
  it("puts back a unit that would pass a limit, and runs it later",
    async () => {
      const { h, ran, now, work } = await rig();
      const today = new Date().toISOString().slice(0, 10);
      await setLimits(h.db, [{ vendor: "v:model", keyId: "default",
        dim: "requests", perMin: 1, perDay: null, sourceUrl:
        "https://example.test/limits (made up)", readOn: today }]);
      const a = await h.queue.enqueue({ client: "demo-bakery",
        kind: "agent-run", key: "run:a", payload: { task: {} } });
      const b = await h.queue.enqueue({ client: "demo-bakery",
        kind: "agent-run", key: "run:b", payload: { task: {} } });
      await work("w1");
      expect(ran).toHaveLength(1);
      const states = [await getUnit(h.db, a.unit.id),
        await getUnit(h.db, b.unit.id)];
      const waiting = states.find((u) => u!.state === "queued")!;
      expect(waiting.attempts).toBe(0);
      expect(waiting.notBeforeMs).toBeGreaterThan(now());
      now.add(2 * MIN);
      await work("w2");
      expect(ran).toHaveLength(2);
      expect((await getUnit(h.db, waiting.id))!.state).toBe("done");
    });
  it("lets two workers take one unit once", async () => {
    const { h, ran, work } = await rig();
    await h.queue.enqueue({ client: "demo-bakery", kind: "agent-run",
      key: "run:only", payload: { task: {} } });
    await Promise.all([work("w1"), work("w2")]);
    expect(ran).toHaveLength(1);
  });
  it("asking twice with one key is one unit", async () => {
    const { h } = await rig();
    const w = { client: "demo-bakery", kind: "daily-read",
      key: "read-day:x:2026-12-06" };
    const a = await h.queue.enqueue(w), b = await h.queue.enqueue(w);
    expect(b.created).toBe(false);
    expect(b.unit.id).toBe(a.unit.id);
  });
});

describe("a part that is not connected ends the unit as done", () => {
  it("a daily read with no linked platform", async () => {
    const { h, now, work } = await rig();
    const u = await h.queue.enqueue({ client: "demo-bakery",
      kind: "daily-read", key: "read-day:tiktok:2026-12-06",
      payload: { platform: "tiktok", day: "2026-12-06" } });
    await work("w1");
    const done = await getUnit(h.db, u.unit.id);
    expect(done!.state).toBe("done");
    expect(JSON.stringify(done!.result)).toContain("connector:tiktok");
    expect(now()).toBeGreaterThan(0);
  });
});
