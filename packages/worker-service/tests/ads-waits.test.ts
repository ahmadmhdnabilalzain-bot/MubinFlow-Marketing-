// A film ad that waits, run hour by hour with the order net on. Held on
// our side: one team matter at once, naming why, closed when the ad goes
// on; the client hears the delay line. Waiting for the client's own film
// file: their turn, reminded like any other step, and no team row.
import { describe, expect, it } from "vitest";
import { WATCH_HELD, youtube } from "./ads-waits-kit";

const KEY = "demo-bakery/o1/ad-waits/cr-youtube";
const open = async <T extends { status?: string; closedAt?: string }>(
  l: Promise<T[]>) => (await l).filter((x) =>
  x.status === undefined ? !x.closedAt : x.status === "open");

describe("an ad held on our side", () => {
  it.each([
    ["the watch is held", WATCH_HELD],
    ["the watcher failed three times",
      "the film watcher failed 3 times on this film"],
  ])("%s: one matter at once, naming it; one delay line after a day",
    async (_name, why) => {
      const w = youtube();
      w.film.held = why;
      await w.start(); await w.days(0.5);
      expect(await open(w.matters())).toEqual([expect.objectContaining(
        { key: KEY, kind: "ads-held",
          reasons: [`the youtube ad waits: ${why}`] })]);
      expect(await w.delays()).toEqual([]);
      await w.days(10);
      expect(await open(w.matters())).toHaveLength(1);
      expect(await open(w.rows())).toEqual([]);
      expect(await w.delays()).toEqual([expect.stringContaining(
        "on our side is holding your ads")]);
      expect((await w.fact()).waiting).toBe(false);
    });

  it("the signer refuses the film once it has come", async () => {
    const w = youtube();
    w.film.file = false; w.film.held = null;
    await w.start(); await w.days(1);
    expect(await open(w.matters())).toEqual([]);
    w.film.file = true; w.film.refused = true;
    await w.days(10);
    const [m, ...more] = await open(w.matters());
    expect(more).toEqual([]);
    expect(m!.reasons[0]).toContain("has no signature");
    expect(await open(w.rows())).toEqual([]);
    expect(await w.delays()).toHaveLength(1);
  });

  it("closes the matter when the order is closed", async () => {
    const w = youtube();
    await w.start(); await w.days(1);
    await w.r.records.put("ads-order-config", "demo-bakery/o1",
      { paid: true, paidAt: "2026-12-01T09:00:00.000Z", closed: true });
    await w.days(2);
    expect(await open(w.matters())).toEqual([]);
  });

  it("closes the matter when the ad goes on", async () => {
    const w = youtube();
    await w.start(); await w.days(3);
    w.film.held = null;
    await w.days(4);
    expect((await w.r.state()).creatives["cr-youtube"]!.status)
      .toBe("shown");
    expect(await open(w.matters())).toEqual([]);
    expect(await w.delays()).toContain(
      "Good news: your ads is moving again.");
  });
});

describe("an ad that waits for the client's own film file", () => {
  it("is the client's turn: no team matter, no row, no delay line",
    async () => {
      const w = youtube();
      w.film.file = false; w.film.held = null;
      await w.start(); await w.days(10);
      expect(await open(w.matters())).toEqual([]);
      expect(await open(w.rows())).toEqual([]);
      expect(await w.delays()).toEqual([]);
      // reminded daily; never closed for a silence about a thing no
      // message of ours has named yet
      expect(await w.fact()).toMatchObject({ waiting: true,
        keepOpen: true });
      expect((await w.fact()).owes).toBeUndefined();
    });

  it("sends no advice on ads while there is no ad to see", async () => {
    const w = youtube();
    w.film.file = false; w.film.held = null;
    await w.start(); await w.days(1);
    expect((await w.r.msgs()).map((m) => m.en).join())
      .not.toContain("automated readers looked");
  });

  it("asks for the approval once the file has come", async () => {
    const w = youtube();
    w.film.file = false; w.film.held = null;
    await w.start(); await w.days(2);
    w.film.file = true;
    await w.days(3);
    const f = await w.fact();
    expect(f.waiting).toBe(true);
    expect(f.owes?.en).toContain("approve your ads");
    expect("keepOpen" in f).toBe(false);
  });
});
