// A floor judge's refusal: the judge's own sentence is the speech; the
// scores and file names the code measured stand in an event.
import { describe, expect, it } from "vitest";
import {
  marketingTalkVerdict, marketingTalkWaits, type MarketingTalkVerdict,
} from "../../src/marketing";

const v: MarketingTalkVerdict = { id: "t1", client: "acme",
  channel: "floor-judge", opener: "creative-director",
  answerer: "copywriter", at: "2026-12-26T09:00:00.000Z",
  open: "The type is weak.", found: "typography 3 under 4" };
const lines = (t: { turns: { kind: string; text: string }[] }) =>
  t.turns.map((x) => [x.kind, x.text]);

describe("a floor judge's refusal", () => {
  it("opens with the judge's sentence, then the findings", () => {
    expect(lines(marketingTalkVerdict(undefined, v)!)).toEqual([
      ["ask", v.open], ["event", v.found]]);
  });
  it("answers a handed piece the same way", () => {
    const t = marketingTalkVerdict(undefined,
      { ...v, handed: "I set it in one weight." })!;
    expect(t.turns.map((x) => x.kind))
      .toEqual(["event", "answer", "again", "event"]);
    expect(t.turns[2]!.text).toBe(v.open);
  });
  it("files only the event where the judge gave no sentence", () => {
    const t = marketingTalkVerdict(undefined, { ...v, open: "" })!;
    expect(lines(t)).toEqual([["event", v.found]]);
    expect(marketingTalkWaits(t)).toEqual([v.answerer]);
    const h = marketingTalkVerdict(undefined,
      { ...v, open: "", handed: "Done." })!;
    expect(h.turns.map((x) => x.kind))
      .toEqual(["event", "answer", "event"]);
    expect(marketingTalkWaits(h)).toEqual([v.opener]);
  });
});
