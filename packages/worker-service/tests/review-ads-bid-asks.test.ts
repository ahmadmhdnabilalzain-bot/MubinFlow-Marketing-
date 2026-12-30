// REVIEW: the click cap is a paid question. With no usable answer it is
// asked twice and no more until somebody acts; an answer is kept, so a
// new plan of the same share does not ask again.
import { describe, expect, it, vi } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { C, FORM, own, rig, at } from "./ads-kit";

const form = { ...FORM, goal: "visits" as const,
  emirates: [...FORM.emirates], platforms: [
    { platform: "youtube" as const, adAccount: null },
    { platform: "meta" as const, adAccount: "act_1" }],
  adBudget: { monthlyAed: 6000, paidTo: "platforms" as const } };

function world(bid: () => Promise<{ aed: number; why: string }>) {
  const r = rig({ form: structuredClone(form),
    writes: ["youtube", "meta"] });
  r.st.linked = [own("youtube"), own("meta")];
  const asked = vi.fn(bid);
  r.ports.bid = asked;
  return { r, asked };
}
const ticks = async (r: ReturnType<typeof rig>, from: number, n: number) => {
  for (let i = 0; i < n; i += 1) await r.tick(at(from + i));
};

describe("a click cap that cannot be read", () => {
  const unusable = async () => ({ aed: 9999, why: "x" });
  it.each([
<<<<<<< HEAD
    // silence is no try: the clock asks (at once, 10 min, 1 h, 6 h)
    ["throws", async () => { throw new Error("no answer"); }, 4],
    ["is above the daily budget", unusable, 2],
  ])("%s: the order waits", async (_n, bid, times) => {
||||||| merged common ancestors
    ["throws", async () => { throw new Error("no answer"); }],
    ["is above the daily budget", async () => ({ aed: 9999, why: "x" })],
  ])("%s: asked twice, then the order waits", async (_n, bid) => {
=======
    ["throws", async () => { throw new Error("no answer"); }],
    ["is above the daily budget", async () => ({ aed: 9999, why: "x" })],
  ])("%s: asked twice, then the performance lead", async (_n, bid) => {
>>>>>>> origin/claude/w-fourth-join
    const { r, asked } = world(bid);
    await r.pay();
    await ticks(r, 0, 10);
<<<<<<< HEAD
    expect(asked).toHaveBeenCalledTimes(times);
||||||| merged common ancestors
    expect(asked).toHaveBeenCalledTimes(2);
=======
    expect(asked).toHaveBeenCalledTimes(3);
    const calls = asked.mock.calls as unknown as unknown[][];
    expect(calls.slice(0, 2).map((c) => c[3])).toEqual(
      [undefined, undefined]);
    // the lead is given what went wrong both times
    expect(calls[2]![3]).toHaveLength(2);
>>>>>>> origin/claude/w-fourth-join
    expect((await queuedMessages(r.e.records, C))
      .some((m) => m.key.includes("gave-up/"))).toBe(true);
  });
  it("is asked again when the client has since answered", async () => {
    const { r, asked } = world(unusable);
    let answered = "1";
    (r.e.ports as { clientAnswered?: unknown }).clientAnswered =
      async () => answered;
    await r.pay();
    await ticks(r, 0, 4);
    answered = "2";
    await ticks(r, 4, 6);
    expect(asked).toHaveBeenCalledTimes(6);
  });
  it("goes on with the lead's cap", async () => {
    let n = 0;
    const { r, asked } = world(async () => {
      n += 1;
      if (n < 3) throw new Error("no answer");
      return { aed: 1, why: "the lead set it" };
    });
    await r.pay();
    await ticks(r, 0, 6);
    expect(asked).toHaveBeenCalledTimes(3);
    expect((await queuedMessages(r.e.records, C))
      .some((m) => m.key.includes("gave-up/"))).toBe(false);
  });
});

describe("a click cap once given", () => {
  it("is not asked again for a new plan of the same share", async () => {
    const { r, asked } = world(async () => ({ aed: 1, why: "local" }));
    await r.pay();
    await ticks(r, 0, 3);
    expect(asked).toHaveBeenCalledTimes(1);
    r.st.form!.emirates.push("sharjah");
    r.st.form!.emirates.pop();
    r.st.linked = [own("youtube"),
      { ...own("meta"), accountId: "meta-2" }];
    await ticks(r, 3, 3);
    expect(asked).toHaveBeenCalledTimes(1);
  });
});
