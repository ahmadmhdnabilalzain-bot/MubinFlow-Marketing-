// A video's cover or shot sent, its answer lost: one row the host reads,
// and "go on" buys exactly one more and the video reaches the client.
import { describe, expect, it, vi } from "vitest";
import { socialWorld } from "./lost-answer-social-world";

vi.spyOn(console, "warn").mockImplementation(() => {});

type World = Awaited<ReturnType<typeof socialWorld>>;
const run = async (w: World, ticks = 4) => {
  for (let i = 0; i < ticks; i++) await w.tick();
};
/** A one-video month up to its client's yes to the script. */
async function approved(lose: number[]) {
  const w = await socialWorld(lose, true);
  await run(w, 2);
  await w.approve("p1", "script-approve");
  await run(w);
  return w;
}
const shown = async (w: World) => (await w.record()).pieces[0]!.status;

describe.each([[1, "cover picture"], [2, "film shot"]])(
  "a video's send %i (its %s) with its answer lost", (nth) => {
    it("has one row and stands; go-on buys one and goes on", async () => {
      const clean = await approved([]);
      expect(await shown(clean)).toBe("waiting");
      const whole = clean.paid.sends();
      const w = await approved([nth]);
      const rows = await w.paidRows();
      expect(rows).toHaveLength(1);
      expect(await shown(w)).toBe("held");
      expect((await w.alarms()).filter((a) => a.closedAt === undefined))
        .toHaveLength(1);
      await run(w);
      expect(w.paid.sends()).toBe(nth);
      expect(await w.answer(rows[0]!.subject, {})).toMatchObject(
        { ok: false });
      await run(w);
      expect(w.paid.sends()).toBe(nth);
      const both = await Promise.all([w.answer(rows[0]!.subject),
        w.answer(rows[0]!.subject)]);
      expect(both.filter((r) => r.ok)).toHaveLength(1);
      await run(w);
      expect(await shown(w)).toBe("waiting");
      expect(w.paid.sends()).toBe(whole + 1);
      expect(await w.paidRows()).toHaveLength(0);
    }, 600_000);
  });

describe("a video the judge sends back, its new shot's answer lost", () => {
  const back = async (lose: number[]) => {
    const w = await socialWorld(lose, true, true);
    await run(w, 2);
    await w.approve("p1", "script-approve");
    await run(w);
    return w;
  };
  it("has one row and stands; go-on buys one and goes on", async () => {
    const clean = await back([]);
    expect(await shown(clean)).toBe("waiting");
    const whole = clean.paid.sends();
    expect(whole).toBeGreaterThan(3);
    const w = await back([whole]);
    const rows = await w.paidRows();
    expect(rows).toHaveLength(1);
    expect(await shown(w)).toBe("held");
    expect((await w.alarms()).filter((a) => a.closedAt === undefined))
      .toHaveLength(1);
    await run(w);
    expect(w.paid.sends()).toBe(whole);
    expect(await w.answer(rows[0]!.subject)).toEqual({ ok: true });
    await run(w);
    expect(await shown(w)).toBe("waiting");
    expect(w.paid.sends()).toBe(whole + 1);
    // an answered row closes with the next step that runs: none is asked
    expect((await w.paidRows()).filter((r) => !r.answer)).toHaveLength(0);
  }, 600_000);
});
