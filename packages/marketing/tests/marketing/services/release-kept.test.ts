// A gate check that did not run is our fault: the client pressed, so the
// yes is kept and the clock asks the gate again. It goes through only
// for exactly what was shown, and nothing is released unpressed.
import { describe, expect, it } from "vitest";
import {
  marketingKeptApprovals, marketingQueue, type MarketingGateConfig,
} from "../../../src/marketing";
import { peopleRig, storePost } from "./people-kit";

const shown = (a: any) => ({ action: a.id, hash: a.payload.hash });
const piece = (id: string) => ({ id, kind: "text" as const,
  lines: ["مرحباً بكم"], audience: "a", channel: "c", intent: "i" });

async function world() {
  const r = await peopleRig();
  const seat = { silent: true, says: "released", asked: 0 };
  const gate: MarketingGateConfig = {
    pieceOf: async (x) => piece(x.id), ports: {
      under: (async (p: { client: string }) => {
        seat.asked += 1;
        if (seat.silent) throw new Error("the seat gave no answer");
        return { piece: "x", records: [], lines: [],
          status: seat.says, held: "held: it states a price" };
      }) as never } };
  const q = marketingQueue(r.ports as any, r.settings, gate);
  const a = await storePost(r, 1, { carriesArabic: true, state: "held" });
  const get = async (kind: string, id: string) =>
    ((await r.host.ports.store.get(r.client, kind as never, id)) as any)
      .record;
  const releases = async () => ((await r.host.ports.store.list(r.client,
    "release")) as any).records.map((x: any) => x.record);
  const press = () => q.release({ session: r.owner, client: r.client,
    shown: [shown(a)] }) as Promise<any>;
  const later = async (at: string) => {
    r.host.test.clock.set(at);
    await marketingKeptApprovals(r.ports as any, gate);
  };
  return { r, q, a, seat, get, releases, press, later };
}

describe("an approval our own check could not finish", () => {
  it("is received, not refused, and nothing is released yet", async () => {
    const w = await world();
    const out = await w.press();
    expect(out).toMatchObject({ ok: true, releases: [], received: true });
    expect(await w.releases()).toEqual([]);
    expect((await w.get("gate-result", w.a.id)).kept.pairs)
      .toEqual([shown(w.a)]);
  });
  it("is not asked for again while we finish, and is once it is dropped",
    async () => {
      const w = await world();
      const asks = async () => ((await w.q.list({ session: w.r.owner,
        client: w.r.client })) as any).entries
        .filter((e: any) => e.id === w.a.id).length;
      expect(await asks()).toBe(1);
      await w.press();
      expect(await asks()).toBe(0);
      Object.assign(w.seat, { silent: false, says: "held" });
      await w.later("2026-12-06T10:30:00.000Z");
      expect(await asks()).toBe(1);
    });
  it("goes through by the clock, once, for what was shown", async () => {
    const w = await world();
    await w.press();
    await w.later("2026-12-06T09:05:00.000Z");
    expect(w.seat.asked).toBe(1); // not yet due
    await w.later("2026-12-06T09:15:00.000Z");
    expect(w.seat.asked).toBe(2);
    expect(await w.releases()).toEqual([]);
    w.seat.silent = false;
    await w.later("2026-12-06T10:30:00.000Z");
    const made = await w.releases();
    expect(made).toHaveLength(1);
    expect((await w.get("action", w.a.id)).allowedBy)
      .toEqual({ by: "person", release: made[0].id });
    expect((await w.get("gate-result", w.a.id)).kept).toBeUndefined();
    await w.later("2026-12-07T10:30:00.000Z");
    expect(await w.releases()).toHaveLength(1);
  });
  it("is dropped where the piece changed meanwhile", async () => {
    const w = await world();
    await w.press();
    const got: any = await w.r.host.ports.store.get(w.r.client, "action",
      w.a.id);
    await w.r.host.ports.store.replace(w.r.client, "action", {
      ...got.record, payload: { ...got.record.payload,
        hash: "c".repeat(64) } }, got.version);
    w.seat.silent = false;
    await w.later("2026-12-06T10:30:00.000Z");
    expect(await w.releases()).toEqual([]);
    expect((await w.get("gate-result", w.a.id)).kept).toBeUndefined();
  });
  it("is dropped where the gate then says no", async () => {
    const w = await world();
    await w.press();
    Object.assign(w.seat, { silent: false, says: "held" });
    await w.later("2026-12-06T10:30:00.000Z");
    expect(await w.releases()).toEqual([]);
    expect((await w.get("gate-result", w.a.id)).kept).toBeUndefined();
  });
  it("releases nothing nobody pressed for", async () => {
    const w = await world();
    w.seat.silent = false;
    await w.later("2026-12-09T10:30:00.000Z");
    expect(w.seat.asked).toBe(0);
    expect(await w.releases()).toEqual([]);
  });
  it("is not held up by another client's bad record", async () => {
    const w = await world();
    await w.press();
    w.seat.silent = false;
    const p = w.r.ports as any, list = p.store.list.bind(p.store);
    p.store.operatorViewClientIds = async () =>
      ({ ok: true, clients: ["a-bad-one", w.r.client] });
    p.store.list = async (client: string, ...a: unknown[]) => {
      if (client === "a-bad-one") throw new Error("a record is unreadable");
      return list(client, ...a);
    };
    await w.later("2026-12-06T10:30:00.000Z");
    expect(await w.releases()).toHaveLength(1);
  });
});
