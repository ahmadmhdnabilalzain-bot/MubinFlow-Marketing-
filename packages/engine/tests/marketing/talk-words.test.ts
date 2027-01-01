// The owner's rule: an answer, a ruling and a confirmation carry the
// words that agent gave. Code writes none of them for a seat.
import { describe, expect, it } from "vitest";
import {
  marketingTalkJudged, marketingTalkMemory, marketingTalkUp,
  marketingTalkVerdict, marketingTalkMended, type MarketingTalkVerdict,
} from "../../src/marketing/talk-verdict";
import { marketingTalkRule } from "../../src/marketing/talks";

const v: MarketingTalkVerdict = { id: "t1", client: "c1",
  channel: "floor-judge", opener: "creative-director",
  answerer: "copywriter", open: "too long", at: "2026-12-25T10:00:00Z" };
const opened = () => marketingTalkVerdict(undefined, v)!;
const answered = () => marketingTalkMended(opened(),
  "I cut it to two lines.", v.at);
const kinds = (t: { turns: { kind: string }[] }) => t.turns.map((x) =>
  x.kind);
const spoken = (t: { turns: { text: string }[] }) => t.turns.map((x) =>
  x.text).join("|");

describe("talk words are the agent's own", () => {
  it("confirms with the opener's words and no others", () => {
    const t = marketingTalkVerdict(answered(), { ...v, open: null,
      words: "Two lines reads well now." })!;
    expect(t.state).toBe("confirmed");
    expect(t.turns.at(-1)!.text).toBe("Two lines reads well now.");
  });
  it("does not confirm a pass that came with no words", () => {
    for (const said of [undefined, "  "]) {
      const t = marketingTalkVerdict(answered(), { ...v, open: null,
        ...(said === undefined ? {} : { words: said }) })!;
      expect(t.state).toBe("answered");
      expect(spoken(t)).not.toContain("settled by my verdict");
    }
  });
  it("files a machine fact as an event that answers nothing", () => {
    const t = marketingTalkVerdict(opened(), { ...v, open: null,
      words: "Good.", event: "attempt 2 was made" })!;
    expect(t.state).toBe("open");
    expect(kinds(t)).toEqual(["ask", "event"]);
  });
  it("takes no ruling made of marks and invisible signs", () => {
    const t = { ...answered(), ruler: "managing-director" as const };
    for (const said of ["...", "\u3164\u115F\u1160",
      "\uFFA0 \u2800\u200B"]) {
      expect(marketingTalkRule(t, "managing-director", said, v.at).ok)
        .toBe(false);
    }
    expect(marketingTalkRule(t, "managing-director", "Do 1.", v.at).ok)
      .toBe(true);
  });
  it("takes a blank answer for none", () => {
    const t = marketingTalkVerdict(opened(), { ...v, mended: " " })!;
    expect(kinds(t)).toEqual(["ask"]);
  });
  it("refuses a ruling with no words, asked three times", async () => {
    const shelf = marketingTalkMemory();
    let t = marketingTalkVerdict(answered(), v)!;
    t = { ...t, ruler: "managing-director" };
    let calls = 0;
    const seats = { rule: async () => { calls++;
      return " "; }, have: async () => ({ confirmed: true,
      words: "noted" }) };
    // one asking a pass, at 0, 10 and 60 minutes; none between them
    for (const [min, asked] of [[0, 1], [9, 1], [10, 2], [60, 3],
      [61, 3]]) {
      const now = new Date(Date.parse(v.at) + min! * 60_000).toISOString();
      await expect(marketingTalkUp((await shelf.get(t.id)) ?? t, seats,
        () => now, shelf.put)).rejects
        .toThrow("managing-director gave no words");
      expect(calls, `${min}`).toBe(asked);
    }
  });
  it("opens with the maker's piece only where the maker spoke", async () => {
    const shelf = marketingTalkMemory();
    expect(await marketingTalkJudged(shelf, { ...v, open: null,
      words: "Good.", event: "the piece, round 1" })).toBeUndefined();
    const t = await marketingTalkJudged(shelf, { ...v, open: null,
      words: "Good.", handed: "Here it is: two lines." });
    expect(t!.state).toBe("confirmed");
    expect(spoken(t!)).toContain("Here it is: two lines.");
  });
});
