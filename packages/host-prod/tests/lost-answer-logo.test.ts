// A logo symbol's picture sent, its answer lost: one row the host reads,
// and "go on" buys exactly one more and the routes reach the client.
import { describe, expect, it, vi } from "vitest";
import { logoWorld } from "./lost-answer-logo-kit";

vi.spyOn(console, "warn").mockImplementation(() => {});

type World = Awaited<ReturnType<typeof logoWorld>>;
const run = async (w: World, ticks = 4) => {
  for (let i = 0; i < ticks; i++) await w.tick();
};

describe("a logo symbol picture sent, its answer lost", () => {
  it("has one row and stands; go-on buys one and goes on", async () => {
    const clean = await logoWorld([]);
    await run(clean);
    expect(await clean.step()).toBe("pick");
    const whole = clean.paid.sends();
    const w = await logoWorld([2]);
    await run(w);
    const rows = await w.paidRows();
    expect(rows).toHaveLength(1);
    expect(await w.step()).toBe("routes");
    await run(w);
    expect(w.paid.sends()).toBe(2);
    expect(await w.answer(rows[0]!.subject, {})).toMatchObject(
      { ok: false });
    await run(w);
    expect(w.paid.sends()).toBe(2);
    const both = await Promise.all([w.answer(rows[0]!.subject),
      w.answer(rows[0]!.subject)]);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    await run(w);
    expect(await w.step()).toBe("pick");
    // every picture once, and the lost one once more
    expect(w.paid.sends()).toBe(whole + 1);
    expect(await w.paidRows()).toHaveLength(0);
  }, 600_000);
});
