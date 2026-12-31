// A must is the thing itself (LEDGER 5dq): saying it again or agreeing
// never keeps it. The second time the line stays open and our team gets
// one row; the client's file, value or our ruling closes it.
import { describe, expect, it } from "vitest";
import { marketingAskAnswer, marketingAsks } from "../../../src/marketing";
import { marketingListMissing }
  from "../../../src/marketing/services/list-missing";
import {
  BRAND_NONE, BRIEF, chatRig, CLIENT, GUARD, NEW_FLOOR, READBACK,
} from "./intake-chat-kit";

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
  "قيد الإصدار", "no", "none", "We have none.",
  "applied, application 5567", "طلب 5567 قيد الإصدار"];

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
  it("closes on the account manager's ruling, kept on the record",
    async () => {
      const say = await chat("licence", "in process",
        only("licence", "in process"), { say: "Thank you." } as
          ReturnType<typeof only>);
      await say("in process");
      const [row] = await say.rows();
      const door = async () => (await marketingListMissing(say.store,
        CLIENT, "website")).join(" | ");
      expect(await door()).toContain("trade licence");
      expect(await marketingAskAnswer(say.store, CLIENT, row!.id,
        "Applied, we take it.")).toBe(true);
      expect(await door()).not.toContain("trade licence");
      const st = await say("Any news?");
      expect(st.floor["licence"]?.value).toBe("in process");
      expect(st.musts?.["licence"]?.ruling).toMatchObject({ row: row!.id,
        by: "account-manager" });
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
