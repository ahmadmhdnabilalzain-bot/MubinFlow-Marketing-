// A card picture's send that lost its answer: one row the host reads, and
// "go on" buys exactly one more and takes the order to the client's pick.
import { describe, expect, it, vi } from "vitest";
import { cardWorld, paidRows, run } from "./lost-answer-kit";

vi.spyOn(console, "warn").mockImplementation(() => {});

async function lost(lose: number[] = [2]) {
  const w = await cardWorld(lose);
  await run(w);
  const rows = await paidRows(w);
  expect(rows).toHaveLength(1);
  expect(w.stands()).not.toContain("card-preview");
  return { w, row: rows[0]!.subject, sent: w.paid.sends() };
}

describe("a card picture sent, its answer lost", () => {
  it("has one row, and go-on runs the order to the pick", async () => {
    const { w, row, sent } = await lost();
    expect(await w.answer(row)).toEqual({ ok: true });
    await run(w);
    expect(w.paid.sends()).toBe(sent + 1);
    expect(w.stands()).toContain("card-preview");
    expect(await w.waits()).toBe("pick");
    expect(await paidRows(w)).toHaveLength(0);
  }, 180_000);

  it("buys nothing and stays told while unanswered", async () => {
    const { w, sent } = await lost();
    await run(w, 40);
    expect(w.paid.sends()).toBe(sent);
    expect(await paidRows(w)).toHaveLength(1);
    // the step is not given up: no queue item stands to be marked done
    expect((await w.queue()).filter((k) => k.includes("/triage/")))
      .toEqual([]);
  }, 180_000);

  it("buys one for two presses at once", async () => {
    const { w, row, sent } = await lost();
    const both = await Promise.all([w.answer(row), w.answer(row)]);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    await run(w);
    expect(w.paid.sends()).toBe(sent + 1);
  }, 180_000);

  it("comes back with a new round if lost again; an old press "
    + "buys nothing", async () => {
    const { w, row, sent } = await lost([2, 6]);
    expect(await w.answer(row)).toEqual({ ok: true });
    await run(w);
    expect(w.paid.sends()).toBe(sent + 1);
    const again = await paidRows(w);
    expect(again.map((a) => a.subject)).toEqual([row]);
    expect(again[0]!.answer).toBeUndefined();
    expect(await w.answer(row, { goOn: true, round: 0 }))
      .toMatchObject({ ok: false });
    await run(w);
    expect(w.paid.sends()).toBe(sent + 1);
    expect(await w.answer(row, { goOn: true, round: 1 }))
      .toEqual({ ok: true });
    await run(w);
    expect(w.paid.sends()).toBe(sent + 2);
    expect(w.stands()).toContain("card-preview");
  }, 240_000);

  it("buys nothing for words, stop, do-not-send or settled", async () => {
    const { w, row, sent } = await lost();
    const no = [{}, { goOn: true, reply: { do: "stop" } },
      { goOn: true, reply: { do: "do-not-send" } }, { settled: true }];
    for (const more of no) {
      await w.answer(row, more, "Do not buy yet.");
      await run(w);
      expect(w.paid.sends()).toBe(sent);
    }
  }, 300_000);
});
