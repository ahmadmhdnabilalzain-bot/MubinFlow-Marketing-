// A must is the thing itself (LEDGER 5dq): saying it again or agreeing
// never keeps it. The second time the line stays open and our team gets
// one row; the client's file, value or our ruling closes it.
import { describe, expect, it } from "vitest";
import { marketingAskAnswer, marketingAsks } from "../../../src/marketing";
import { marketingChatKey, marketingClientLine }
  from "@payroll/contract";
import { marketingMustRows }
  from "../../../src/marketing/services/legal-must-rows";
import { marketingMustRuled }
  from "../../../src/marketing/services/must-rulings";
import { marketingListMissing }
  from "../../../src/marketing/services/list-missing";
import {
  BRAND_NONE, BRIEF, chatRig, CLIENT, GUARD, NEW_FLOOR, READBACK,
} from "./intake-chat-kit";

const AT = "2026-12-07T09:00:00.000Z";
const base = { say: `Noted. ${READBACK}`, brief: BRIEF,
  brandSource: BRAND_NONE, ...GUARD };
const only = (field: string, value: string) =>
  ({ ...base, floor: [{ field, value }] });
const rest = (field: string, say: string) => ({ ...base, say,
  asksBack: field, floor: NEW_FLOOR.filter((f) => f.field !== field) });

/** The chat after `words` were sent once; each call says more. */
async function chat(field: string, words: string,
  ...more: ReturnType<typeof only>[]) {
  const script = [{ say: "Tell me." } as ReturnType<typeof only>,
    only(field, words), rest(field, "Which is it, exactly?"), ...more,
    { say: "We will look at it with you." } as ReturnType<typeof only>];
  const h = await chatRig(script.map((t) => () => t), []);
  await h.chat.start({ client: CLIENT, order: "o-1",
    service: "website" });
  await h.chat.reply(CLIENT, words);
  return Object.assign(async (said: string) => {
    const r = await h.chat.plain(CLIENT, said);
    if (!r.ok) throw new Error(r.message);
    return r.state;
  }, { rows: async () => (await marketingAsks(h.r.ports.store, CLIENT))
    .filter((a) => a.words.includes(field)),
    notices: () => h.seen.map((x: any) => x.notice ?? ""),
    store: h.r.ports.store });
}

const UNHELD = ["applied, still being processed", "in process",
  "قيد الإصدار", "no", "applied, application 5567",
  "طلب 5567 قيد الإصدار"];

describe("a licence the sector requires", () => {
  it.each(UNHELD)("is not kept by saying it again: %s", async (v) => {
    const say = await chat("licence", v, only("licence", v));
    const st = await say(v);
    expect(st.floor["licence"]).toBeUndefined();
    const [row, ...more] = await say.rows();
    expect(more).toEqual([]);
    expect(row!.words).toContain(v);
    expect(row!.words).toContain("Which is it, exactly?");
    expect(say.notices().filter((n) => n.includes("look at it with them")))
      .toHaveLength(1);
  });
  it.each(["none", "We have none."])("goes to our team at once: %s",
    async (v) => {
      const say = await chat("licence", v, only("licence", v));
      const st = await say(v);
      expect(st.floor["licence"]).toBeUndefined();
      const [row, ...more] = await say.rows();
      expect(more).toEqual([]);
      expect(row!.words).toContain(v);
      expect(say.notices().filter((n) => n.includes("do not ask it again")))
        .toHaveLength(1);
      expect(st.turns.filter((x) => x.text.includes("We still need your "
        + "trade licence"))).toHaveLength(1);
    });
  it.each(["ok", "yes", "نعم"])("is not kept by a %s", async (yes) => {
    const say = await chat("licence", "in process",
      only("licence", yes));
    expect((await say(yes)).floor["licence"]).toBeUndefined();
    expect(await say.rows()).toHaveLength(1);
  });
  it("closes on their number, and the row with it", async () => {
    const say = await chat("licence", "in process",
      only("licence", "in process"), only("licence", "DED 4432"));
    await say("in process");
    const st = await say("It is DED 4432");
    expect(st.floor["licence"]?.value).toBe("DED 4432");
    expect(await say.rows()).toEqual([]);
  });
});

/** The chat at the row of an unheld licence, and the team's answer. */
async function ruled(answer: string, words = "in process") {
  const say = await chat("licence", words, only("licence", words),
    { say: "Thank you." } as ReturnType<typeof only>);
  await say(words);
  const [row] = await say.rows();
  expect(row!.words).toContain('"settled: ');
  expect(await marketingAskAnswer(say.store, CLIENT, row!.id, answer))
    .toBe(true);
  const door = async () => (await marketingListMissing(say.store,
    CLIENT, "website")).join(" | ");
  const last = async () => {
    const r = await say.store.get(CLIENT, "intake-chat",
      marketingChatKey(CLIENT, "website"));
    if (!r.ok) throw new Error(r.message);
    return r.record.turns.at(-1)!;
  };
  return { say, row: row!, door, last };
}

describe("the account manager's ruling on a must's row", () => {
  it("closes the line only as settled, on the value it names",
    async () => {
      const { say, row, door } = await ruled("settled: DED 4432");
      expect(await door()).not.toContain("trade licence");
      const st = await say("Any news?");
      expect(st.floor["licence"]?.value).toBe("DED 4432");
      expect(st.musts?.["licence"]?.ruling).toMatchObject({ row: row.id,
        by: "account-manager" });
    });
  it.each(["not settled", "Applied, we take it.", "no", "ok", "settled:",
    "not settled: they have applied"])(
    "leaves it open and tells the client: %s", async (answer) => {
      const { say, door, last } = await ruled(answer);
      expect(await door()).toContain("trade licence");
      expect(await last()).toMatchObject({ from: "agent" });
      expect((await last()).text).toContain("We still need");
      expect((await last()).text).toContain("Which is it, exactly?");
      const st = await say("Any news?");
      expect(st.floor["licence"]).toBeUndefined();
      expect(st.musts?.["licence"]?.ruling).toBeUndefined();
    });
  // the store gives the English until the group has passed the gate
  it("tells a client who writes Arabic the store's Arabic line", async () => {
    const { last } = await ruled("not settled", "قيد الإصدار");
    expect((await last()).text).toContain(
      marketingClientLine("intake-musts.still", { question: "" }).ar);
  });
  it("never gives a client's consent", async () => {
    const h = await chatRig([], []);
    const store = h.r.ports.store;
    const st: any = { client: CLIENT, order: "o-1", service: "website",
      floor: {}, turns: [], musts: { proofRights: { words: "no",
        question: "May we show their names?", said: "1" } } };
    expect(await marketingMustRows(store, st, AT)).toBe(true);
    const [row] = await marketingAsks(store, CLIENT);
    expect(row!.words).not.toContain('"settled: ');
    expect(row!.words).toContain("their own yes");
    await marketingAskAnswer(store, CLIENT, row!.id, "settled: yes");
    const after = await marketingMustRuled(store, st);
    expect(after.floor["proofRights"]).toBeUndefined();
    expect(after.musts?.["proofRights"]?.ruling).toBeUndefined();
  });
});

describe("logo files we wait for", () => {
  it("are not closed by a turn that types our approval's words",
    async () => {
      const v = "our logo, which you approved";
      const say = await chat("logoFiles", v, only("logoFiles", v));
      expect((await say(v)).floor["logoFiles"]).toBeUndefined();
    });
  it.each(["we haven't got one", "ماكو", "mafi logo", "not yet", "later",
    "I'll send it later", "it is on our van"])(
    "are never words, not the first time either: %s", async (v) => {
    const say = await chat("logoFiles", v, only("logoFiles", v));
    expect((await say(v)).floor["logoFiles"]).toBeUndefined();
    expect(await say.rows()).toHaveLength(1);
  });
});
