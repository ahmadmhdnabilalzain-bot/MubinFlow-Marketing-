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
  it.each([
    ["throws", async () => { throw new Error("no answer"); }],
    ["is above the daily budget", async () => ({ aed: 9999, why: "x" })],
  ])("%s: asked twice, then the lead twice, then held", async (_n, bid) => {
    const { r, asked } = world(bid);
    await r.pay();
    // held on the second pass, an hour in
    await ticks(r, 0, 2);
    expect(asked).toHaveBeenCalledTimes(4);
    const calls = asked.mock.calls as unknown as unknown[][];
    expect(calls.slice(0, 2).map((c) => c[3])).toEqual(
      [undefined, undefined]);
    // the lead is given what went wrong, then what its own write missed
    expect(calls[2]![3]).toHaveLength(2);
    expect(calls[3]![3]).toHaveLength(3);
    const q = (await r.e.records.list<{ seat: string; order?: string;
      kind: string }>("senior-queue")).map((x) => x.value);
    const held = q.filter((x) => x.kind === "click-cap-held");
    expect(held).toHaveLength(1);
    expect(held[0]).toMatchObject({ seat: "account-manager" });
    expect(held[0]!.order).toMatch(/\S/);
    // the Operations Manager has the gate, the finding and both writes
    const om = (await r.e.records.list<{ kind: string; reasons: string[] }>(
      "senior-queue")).map((x) => x.value)
      .find((x) => x.kind === "technical-stop")!;
    expect(om.reasons.join(" ")).toContain("click cap");
    expect(om.reasons.filter((x) => x.startsWith("write "))).toHaveLength(2);
    // it comes back after 10 minutes, then an hour, not before
    const later = async (min: number) => {
      await r.tick(at(1 + min / 60));
      return asked.mock.calls.length;
    };
    expect([await later(9), await later(10), await later(69),
      await later(70), await later(429), await later(430)])
      .toEqual([4, 6, 6, 8, 8, 10]);
  });
  it("is asked again at once when the client has since answered",
    async () => {
      const { r, asked } = world(async () => { throw new Error("no"); });
      let answered = "1";
      (r.e.ports as { clientAnswered?: unknown }).clientAnswered =
        async () => answered;
      await r.pay();
      await ticks(r, 0, 2);
      expect(asked).toHaveBeenCalledTimes(4);
      answered = "2";
      await r.tick(at(1.01));
      expect(asked).toHaveBeenCalledTimes(5);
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
