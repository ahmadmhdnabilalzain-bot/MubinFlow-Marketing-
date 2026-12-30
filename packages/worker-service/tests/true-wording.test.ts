// What the month's client reads is true: counts name every post bought,
// no line promises approval by silence where silence approves nothing,
// and a yes on a film closes its team item for what it was.
import { describe, expect, it } from "vitest";
import { MIX1, monthRig } from "./social-month-kit";
import { socialLine } from "../src/social-order-lines";

describe("a count of posts in a line", () => {
  it.each([[1, "one of your posts was"], [2, "2 of your posts were"],
    [11, "11 of your posts were"]])("%s reads right", (count, words) => {
    expect(socialLine("month-silence", { count, hours: 48 }).en)
      .toContain(words);
  });
});

describe("the late line of a month with videos", () => {
  it("counts every post bought, not only those with no script",
    async () => {
      const r = monthRig({ mix: MIX1, firstDay: "2026-12-30", plan: true,
        held: (p) => p.id === "p3" ? ["it promises delivery"] : [] });
      await r.tick();
      r.hours(25); await r.tick();
      const all = (await r.state())!.pieces.length;
      const m = (await r.msgs()).find((x) => x.key.endsWith("month/late"))!;
      expect(m.en).toMatch(new RegExp(`of ${all} posts are ready`));
    });
});
