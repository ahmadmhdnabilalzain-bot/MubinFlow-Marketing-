// A social post's picture sent, its answer lost: one row the host reads,
// and "go on" buys exactly one more and the set reaches the client.
import { describe, expect, it, vi } from "vitest";
import { socialWorld } from "./lost-answer-social-kit";

vi.spyOn(console, "warn").mockImplementation(() => {});

type World = Awaited<ReturnType<typeof socialWorld>>;
const run = async (w: World, ticks = 4) => {
  for (let i = 0; i < ticks; i++) await w.tick();
};

describe("a social picture sent, its answer lost", () => {
  it("has one row and stands; go-on buys one and goes on", async () => {
    const w = await socialWorld([2]);
    await run(w);
    const sent = w.paid.sends();
    const rows = await w.paidRows();
    expect(rows).toHaveLength(1);
    expect((await w.record()).pieces).toEqual([]);
    await run(w);
    expect(w.paid.sends()).toBe(sent);
    expect(await w.answer(rows[0]!.subject, {})).toMatchObject(
      { ok: false });
    await run(w);
    expect(w.paid.sends()).toBe(sent);
    const both = await Promise.all([w.answer(rows[0]!.subject),
      w.answer(rows[0]!.subject)]);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    await run(w);
    expect(w.paid.sends()).toBe(sent + 1);
    expect(await w.paidRows()).toHaveLength(0);
    const made = (await w.record()).pieces;
    expect(made.map((p) => p.standIn)).toEqual([false, false]);
    expect((await w.record()).pieces.map((p) => p.status))
      .toEqual(["waiting", "waiting"]);
    for (const p of made) await w.approve(p.id);
    await run(w);
    expect(await w.delivered()).toBe(1);
    expect(w.paid.sends()).toBe(sent + 1);
  }, 600_000);
});
