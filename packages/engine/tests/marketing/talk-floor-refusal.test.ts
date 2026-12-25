// A floor judge's refusal: the judge's own sentence is the speech; the
// scores and file names the code measured stand in an event.
import { describe, expect, it } from "vitest";
import {
  marketingTalkMended, marketingTalkVerdict, type MarketingTalkVerdict,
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
  it("stops loudly on a refusal with no sentence, first or later", () => {
    const silent = { ...v, open: "" };
    const why = "talk t1: creative-director gave no words";
    expect(() => marketingTalkVerdict(undefined, silent)).toThrow(why);
    expect(() => marketingTalkVerdict(undefined,
      { ...silent, handed: "Done." })).toThrow(why);
    const open = marketingTalkVerdict(undefined, v)!;
    const answered = marketingTalkMended(open, "I mended it.", v.at);
    expect(() => marketingTalkVerdict(answered, silent)).toThrow(why);
    expect(() => marketingTalkVerdict(open, silent)).toThrow(why);
  });
});
