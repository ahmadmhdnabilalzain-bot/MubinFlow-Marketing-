// A given answer is not replaced by a weaker one, a must's row is one
// for each order and opening, an unmet value said again is the second
// time, and "we have no licence" goes to our team at once (LEDGER 5dq).
import { marketingReadApply, marketingReadLines }
  from "../../../src/marketing";
import { describe, expect, it } from "vitest";
import { marketingClientLine } from "@payroll/contract";
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingMustRows, marketingWaitTold }
  from "../../../src/marketing/services/legal-must-rows";
import { marketingMustRuled }
  from "../../../src/marketing/services/must-rulings";
import { marketingAskAnswer, marketingAsks }
  from "../../../src/marketing";
import { chatRig, CLIENT } from "./intake-chat-kit";

const AT = "2026-12-07T09:00:00.000Z";
type St = MarketingIntakeChatState;
const chat = (floor = {}, order = "o-1") => ({ client: CLIENT, order,
  service: "website", sector: "food-drink", floor, turns: [],
  uploads: [], benchmarks: [] }) as never as St;

/** The client says `words`; the seat records `value` on `field`. */
function turn(st: St, field: string, words: string, value = words) {
  const turns = [...st.turns,
    { from: "agent" as const, text: `About ${field}?`, at: AT },
    { from: "client" as const, text: words, at: AT }];
  const r = marketingFloorOf({ ...st, turns },
    { say: "", floor: [{ field, value }] } as never, AT);
  return { ...st, turns, floor: r.floor, sentBack: r.sentBack,
    ...(r.musts ? { musts: r.musts } : {}) } as St;
}
const held = (value: string) => ({ value, at: AT, said: "0" });

describe("a given answer", () => {
  it.each(["no, keep what I said", "no", "ok", "what do you mean?"])(
    "is not replaced by a put-off the seat records: %s", (words) => {
      let st = chat({ offer: held("Custom cakes") });
      for (let n = 0; n < 2; n += 1) {
        st = turn(st, "offer", words, "later");
        expect(st.floor["offer"]?.value).toBe("Custom cakes");
        expect(st.floor["offer"]?.toRead?.reply).toBe(words);
      }
    });
});

describe("a must's row", () => {
  const rows = async (st: St, store: never) => {
    expect(await marketingMustRows(store, st, AT)).toBe(true);
    return marketingAsks(store, CLIENT);
  };
  const store = async () => (await chatRig([], [])).r.ports.store as never;

  it("is filed for a value a record already holds, said again",
    async () => {
      for (const [field, value] of [["licence", "none"],
        ["logoFiles", "we will send it"]] as const) {
        const st = turn(chat({ [field]: held(value) }), field, value);
        expect(await rows(st, await store())).toHaveLength(1);
      }
    });

  it("is one for each order, and each opening of the line", async () => {
    const s = await store();
    const unheld = (order: string) => turn(turn(chat({}, order),
      "licence", "none"), "licence", "none");
    const first = unheld("o-1");
    const [row] = await rows(first, s);
    expect(await rows(first, s)).toHaveLength(1);
    await marketingAskAnswer(s, CLIENT, row!.id, "settled: DED 4432");
    // the other order's line is not closed by this ruling
    const other = unheld("o-2");
    expect(await rows(other, s)).toHaveLength(1);
    expect((await marketingMustRuled(s, other)).floor["licence"])
      .toBeUndefined();
    // given, taken back, then none: a new row
    let st = turn(chat(), "licence", "none");
    st = turn(st, "licence", "none");
    st = turn(st, "licence", "DED licence 100200");
    // the reader's yes ends that opening
    const read = marketingReadApply(st, marketingReadLines(st).map((l) =>
      ({ field: l.field, whole: true, proven: "yes" as const })));
    if ("error" in read) throw new Error(read.error);
    st = read.state;
    expect(st.musts?.["licence"]?.closed).toBe(true);
    // taken back
    st = { ...st, floor: {} };
    st = turn(st, "licence", "none");
    st = turn(st, "licence", "none");
    // their number renewed the row once, and the take-back opened it anew
    expect(st.musts?.["licence"]?.opening).toBe(2);
    expect(st.musts?.["licence"]?.closed).toBeUndefined();
  });
});

describe("we have no licence", () => {
  it.each(["None.", "We have none yet.", "No, we don't have one.",
    "No licence.", "لا يوجد"])("goes to our team at once: %s", (words) => {
    const st = turn(chat(), "licence", words);
    expect(st.floor["licence"]).toBeUndefined();
    expect(st.musts?.["licence"]?.lack).toBe(true);
    const told = marketingWaitTold(st);
    const lines = told.turns.length - st.turns.length;
    expect(lines).toBe(1);
    expect(marketingWaitTold(told)).toBe(told);
  });

  it.each(["no", "لا", "in process", "applied, not issued",
    "no, I will send it tomorrow"])("is not said by: %s", (words) => {
    expect(turn(chat(), "licence", words).musts?.["licence"])
      .toBeUndefined();
  });

  it("is told in the client's language, before our question", () => {
    const st = turn(chat(), "licence", "ما عندنا رخصة");
    const asked = { ...st, turns: [...st.turns,
      { from: "agent" as const, text: "And your offer?", at: AT }] };
    const told = marketingWaitTold(asked).turns;
    expect(told.at(-1)?.text).toBe("And your offer?");
    // the store gives the English until the group has passed the gate
    expect(told.at(-2)?.text)
      .toBe(marketingClientLine("intake-musts.licence").ar);
  });
});
