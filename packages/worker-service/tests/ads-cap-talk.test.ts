// The click cap between the PPC Specialist, who sets it, and the
// Performance Lead, who receives the plan (`click-cap` of
// org/talk-channels.json): no plan reaches the client until the Lead has
// confirmed it in its own words.
import { describe, expect, it, vi } from "vitest";
import { marketingTalkDue, type MarketingTalk }
  from "@payroll/engine/marketing";
import { probeFaults } from "../../../tools/talk-probes/shape.mjs";
import type { CapAsk } from "../src/ads-ports";
import { at, C, FORM, ORDER, own, rig } from "./ads-kit";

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
  r.ports.capSeat = async (_c, _o, a) => {
    asks.push(a);
    return seat(a, asks.length);
  };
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
      const by = "account-manager" as const;
      const next = { ...talk, turns: [...talk.turns, { by, kind:
        "event" as const, text: words, at: at(0) }] };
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
  ])("%s: once a pass, 3 in all, then held with its alarm",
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
      await w.run(4, 3);
      expect(w.asks).toHaveLength(3);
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
    expect(t).toMatchObject({ ruler: "managing-director", stands: true,
      state: "confirmed" });
    expect(w.notes).toHaveLength(3);
    expect(w.r.st.shows).toBeGreaterThan(0);
  });

  it("a cap ruled not to stand is set once more", async () => {
    const w = world((a) => a.flag === "stands"
      ? { yes: false, words: "Set it lower." }
      : a.role === "performance-lead" && !a.material.includes("ruling")
        ? NO : YES);
    await w.r.pay();
    await w.run();
    expect(w.notes.at(-1)).toBe("Set it lower.");
    expect(w.notes).toHaveLength(4);
    expect((await w.talks())[0]!.state).toBe("confirmed");
    expect((await w.state()).plan.platforms[0].bid.why).toBe("reason 4");
  });

  /** Ruled not to stand, with a specialist whose figure is `aed(n)`. */
  function ruledDown(aed: (n: number) => number) {
    const w = world((a) => a.flag === "stands"
      ? { yes: false, words: "Set it lower." }
      : a.role === "performance-lead" && !a.material.includes("ruling")
        ? NO : YES);
    let n = 0;
    w.r.ports.bid = vi.fn(async (_c, _o, _l, note) => {
      w.notes.push(note);
      n += 1;
      return { aed: aed(n), why: `reason ${n}` };
    });
    return w;
  }

  it("the same figure after the ruling is asked again, then held",
    async () => {
      // three rounds give 1, 2, 3; from then the figure never moves
      const w = ruledDown((n) => Math.min(n, 3));
      const door = doorOf(w.r);
      await w.r.pay();
      await w.run(1);
      const first = w.notes.length;
      await w.run(8, 1);
      expect(w.notes.length).toBe(first + 2);
      expect(w.notes.at(-1)).toContain("Set it lower.");
      expect(w.notes.at(-1)).toContain("unchanged");
      // raised on every held pass, under the one talk: one alarm
      expect(new Set(door.raised).size).toBe(1);
      expect(w.asks.filter((a) => a.question.includes("pass it")))
        .toEqual([]);
      await nothing(w.r);
    });

  it("a changed figure, passed by the Lead, is the act", async () => {
    const w = ruledDown((n) => (n === 4 ? 3 : n));
    await w.r.pay();
    await w.run(6);
    const t = (await w.talks())[0]!;
    expect(t).toMatchObject({ state: "confirmed", stands: false });
    expect(t.acted).toBeDefined();
    expect(marketingTalkDue(t)).toBe(false);
    const pass = w.asks.find((a) => a.question.includes("pass it"))!;
    expect(pass.role).toBe("performance-lead");
    expect(pass.material).toContain("AED 5");
    expect((await w.state()).plan.platforms[0].bid.aed).toBe(5);
  });

  /** Ruled not to stand; the Lead takes the ruling, then says no to
   * each new cap until `ok(n)` (the n-th new cap it reads). */
  function passing(ok: (n: number) => boolean) {
    let read = 0;
    return world((a) => {
      if (a.flag === "stands") {
        return { yes: false, words: "Set it lower." };
      }
      if (a.question.includes("pass it")) {
        read += 1;
        return ok(read) ? YES : { yes: false, words: `Still ${read}.` };
      }
      return a.role === "performance-lead"
        && !a.material.includes("ruling") ? NO : YES;
    });
  }

  it("a no on the new cap goes back with its reason", async () => {
    const w = passing((n) => n === 3);
    await w.r.pay();
    await w.run(6);
    expect(w.notes.slice(-2).join()).toContain("Still 2.");
    const t = (await w.talks())[0]!;
    expect(t.acted).toBeDefined();
    expect(kinds(t, "ruling")).toHaveLength(1);
    expect(w.r.st.shows).toBeGreaterThan(0);
  });

  it("three noes go to the manager, three more hold it", async () => {
    const w = passing(() => false);
    const door = doorOf(w.r);
    await w.r.pay();
    await w.run(3);
    const calls = [w.asks.length, w.notes.length];
    const t = (await w.talks())[0]!;
    expect(kinds(t, "ruling")).toHaveLength(2);
    expect(w.asks.filter((a) => a.question.includes("pass it")))
      .toHaveLength(6);
    expect(t.acted).toBeUndefined();
    expect(new Set(door.raised).size).toBe(1);
    await w.run(5, 3);
    expect([w.asks.length, w.notes.length]).toEqual(calls);
    await nothing(w.r);
  });

  it("a ruling refused holds the plan and calls no seat again",
    async () => {
      const w = world((a) => a.flag === "stands"
        ? { yes: true, words: "It stands." } : NO);
      await w.r.pay();
      await w.run(1);
      const calls = w.asks.length;
      await w.run(5, 1);
      expect(w.asks).toHaveLength(calls);
      await nothing(w.r);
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
