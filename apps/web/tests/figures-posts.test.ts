// A post card tells one story: the lead figure and the compare line
// come from the same reading (the one the judgement was made on).
import { describe, expect, it } from "vitest";
import { leadMark, type MarkView } from "../src/client/figures";
import { judgements, postRecords } from "../scripts/figures-data";

const today = new Date().toISOString().slice(0, 10);

describe("a post card's lead figure", () => {
  it("is the reading the judgement was made on, for every demo post", () => {
    const recs = postRecords(today) as { post: string; mark: MarkView["mark"];
      state: "read"; figures: Record<string, number> }[];
    const js = judgements();
    expect(js.length).toBe(11);
    for (const j of js) {
      const marks = recs.filter((r) => r.post === j.post).map((r) => ({
        mark: r.mark, state: r.state, figures: r.figures }));
      const lead = leadMark(marks, { actual: j.actual,
        measure: j.measure });
      expect(lead?.figures[j.measure], j.post).toBe(j.actual);
    }
  });
  it("falls back to the 72 hour reading, then the latest", () => {
    const m = (mark: MarkView["mark"], reach: number): MarkView => ({
      mark, state: "read", figures: { reach } });
    const marks = [m("24h", 100), m("72h", 200), m("7d", 300)];
    expect(leadMark(marks, { actual: 999, measure: "reach" })?.mark)
      .toBe("72h");
    expect(leadMark(marks)?.mark).toBe("7d");
  });
});
