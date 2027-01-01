// The click cap between the PPC Specialist, who sets it, and the
// Performance Lead, who receives the plan (`click-cap` of
// org/talk-channels.json): no plan reaches the client until the Lead has
// confirmed it in its own words.
import { describe, expect, it, vi } from "vitest";
import { marketingTalkRetry, type MarketingTalk }
  from "@payroll/engine/marketing";
import { probeFaults } from "../../../tools/talk-probes/shape.mjs";
import type { CapAsk } from "../src/ads-ports";
import { at, C, FORM, ORDER, own, rig } from "./ads-kit";
import { pointedCap }
  from "../../../tools/lib/points-testkit.mjs";

const form = { ...FORM, goal: "visits" as const,
  emirates: [...FORM.emirates], platforms: [
    { platform: "youtube" as const, adAccount: null },
    { platform: "meta" as const, adAccount: "act_1" }],
  adBudget: { monthlyAed: 6000, paidTo: "platforms" as const } };
type Said = { yes?: boolean; words: string };
const YES = { yes: true, words: "I accept the cap and why." };
const NO = { yes: false, words: "Too dear for a local bakery." };

function world(seat: (a: CapAsk, n: number) => Said) {
  const r = rig({ form: structuredClone(form),
    writes: ["youtube", "meta"] });
  r.st.linked = [own("youtube"), own("meta")];
  const notes: (string | undefined)[] = [];
  r.ports.bid = vi.fn(async (_c, _o, _l, note) => {
    notes.push(note);
    return { aed: notes.length, why: `reason ${notes.length}` };
  });
  const asks: CapAsk[] = [];
  r.ports.capSeat = pointedCap(async (_c, _o, a) => {
    asks.push(a);
    return seat(a, asks.length);
  });
  const run = async (n = 4, from = 0) => {
    for (let i = from; i < from + n; i += 1) await r.tick(at(i));
  };
  const talks = async () => (await r.records.list<{ talk: MarketingTalk }>(
    "ads-cap-talk")).map((x) => x.value.talk);
  const state = async () => r.records.get<any>("ads-order",
    `${C}/${ORDER}`);
  return { r, asks, notes, run, talks, state };
}
const kinds = (t: MarketingTalk, k: string) =>
  t.turns!.filter((x) => x.kind === k);
/** A stand-in for the door over held talks: the alarm raised, and the
 * talk it hands back once that alarm is answered. */
function doorOf(r: ReturnType<typeof rig>) {
  const raised: string[] = [];
  let words = "";
  r.ports.capDoor = {
    held: async (_c, talk) => (raised.push(talk.id), true),
    released: async (_c, talk) => {
      if (!words) return talk;
      const next = marketingTalkRetry(talk, at(0),
        { by: "account-manager", words });
      words = "";
      return next;
    },
  };
  return { raised, answer: (w: string) => { words = w; } };
}
/** Nothing of a plan: not shown, and no money asked. */
const nothing = async (r: ReturnType<typeof rig>) => {
  expect(r.st.shows).toBe(0);
  expect((await r.msgs()).filter((m) => /AED/.test(m.en))).toEqual([]);
};

describe("the click cap before the plan", () => {
  it("is confirmed by the Lead, then the plan is shown", async () => {
    const w = world(() => YES);
    await w.r.pay();
    await w.run();
    expect(w.asks.map((a) => a.role)).toEqual(["performance-lead"]);
    expect(w.asks[0]!.material).toContain("youtube");
    expect(w.asks[0]!.material).toContain("reason 1");
    expect(w.r.st.shows).toBeGreaterThan(0);
    const [t] = await w.talks();
    expect(t).toMatchObject({ state: "confirmed", channel: "click-cap",
      asker: "performance-lead", to: "ppc-specialist" });
    expect(kinds(t!, "confirm")[0]!.text).toBe(YES.words);
  });

  it("a no hands the words back for a new cap", async () => {
    const w = world((_a, n) => n === 1 ? NO : YES);
    await w.r.pay();
    await w.run();
    expect(w.notes).toEqual([undefined, NO.words]);
    expect(w.asks[1]!.material).toContain("reason 2");
    expect((await w.talks())[0]!.state).toBe("confirmed");
    expect(w.r.st.shows).toBeGreaterThan(0);
  });

  it.each([
    ["no words", { yes: true, words: " " }],
    ["no yes or no", { words: "Looks fine." }],
    ["a call that throws", "throws" as const],
  ])("%s: 3 passes, held with its alarm, then at its wake times",
    async (_n, said) => {
      const w = world(() => {
        if (said === "throws") throw new Error("service down");
        return said;
      });
      const door = doorOf(w.r);
      await w.r.pay();
      await w.run(1);
      expect(w.asks).toHaveLength(1);
      expect(door.raised).toEqual([]);
      await w.run(2, 1);
      expect(w.asks).toHaveLength(3);
      expect(door.raised).toHaveLength(1);
      // the third was at hour 2: then 5 hours on, then every 6
      await w.run(4, 3);
      expect(w.asks).toHaveLength(3);
      await w.run(1, 7);
      expect(w.asks).toHaveLength(4);
      await w.run(5, 8);
      expect(w.asks).toHaveLength(4);
      await w.run(1, 13);
      expect(w.asks).toHaveLength(5);
      expect(w.notes).toHaveLength(1);
      await nothing(w.r);
    });

  it("asks once in passes less than a minute apart", async () => {
    const w = world(() => ({ words: "" }));
    await w.r.pay();
    for (const s of [0, 10, 20, 59]) {
      await w.r.tick(at(s / 3600));
    }
    expect(w.asks).toHaveLength(1);
  });

  it("is opened anew by the answer to its alarm, and shown", async () => {
    let down = true;
    const w = world(() => {
      if (down) throw new Error("service down");
      return YES;
    });
    const door = doorOf(w.r);
    await w.r.pay();
    await w.run(5);
    expect(w.asks).toHaveLength(3);
    await nothing(w.r);
    down = false;
    door.answer("The service is back.");
    // before the next wake time: the answer alone opens it
    await w.run(1, 5);
    expect(w.asks).toHaveLength(4);
    expect((await w.talks())[0]!.state).toBe("confirmed");
    expect(w.r.st.shows).toBeGreaterThan(0);
  });

  it("with no door joined, files the team matter when held", async () => {
    const w = world(() => ({ words: "" }));
    await w.r.pay();
    await w.run(3);
    const filed = (await w.r.records.list<any>("senior-queue"))
      .find((x) => x.key.includes("ads-click-cap"));
    expect(filed?.value.reasons.join()).toContain("not confirmed");
  });

  it("goes to the manager above after three rounds", async () => {
    const w = world((a) => a.role === "performance-lead"
      && !a.material.includes("ruling") ? NO
      : { yes: true, words: "It stands." });
    await w.r.pay();
    await w.run();
    const t = (await w.talks())[0]!;
    expect(kinds(t, "again")).toHaveLength(3);
    // the ruling is never asked without the whole case (5dp)
    const ruling = w.asks.find((a) => a.flag === "stands")!.material;
    for (const part of ["sell more bread", "keep it warm", "reason 3",
      NO.words]) expect(ruling).toContain(part);
    expect(t).toMatchObject({ ruler: "managing-director", stands: true,
      state: "confirmed" });
    expect(w.notes).toHaveLength(3);
    expect(w.r.st.shows).toBeGreaterThan(0);
  });

  it("asks no ruling while the client's words cannot be read", async () => {
    const w = world((a) => a.role === "performance-lead" ? NO : YES);
    const store = w.r.e.host.ports.store;
    const list = store.list.bind(store);
    store.list = (async (c: string, of: string, ...rest: never[]) => {
      if (of === "intake-chat") return { ok: false, message: "down" };
      return (list as any)(c, of, ...rest);
    }) as never;
    await w.r.pay();
    await w.run();
    expect(w.asks.filter((a) => a.flag === "stands")).toEqual([]);
    await nothing(w.r);
  });

  it("a cap ruled not to stand is set once more", async () => {
    const w = world((a) => a.flag === "stands"
      ? { yes: false, words: "Set it lower." }
      : a.role === "performance-lead" && !a.material.includes("ruling")
        ? NO : YES);
    await w.r.pay();
    await w.run();
    expect(w.notes.at(-1)).toBe("Set it lower.");
    // beside the cap that was ruled on, not the first one
    const bid = vi.mocked(w.r.ports.bid!).mock.calls;
    expect(bid.at(-1)![2].bid).toEqual({ aed: 3, why: "reason 3" });
    expect(w.notes).toHaveLength(4);
    expect((await w.talks())[0]!.state).toBe("confirmed");
    expect((await w.state()).plan.platforms[0].bid.why).toBe("reason 4");
  });

  it("a \"stands\" after that is put to the manager as a take-back",
    async () => {
      let rulings = 0, noes = 0;
      const w = world((a) => {
        if (a.flag === "stands") {
          return (rulings += 1) > 1 ? { yes: true, words: "It stands." }
            : { yes: false, words: "Set it lower." };
        }
        if (a.flag === "takeBack") return { yes: false, words: "Lower." };
        if (!a.material.includes("ruling")) {
          return a.role === "performance-lead" ? NO : YES;
        }
        return (noes += 1) === 1 ? { yes: false, words: "How low?" } : YES;
      });
      await w.r.pay();
      await w.run();
      expect(w.asks.filter((a) => a.flag === "takeBack")).toHaveLength(1);
      expect((await w.talks())[0]).toMatchObject({ stands: false });
    });

  it("a question asked again waits for each side's own time",
    async () => {
      const w = world((a) => a.flag === "stands"
        ? { yes: true, words: "It stands." } : NO);
      await w.r.pay();
      await w.run(1);
      const calls = w.asks.length;
      // five hourly passes: each side after 10 and after 50 minutes, then
      // not again for 300
      await w.run(5, 1);
      expect(w.asks).toHaveLength(calls + 4);
      await nothing(w.r);
    });

  it("opens the specialist's paid question when another side's wake "
    + "reaches it", async () => {
    let ruledNow = false;
    const w = world((a) => {
      if (a.flag === "stands") {
        ruledNow = true;
        return { yes: false, words: "Set it lower." };
      }
      return a.flag === "takeBack" ? NO : ruledNow ? { words: "" } : NO;
    });
    let down = true, late = 0;
    vi.mocked(w.r.ports.bid!).mockImplementation(async () => {
      if (ruledNow && down) throw new Error("bidding is down");
      if (ruledNow) late += 1;
      return { aed: 3, why: "reason" };
    });
    await w.r.pay();
    for (let i = 0; i < 3; i += 1) await w.run(1, i).catch(() => undefined);
    down = false;
    await w.run(1, 12).catch(() => undefined);
    expect(late).toBeGreaterThan(0);
  });

  it("goes on from a record that holds the old word", async () => {
    const w = world((_a, n) => n === 1 ? { yes: true, words: " " } : YES);
    await w.r.pay();
    await w.run(1);
    const [was] = await w.r.records.list<object>("ads-cap-talk");
    await w.r.records.put("ads-cap-talk", was!.key,
      { ...was!.value, held: "did not accept the ruling" });
    await w.run(5, 1);
    expect((await w.talks())[0]!.state).toBe("confirmed");
    expect(w.r.st.shows).toBeGreaterThan(0);
  });

  it("a specialist error during a ruling does not hold for good",
    async () => {
      const w = world((a) => a.flag === "stands"
        ? { yes: false, words: "Set it lower." }
        : a.role === "performance-lead" && !a.material.includes("ruling")
          ? NO : YES);
      const bid = w.r.ports.bid!;
      let lost = false;
      w.r.ports.bid = async (c, o, l, note) => {
        if (note === "Set it lower." && !lost) {
          lost = true;
          throw new Error("no answer");
        }
        return bid(c, o, l, note);
      };
      await w.r.pay();
      await w.run(1);
      expect(w.r.st.shows).toBe(0);
      w.r.st.form!.languages = [...w.r.st.form!.languages];
      await w.run(3, 1);
      expect((await w.talks())[0]!.state).toBe("confirmed");
    });

  it("with no seat joined, spends none of the askings", async () => {
    const w = world(() => YES);
    const seat = w.r.ports.capSeat!;
    delete w.r.ports.capSeat;
    await w.r.pay();
    await w.run(4);
    await nothing(w.r);
    w.r.ports.capSeat = seat;
    await w.run(2, 4);
    expect((await w.talks())[0]!.state).toBe("confirmed");
  });

  it("is a new matter for a new budget", async () => {
    const w = world(() => ({ words: "" }));
    await w.r.pay();
    await w.run(3);
    w.r.st.form!.adBudget.monthlyAed = 9000;
    await w.run(1, 3);
    expect(w.asks).toHaveLength(4);
    expect(await w.talks()).toHaveLength(2);
  });

  it("passes the channel's probe", async () => {
    const good = world(() => YES);
    await good.r.pay();
    await good.run(1);
    const bad = world((a) => a.role === "performance-lead"
      && !a.material.includes("ruling") ? NO : YES);
    await bad.r.pay();
    await bad.run(1);
    const held = world(() => ({ words: "" }));
    await held.r.pay();
    await held.run(1);
    const block = (await held.state()).held.plan;
    expect(probeFaults("click-cap", { block,
      confirmed: (await good.talks())[0],
      third: (await bad.talks())[0] })).toEqual([]);
  });
});
