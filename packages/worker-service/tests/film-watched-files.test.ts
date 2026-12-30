// Held and released by the exact files the post sends: a clean report
// of the connected viewer or our team's watch, for those bytes.
import { describe, expect, it } from "vitest";
import { filmWorld } from "./film-watched-kit";

const DAY1 = "2026-12-07T09:00:00.000Z";
const DAY2 = "2026-12-08T09:00:00.000Z";
const AFTER = "2026-12-12T16:00:00.000Z";
const LATE = "2026-12-13T09:00:00.000Z";

async function held(set = false) {
  const w = await filmWorld(set);
  await w.post();
  await w.shown();
  await w.pass(DAY1);
  return w;
}

describe("the files the post sends", () => {
  it("are not answered for by a newer clean render", async () => {
    const w = await held();
    await w.final(7);
    await w.cleanReport(7);
    await w.pass(DAY2);
    await w.pass(AFTER);
    expect(await w.sent()).toBe(0);
    expect(await w.items()).toMatchObject([{ file: w.fileOf(1) }]);
  });

  it("go out on a clean viewer report of their own", async () => {
    const w = await held();
    await w.cleanReport(1);
    await w.pass(DAY2);
    expect(await w.items()).toEqual([]);
    await w.pass(AFTER);
    expect(await w.sent()).toBe(1);
  });

  it("each need a watch, where a set carries several", async () => {
    const w = await held(true);
    const files = (await w.items()).map((i) => i.file).sort();
    expect(files).toEqual([w.fileOf(1), w.fileOf(2)]);
    expect(await w.answer("goes-on", undefined, { file: w.fileOf(1) }))
      .toBe("ok");
    await w.pass(DAY2);
    expect(await w.items()).toMatchObject([{ file: w.fileOf(2) }]);
    await w.pass(AFTER);
    expect(await w.sent()).toBe(0);
  });

  it("go out once every film of a set is passed", async () => {
    const w = await held(true);
    await w.cleanReport(2);
    expect(await w.answer("goes-on", undefined, { file: w.fileOf(1) }))
      .toBe("ok");
    await w.pass(AFTER);
    expect(await w.sent()).toBe(1);
  });
});

describe("the team is told", () => {
  it("again, once, the day before the date", async () => {
    const w = await held();
    const again = async () => (await w.items())[0]!.again;
    expect(await again()).toBeUndefined();
    await w.pass("2026-12-11T16:00:00.000Z");
    expect(await again()).toBe("2026-12-11T16:00:00.000Z");
    await w.pass("2026-12-12T09:00:00.000Z");
    expect(await again()).toBe("2026-12-11T16:00:00.000Z");
  });
});

describe("a late watch cut at its row", () => {
  it("tells the client once", async () => {
    const w = await held();
    w.clock.set(LATE);
    const s: any = w.host.ports.store;
    const real = s.create.bind(s);
    let cut = true;
    s.create = (c: string, k: string, v: unknown) => {
      if (k === "alarm" && cut) {
        cut = false;
        throw new Error("the process died");
      }
      return real(c, k, v);
    };
    await w.answer("goes-on").catch(() => "died");
    await w.pass(LATE);
    await w.pass("2026-12-14T09:00:00.000Z");
    expect(cut).toBe(false);
    expect((await w.told()).filter((i) =>
      i.refersTo.includes("expired"))).toHaveLength(1);
    expect(await w.rows("alarm")).toHaveLength(1);
  });
});
