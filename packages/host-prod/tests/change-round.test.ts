// A client's change to a built website reaches the maker by itself on
// the runner's own ticks, and never ends silently.
import { describe, expect, it } from "vitest";
import { changeWorld } from "./change-kit";
import { stand } from "./change-stand";

const world = async () => {
  const s = stand();
  return { s, w: await changeWorld(s.makers, s.flow) };
};
const WORDS = "Make the headline larger.";
const rowsNow = (w: { held(): { matter: string }[] }) =>
  w.held().map((r) => r.matter);

const changeRows = (rows: { matter: string }[]) =>
  rows.filter((r) => r.matter.startsWith("change-ask/"));

describe("a change asked on a built website", () => {
  it("that no step takes raises one row by the next tick", async () => {
    // unpaid: the spend rule lets no step take it
    const w = await changeWorld({}, undefined, false);
    expect(await w.ask("Make the headline larger.")).toMatchObject(
      { ok: true, round: 1 });
    await w.tick();
    await w.tick();
    await w.tick();
    const rows = changeRows(w.held());
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ to: "account-manager" });
    // the round run by another road: the row goes by itself
    const got = await w.s.list("demo-bakery", "job-adjustment");
    if (!got.ok) throw new Error("unread");
    const one = got.records[0]!;
    await w.s.replace("demo-bakery", "job-adjustment",
      { ...one.record, done: true, change: "x",
        doneAt: w.h.time.iso() }, one.version);
    await w.tick();
    expect(changeRows(w.held())).toHaveLength(0);
  }, 60_000);

  it("is made, judged and closed by the ticks alone, once", async () => {
    const { s, w } = await world();
    await w.ask(WORDS);
    expect(await w.ask(WORDS)).toMatchObject({ ok: true, round: 1 });
    for (let i = 0; i < 4; i += 1) await w.tick();
    expect((await w.rounds()).map((r) => r.done)).toEqual([true]);
    expect(s.n.made).toHaveLength(1);
    expect(s.n.made[0]).toContain(WORDS);
    expect(s.n.judged).toBe(1);
    expect(rowsNow(w)).toEqual([]);
  }, 60_000);

  it.each(["silent", "throws"] as const)(
    "a %s maker leaves one row and is asked again", async (how) => {
      const { s, w } = await world();
      s.say.maker = how;
      await w.ask(WORDS);
      for (let i = 0; i < 4; i += 1) await w.tick();
      expect((await w.rounds())[0]!.done).toBe(false);
      expect(rowsNow(w)).toEqual(["build-review/1"]);
      expect(s.n.judged).toBe(0);
      s.say.maker = "ok";
      for (let i = 0; i < 40; i += 1) await w.tick();
      expect((await w.rounds())[0]!.done).toBe(true);
      expect(rowsNow(w)).toEqual([]);
    }, 90_000);

  it("a silent judge is no pass: one row, one build", async () => {
    const { s, w } = await world();
    s.say.judge = "silent";
    await w.ask(WORDS);
    for (let i = 0; i < 8; i += 1) await w.tick();
    expect((await w.rounds())[0]!.done).toBe(false);
    expect(rowsNow(w)).toEqual(["build-review/1"]);
    expect(s.n.made).toHaveLength(1);
    expect(s.n.judged).toBeGreaterThan(1);
    s.say.judge = "pass";
    for (let i = 0; i < 40; i += 1) await w.tick();
    expect((await w.rounds())[0]!.done).toBe(true);
    expect(rowsNow(w)).toEqual([]);
    expect(s.n.made).toHaveLength(1);
  }, 120_000);

  it("a refused build is made again, told what was seen", async () => {
    const { s, w } = await world();
    s.say.judge = "once";
    await w.ask(WORDS);
    for (let i = 0; i < 4; i += 1) await w.tick();
    expect((await w.rounds())[0]!.done).toBe(true);
    expect(s.n.made).toHaveLength(2);
    expect(s.n.made.at(-1)).toContain("still small");
    expect(s.n.made.at(-1)).toContain(WORDS);
  }, 90_000);

  it("refused without end stops at its makes, under one row", async () => {
    const { s, w } = await world();
    s.say.judge = "refuse";
    await w.ask(WORDS);
    for (let i = 0; i < 20; i += 1) await w.tick();
    expect((await w.rounds())[0]!.done).toBe(false);
    expect(s.n.made.length).toBeLessThanOrEqual(4);
    expect(rowsNow(w).filter((m) => m === "build-review/1"))
      .toHaveLength(1);
  }, 120_000);
});
