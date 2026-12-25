// The owner's rule: an answer, a ruling and a confirmation carry the
// words that agent gave. Code writes none of them for a seat.
import { describe, expect, it } from "vitest";
import {
  marketingTalkJudged, marketingTalkMemory, marketingTalkUp,
  marketingTalkVerdict, marketingTalkMended, type MarketingTalkVerdict,
} from "../../src/marketing/talk-verdict";
import {
  marketingTalkAgain, marketingTalkHanded, marketingTalkOpen,
  type MarketingTalk,
} from "../../src/marketing/talks";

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
  it("takes a blank answer for none", () => {
    const t = marketingTalkVerdict(opened(), { ...v, mended: " " })!;
    expect(kinds(t)).toEqual(["ask"]);
  });
  it("refuses a ruling with no words, asked twice", async () => {
    const shelf = marketingTalkMemory();
    let t = marketingTalkVerdict(answered(), v)!;
    t = { ...t, ruler: "managing-director" };
    let calls = 0;
    await expect(marketingTalkUp(t, { rule: async () => { calls++;
      return " "; }, have: async () => ({ confirmed: true,
        words: "noted" }) }, () => v.at, shelf.put))
      .rejects.toThrow("managing-director gave no words");
    expect(calls).toBe(2);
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

describe("a hand-over is never the answer to a question", () => {
  const open = (over: object = {}) => marketingTalkOpen({ id: "t1",
    client: "c1", channel: "module-review", opener: "quality-reviewer",
    to: "web-developer", question: "Is the lamp ready?", ...over }, v.at);
  const again = (t: MarketingTalk) => {
    const r = marketingTalkAgain(t, "quality-reviewer",
      "Do each or say why not.", v.at);
    if (!r.ok) throw new Error(r.why);
    return r.talk;
  };
  const hand = (t: MarketingTalk) =>
    marketingTalkHanded(t, "A new version was handed over.", v.at);
  it("is refused on a talk opened by a question", () => {
    expect(hand(open()).ok).toBe(false);
    expect(hand(again(open({ answered: "The code." }))).ok).toBe(false);
  });
  it("is refused where no piece was ever handed over", () => {
    const dropped = open({ question: "The guide was dropped.",
      event: "answerer" });
    expect(hand(dropped).ok).toBe(false);
  });
  it("is taken where the talk was opened by a piece handed over", () => {
    const t = again(open({ question: "A build is handed over.",
      event: "opener" }));
    const r = hand(t);
    expect(r.ok && r.talk.state).toBe("answered");
  });
});
