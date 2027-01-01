// The click cap's held row and talk id: the reason goes whole (5dp),
// and two orders never share a talk, however long their ids are.
import { TEAM_QUEUE } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { marketingModelNow } from "@payroll/contract/ruling";
import { capTalkId, confirmCaps } from "../src/ads-cap-talk";

import { C, ORDER, rig, at } from "./ads-kit";
import { pointedCap }
  from "../../../tools/lib/points-testkit.mjs";

const LONG = "the seat's service is down, ".repeat(20);

describe("the click cap's held row", () => {
  it("says the whole reason", async () => {
    const r = rig();
    const state = { bids: { youtube: { key: "k", mark: "", tries: 1 } } };
    const pass = (h: number) => confirmCaps({ client: C, order: ORDER,
      at: at(h), s: state, e: r.e, p: { capSeat: async () => {
        if (h === 2) throw new Error(LONG);
        throw new Error("down");
      } } } as never, { id: "p", platforms: [{ platform: "youtube",
      dailyAed: 19, days: 30, bid: { aed: 1, why: "local" } }] } as never);
    for (const h of [0, 1, 2]) await expect(pass(h)).rejects.toThrow();
    const e = r.e as never as { records: { get<T>(c: string, k: string):
      Promise<T> } };
    const m = await e.records.get<{ reasons: string[] }>(TEAM_QUEUE,
      `${C}/${ORDER}/ads-click-cap/held`);
    expect(m.reasons[0]).toContain(LONG.trim());
  });
});

describe("the click cap talk's id", () => {
  it("keeps a short order's id readable", () => {
    expect(capTalkId("o1", "abc")).toBe("o1/click-cap/abc");
  });
  it("differs for two long orders that end alike", () => {
    const tail = "x".repeat(97);
    const a = capTalkId(`aa${tail}`, "0123456789ab");
    const b = capTalkId(`bb${tail}`, "0123456789ab");
    expect(a).not.toBe(b);
    expect(a.length).toBeLessThanOrEqual(120);
  });
});

describe("the manager's ruling on a click cap", () => {
  it("is asked on the ruling model, and no other asking is", async () => {
    const r = rig();
    const on: [string, boolean][] = [];
    const capSeat = pointedCap(async (_c: string, _o: string,
      a: { flag: string; question: string }) => {
      on.push([a.flag, marketingModelNow("seat") !== "seat"]);
      return { yes: a.flag === "stands"
        || a.question.startsWith("The manager"),
      // a ruling is not a side's own words said back
      words: a.flag === "stands" ? "It stands: go on." : "So be it." };
    });
    await confirmCaps({ client: C, order: ORDER, at: at(1), e: r.e,
      cfg: { form: { goal: "visits", emirates: [], languages: ["en"] } },
      s: { bids: { youtube: { key: "k", mark: "", tries: 1 } } },
      p: { capSeat, bid: async () => ({ aed: 1, why: "local" }) } } as never,
    { id: "p", platforms: [{ platform: "youtube", dailyAed: 19, days: 30,
      bid: { aed: 1, why: "local" } }] } as never);
    expect(on.filter(([f]) => f === "stands")).toEqual([["stands", true]]);
    expect(on.filter(([f, ruled]) => f !== "stands" && ruled)).toEqual([]);
  });
});
