// LEDGER 5dq, 4gk: a logo line nobody asked a file about; "we have none"
// to a permit; a licence the till cannot take; how phones type "none";
// and the rows an earlier road left, once the thing is given.
import { describe, expect, it } from "vitest";
import { marketingChatKey, marketingPeriodFrom, marketingPeriodKey,
  type MarketingIntakeChatState } from "@payroll/contract";
import { marketingAskAnswer, marketingAsks, marketingIntakeOpen,
  marketingListMissing, marketingReadApply, marketingReadLines,
  marketingStandingPrint }
  from "../../../src/marketing";
import { marketingAskRowKey }
  from "../../../src/marketing/services/asked-row";
import { marketingKeyedId }
  from "../../../src/marketing/services/common";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { readWhole } from "./list-kit";
import { marketingMustRows }
  from "../../../src/marketing/services/legal-must-rows";
import { chatRig, CLIENT } from "./intake-chat-kit";

const AT = "2026-12-07T09:00:00.000Z";
type St = MarketingIntakeChatState;
const chat = (over: Record<string, unknown> = {}) => ({ client: CLIENT,
  order: "o-1", service: "website", sector: "food-drink", floor: {},
  turns: [], uploads: [], benchmarks: [], brief: {}, briefVersion: 1,
  status: "open", scenario: "new", study: null, ready: false,
  startedAt: AT, ...over }) as never as St;
const store = async () => (await chatRig([], [])).r.ports.store;

function turn(st: St, field: string, words: string) {
  const turns = [...st.turns,
    { from: "agent" as const, text: `About ${field}?`, at: AT },
    { from: "client" as const, text: words, at: AT }];
  const r = marketingFloorOf({ ...st, turns }, { say: "",
    floor: [{ field, value: words }] } as never, AT);
  return { ...st, turns, floor: r.floor, sentBack: r.sentBack,
    ...(r.musts ? { musts: r.musts } : {}),
    ...(r.askedLogo ? { askedLogo: r.askedLogo } : {}) } as St;
}
/** The seat asks a held line back, and resends what it held. */
function askedBack(st: St, words: string) {
  const turns = [...st.turns,
    { from: "agent" as const, text: 'You said "later"?', at: AT },
    { from: "client" as const, text: words, at: AT }];
  const asked = { ...st, turns,
    askedBack: { field: "logoFiles", turn: st.turns.length } };
  const r = marketingFloorOf(asked, { say: "", asksBack: "logoFiles",
    floor: [{ field: "logoFiles", value: "later" }] } as never, AT);
  return { ...asked, floor: r.floor, sentBack: r.sentBack } as St;
}
const notWhole = (st: St) => marketingReadApply(st,
  marketingReadLines(st).map((l) => ({ field: l.field, whole: false,
    missing: "cannot tell" })));

describe("a logo line with no file anyone was asked about", () => {
  it.each([["logo-identity", "ok"],
    ["search-optimisation", "what do you mean?"]])(
    "%s: later, then %s, is read without a fault", (service, then) => {
      const st = askedBack(turn(chat({ service }), "logoFiles",
        "later"), then);
      expect(() => notWhole(st)).not.toThrow();
      const r = notWhole(st);
      expect("state" in r && r.state.askedLogo).toBeFalsy();
    });
});

const rowsOf = async (s: Awaited<ReturnType<typeof store>>) =>
  (await marketingAsks(s, CLIENT)).filter((r) => /permit/.test(r.words));

describe("\"we have none\" to the permit question", () => {
  it.each(["We have none", "no", "We don’t have one", "لا يوجد",
    "No permit.", "not applicable", "we don't need one"])(
    "%s closes the line and tells our team once", async (words) => {
      const s = await store();
      let st = turn(chat(), "permits", words);
      expect(st.floor["permits"]?.value).toBe(words);
      expect(marketingIntakeOpen(st)).not.toContain("permits");
      await marketingMustRows(s, st, AT);
      st = turn(st, "permits", words);
      await marketingMustRows(s, st, AT);
      const rows = await rowsOf(s);
      expect(rows).toHaveLength(1);
      expect(rows[0]!.words).toContain(JSON.stringify(words));
      expect(rows[0]!.words).toContain("subject needs one");
    });
  it("tells our team nothing when the answer has a number", async () => {
    const s = await store();
    const st = turn(chat(), "permits", "DM food permit 22, ends 2027");
    await marketingMustRows(s, st, AT);
    expect(await rowsOf(s)).toEqual([]);
  });
  it("closes on the team's answer and is not opened again", async () => {
    const s = await store();
    const st = turn(chat(), "permits", "We have none");
    await marketingMustRows(s, st, AT);
    const [row] = await rowsOf(s);
    expect(await marketingAskAnswer(s, CLIENT, row!.id, "None needed"))
      .toBe(true);
    await marketingMustRows(s, st, AT);
    const now = await s.get(CLIENT, "task", row!.id);
    expect(now.ok && now.record.state).not.toBe("waiting-for-person");
  });
  it("closes on the permit itself", async () => {
    const s = await store();
    let st = turn(chat(), "permits", "We have none");
    await marketingMustRows(s, st, AT);
    const [row] = await rowsOf(s);
    st = turn(st, "permits", "DM food permit 22, ours, ends 2027");
    // the row closes on the gate's verdict, not on the digits alone
    await marketingMustRows(s, st, AT);
    const open = await s.get(CLIENT, "task", row!.id);
    expect(open.ok && open.record.state).toBe("waiting-for-person");
    st = { ...st, review: { enough: true, gaps: [], later: [],
      by: "account-manager", briefVersion: 0, scenario: "new", at: AT,
      whole: [], print: marketingStandingPrint(st) } };
    await marketingMustRows(s, st, AT);
    const now = await s.get(CLIENT, "task", row!.id);
    expect(now.ok && now.record.state).toBe("done");
  });
});

describe("a licence already confirmed as none, not yet paid", () => {
  const missing = async (sector: string, value: string) => {
    const s = await store();
    const st = chat({ sector, status: "confirmed", confirmedAt: AT,
      floor: { licence: { value, at: AT, said: "0" } },
      turns: [{ from: "client", text: value, at: AT }] });
    expect(await s.create(CLIENT, "intake-chat", st))
      .toMatchObject({ ok: true });
    expect(marketingChatKey(CLIENT, "website")).toBeTruthy();
    return marketingListMissing(s, CLIENT, "website", "o-1");
  };
  it("shuts the door where the sector needs it", async () => {
    expect(await missing("food-drink", "We have none."))
      .toContain("The trade licence");
  });
  it.each([["food-drink", "DED 4432, expires 2027"],
    ["retail", "We have none."]])("not for %s: %s", async (sector, v) => {
    expect(await missing(sector, v)).not.toContain("The trade licence");
  });
});

describe("none, as people type it", () => {
  it.each(["I don't have a licence", "I have none",
    "we don’t have one", "we've none", "I’ve none",
    "we donʼt have one"])("%s goes to our team at once", (words) => {
    const st = turn(chat(), "licence", words);
    expect(st.musts?.["licence"]).toMatchObject({ lack: true });
  });
});

describe("rows the earlier road left, keyed by client and line", () => {
  const old = async (s: Awaited<ReturnType<typeof store>>, line: string) => {
    const id = marketingKeyedId("legal-lack", CLIENT, line);
    expect(await s.create(CLIENT, "task", { id, client: CLIENT,
      agent: "account-manager", artifact: "escalation", step: "start",
      version: 1, key: marketingAskRowKey("legal", id), builtFrom: [],
      period: marketingPeriodKey(marketingPeriodFrom("2026-12-07", 30)!),
      state: "waiting-for-person", createdAt: AT,
      todo: `the client has no ${line}` })).toMatchObject({ ok: true });
    return async () => {
      const r = await s.get(CLIENT, "task", id);
      return r.ok && r.record.state;
    };
  };
  it("close once the licence and the permit are given", async () => {
    const s = await store();
    const licence = await old(s, "licence");
    const permits = await old(s, "permits");
    let st = turn(chat(), "licence", "We have none");
    st = turn(st, "permits", "We have none");
    await marketingMustRows(s, st, AT);
    expect([await licence(), await permits()])
      .toEqual(["waiting-for-person", "waiting-for-person"]);
    st = turn(st, "licence", "DED licence 4432, ends 2027");
    st = turn(st, "permits", "DM food permit 22, ours, ends 2027");
    // the licence row waits for the reader's yes
    readWhole(st);
    await marketingMustRows(s, st, AT);
    expect([await licence(), await permits()]).toEqual(["done", "done"]);
  });
});
