// The picture maker is out of reach, then back: a piece it did not make is
// held on one row of its own, is made again by itself or at a go on, one
// buy a piece, and goes on to the client. No notice tells of a post that
// was never shown.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { runJobs } from "../src/jobs";
import { rig, stub } from "./social-order-kit";
import type { SocialPiece } from "../src/social-order-types";

type Row = { subject: string; closedAt?: string };

function world(count = 2, how: "away" | "refused" = "away") {
  const s = stub({}, { count });
  let down = true, buys = 0, tries = 0;
  const make = s.ports.makeSet;
  // out of reach: the ask never leaves, and nothing is bought
  const art = (p: SocialPiece) => ({ ...p, standIn: down,
    unsent: down && how === "away" });
  s.ports.makeSet = async (...a) => {
    const made = await make(...a);
    return made.ok ? { ...made, pieces: made.pieces.map(art) } : made;
  };
  s.ports.remake = async (_c, _o, p) => {
    tries += 1;
    // a refused take was bought all the same
    if (!down || how === "refused") buys += 1;
    return art(p);
  };
  const r = rig(s);
  // no published posts: the runner's other jobs find nothing to do
  Object.assign((r.e as unknown as { ports: object }).ports,
    { posts: async () => [] });
  const store = Object.assign(Object.create(marketingMemoryStore()), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });
  (r.e as unknown as { host: { ports: { store: unknown } } }).host.ports
    .store = store;
  const rows = async (): Promise<Row[]> =>
    (await store.list("demo-bakery", "alarm")).records
      .map((x: { record: Row }) => x.record);
  const days = async (n: number) => {
    for (let i = 0; i < n * 4; i++) { await r.tick(); r.hours(6); }
  };
  const shown = async () => (await r.state())!.pieces
    .filter((p: { shownAt?: string }) => p.shownAt).length;
  const goOn = async () => {
    for (const row of (await rows()).filter((a) => !a.closedAt)) {
      expect(await marketingAnswerAlarm(store, "demo-bakery", "talk-held",
        row.subject, r.now(), "account-manager",
        { kind: "action", words: "Make it now.", goOn: true }))
        .toEqual({ ok: true });
    }
  };
  // every job the clock runs, slots and all: nobody answers anything
  const clock = async (n: number) => {
    for (let i = 0; i < n * 4; i++) {
      await runJobs(r.e, "demo-bakery", r.now());
      r.hours(6);
    }
  };
  return { r, rows, days, clock, shown, goOn,
    back: () => { down = false; }, count: () => ({ buys, tries }) };
}

describe("a silent picture maker, then back", () => {
  it("comes back by itself, one buy a piece, one row a piece", async () => {
    const w = world();
    await w.days(5);
    expect(await w.rows()).toHaveLength(2);
    expect(await w.shown()).toBe(0);
    w.back();
    await w.days(3);
    expect(await w.shown()).toBe(2);
    expect(w.count().buys).toBe(2);
    expect(await w.rows()).toHaveLength(2);
    expect((await w.rows()).filter((a) => !a.closedAt)).toEqual([]);
    expect((await w.r.keys()).filter((k) => k.includes("/moved/")))
      .toEqual([]);
  });

  it("comes back through the real job runner, nobody pressing",
    async () => {
      const w = world();
      await w.clock(5);
      expect(w.count().buys).toBe(0);
      expect(await w.shown()).toBe(0);
      w.back();
      await w.clock(3);
      expect(w.count().buys).toBe(2);
      expect(await w.shown()).toBe(2);
    });

  it("is made at a go on, one buy a piece; a failure is the same row",
    async () => {
      const w = world();
      await w.days(1);
      const before = w.count().tries;
      await w.goOn();
      await w.r.tick();
      expect(w.count().tries).toBe(before + 2);
      expect(await w.rows()).toHaveLength(2);
      w.back();
      await w.goOn();
      await w.days(1);
      expect(w.count().buys).toBe(2);
      expect(await w.shown()).toBe(2);
      expect(await w.rows()).toHaveLength(2);
    });

  it("buys nothing over forty days while it is out of reach", async () => {
    const w = world(1);
    await w.days(40);
    expect([w.count().buys, (await w.rows()).length]).toEqual([0, 1]);
    w.back();
    await w.days(5);
    expect([w.count().buys, await w.shown(), (await w.rows()).length])
      .toEqual([1, 1, 1]);
  }, 60_000);

  it("buys three in all where every take is refused, then waits",
    async () => {
      const w = world(1, "refused");
      await w.days(40);
      // the first make and two more
      expect([1 + w.count().buys, (await w.rows()).length]).toEqual([3, 1]);
      expect(await w.shown()).toBe(0);
    }, 60_000);
});
