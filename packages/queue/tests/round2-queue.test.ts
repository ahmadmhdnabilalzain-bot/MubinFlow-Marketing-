// A longer pause stands, a free slot does not wait for a slow unit, and
// a provider's passing fault re-runs only the turn that met it.
import { describe, expect, it } from "vitest";
import {
  API_URL, claim, enqueue, getUnit, meteredSession, priceTable, reserve,
  runWorker, slowDown, workRound, QUEUE_DEFAULTS, type Handler,
  type MeteredHttp,
} from "../src";
import { freshQueue, hand } from "./kit";
import { request, rig, reply, usage } from "./metered-kit";

describe("a vendor's pause", () => {
  it("is not cut short by a shorter answer after it", async () => {
    const db = await freshQueue(), now = hand(), at = now();
    await slowDown(db, now, "model", "k1", 120);
    await slowDown(db, now, "model", "k1", 5);
    await slowDown(db, now, "model", "k1");
    expect(await reserve(db, now, "model", "k1", { requests: 1 }))
      .toMatchObject({ ok: false, atMs: at + 120_000 });
  });
});

describe("a running worker", () => {
  it("fills a free slot while a slow unit still runs", async () => {
    const db = await freshQueue(), now = hand();
    let letGo!: () => void;
    const slow = new Promise<void>((f) => { letGo = f; });
    const handler: Handler = {
      plan: () => ({ needs: [], costCeilingMicros: 0 }),
      run: async (u) => {
        if (u.id === "slow") await slow;
        return { ok: true, result: {} };
      },
    };
    for (const id of ["slow", "f1", "f2", "f3"]) {
      await enqueue(db, now, { id, client: "acme-co", kind: "k" });
      now.add(1);
    }
    const stop = new AbortController();
    const loop = runWorker({ db, now, id: "w", slots: 2, idleMs: 5,
      handlers: { k: handler } }, stop.signal);
    const state = async (id: string) => (await getUnit(db, id))?.state;
    for (let i = 0; i < 200 && await state("f3") !== "done"; i++) {
      await new Promise((f) => setTimeout(f, 10));
    }
    expect(await state("f3")).toBe("done");
    expect(await state("slow")).toBe("running");
    stop.abort();
    letGo();
    await loop;
    expect(await state("slow")).toBe("done");
  });
});

describe("a passing fault at the provider", () => {
  const tool = reply({ stop_reason: "tool_use", usage, content: [
    { type: "tool_use", id: "t1", name: "look", input: {} }] });
  const end = reply({ stop_reason: "end_turn", usage, content: [
    { type: "text", text: "done" }] });

  async function run(answers: ReturnType<typeof reply>[]) {
    const x = await rig();
    const bodies: string[] = [];
    const http: MeteredHttp = async (q) => {
      bodies.push(q.body);
      return answers.shift() ?? reply({}, 500);
    };
    const s = meteredSession({ ...x, holder: "operator",
      prices: priceTable(), today: () => "2026-12-08", http,
      sleep: async () => {} });
    const { r, calls } = request();
    return { got: await s.run(r), bodies, calls };
  }

  for (const code of [500, 502, 503]) {
    it(`asks for the same turn again after a ${code}`, async () => {
      const x = await run([tool, reply({}, code), end]);
      expect(x.got).toMatchObject({ reason: "finished", turns: 2 });
      expect(x.bodies[2]).toBe(x.bodies[1]);
      expect(x.calls).toEqual(["look"]);
    });
  }

  it("gives up after a few, keeping what the turns cost", async () => {
    const x = await run([tool]);
    expect(x.got).toMatchObject({ reason: "error", turns: 1 });
    expect(x.got.costMicros).toBeGreaterThan(0);
    expect(x.bodies).toHaveLength(5);
  });
});

// The half-price batch was taken out: a run waits on its own answers,
// and a batch left at a restart would be asked, and paid for, twice.
describe("work that can wait", () => {
  it("is sent live, even with no tool to answer", async () => {
    const x = await rig();
    const urls: string[] = [];
    const s = meteredSession({ ...x, holder: "operator",
      prices: priceTable(), today: () => "2026-12-08",
      http: async (q) => {
        urls.push(q.url);
        return reply({ stop_reason: "end_turn", usage, content: [] });
      } });
    const { r } = request({ tools: [], native: [] });
    expect(await s.run(r)).not.toHaveProperty("batch");
    expect(urls).toEqual([API_URL]);
  });
});

describe("a unit whose worker died twice", () => {
  it("is given to its handler, to write what waits on it", async () => {
    const db = await freshQueue(), now = hand();
    const told: string[] = [], alerts: string[] = [];
    const handlers: Record<string, Handler> = { k: {
      plan: () => ({ needs: [], costCeilingMicros: 0 }),
      run: async () => ({ ok: true }),
      gaveUp: async (u, cause) => { told.push(`${u.id}:${cause}`); },
    } };
    await enqueue(db, now, { id: "u1", client: "acme-co", kind: "k" });
    for (let i = 0; i < 2; i++) {
      await claim(db, now, `dead-${i}`, 1);
      now.add(QUEUE_DEFAULTS.leaseMs + 1);
    }
    await workRound({ db, now, id: "w", slots: 1, handlers,
      onStopped: async (u) => { alerts.push(u.id); } });
    expect(told).toEqual(["u1:lease-lost"]);
    expect(alerts).toEqual(["u1"]);
    expect((await getUnit(db, "u1"))?.state).toBe("failed");
  });
});

describe("a worker that claims while its own units run", () => {
  it("never takes back a unit it is still running", async () => {
    const db = await freshQueue(), now = hand();
    let letGo!: () => void;
    const slow = new Promise<void>((f) => { letGo = f; });
    const started: string[] = [];
    const handlers: Record<string, Handler> = { k: {
      plan: () => ({ needs: [], costCeilingMicros: 0 }),
      run: async (u) => { started.push(u.id); await slow;
        return { ok: true }; } } };
    await enqueue(db, now, { id: "u1", client: "acme-co", kind: "k" });
    const stop = new AbortController();
    // no heartbeat of its own given, and the lease long past
    const loop = runWorker({ db, now, id: "w", slots: 3, idleMs: 5,
      handlers }, stop.signal);
    const wait = () => new Promise((f) => setTimeout(f, 60));
    await wait();
    now.add(QUEUE_DEFAULTS.leaseMs + 1);
    await wait();
    stop.abort();
    letGo();
    await loop;
    expect(started).toEqual(["u1"]);
    expect((await getUnit(db, "u1"))?.state).toBe("done");
  });
});
