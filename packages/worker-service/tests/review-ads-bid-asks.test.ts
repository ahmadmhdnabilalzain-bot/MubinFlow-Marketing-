// REVIEW: the click cap is a paid question. With no usable answer it is
// asked twice and no more until somebody acts; an answer is kept, so a
// new plan of the same share does not ask again.
import { describe, expect, it, vi } from "vitest";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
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
  // silence is no try: the clock asks, and the client is not told we
  // gave up; the team has its row
  it("silent: asked by the clock, nothing counted", async () => {
    const { r, asked } = world(async () => {
      throw noAnswer("no answer");
    });
    await r.pay();
    await ticks(r, 0, 10);
    // hours 0, 1 (10 min and 1 h both passed by then) and 6
    expect(asked).toHaveBeenCalledTimes(3);
    expect((await r.state()).failures).toEqual({});
    expect((await queuedMessages(r.e.records, C))
      .some((m) => m.key.includes("gave-up/"))).toBe(false);
    const rows = await r.e.host.ports.store.list(C, "alarm",
      (a) => !a.closedAt && a.subject.startsWith("ads-ask plan"));
    expect(rows.ok && rows.records.length).toBe(1);
  });
  it.each([
    ["throws", async () => { throw new Error("broken"); }, 2],
    ["is above the daily budget", unusable, 2],
  ])("%s: the order waits", async (_n, bid, times) => {
    const { r, asked } = world(bid);
    await r.pay();
    await ticks(r, 0, 10);
    expect(asked).toHaveBeenCalledTimes(times);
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
    expect(asked).toHaveBeenCalledTimes(4);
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
