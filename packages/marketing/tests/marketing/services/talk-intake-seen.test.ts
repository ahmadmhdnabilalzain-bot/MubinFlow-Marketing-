// The manager who rules on a draft brief sees it, named as unsigned,
// beside the client's own words.
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingIntakeAsked, marketingIntakeJudged,
  type MarketingIntakeRuler,
} from "../../../src/marketing";
import { CLIENT, m2aRig } from "./m2a-kit";

describe("the manager who rules on a draft brief", () => {
  it("sees the draft, not signed, and the client's words", async () => {
    const r = await m2aRig();
    const shown: unknown[] = [];
    const ruler: MarketingIntakeRuler = pointedSeats({
      rule: async (_t, seen) => {
        shown.push(seen);
        return { enough: true, words: "Go on as it is." };
      },
      have: async (who) => ({ confirmed: true, words: `${who} has it.` }),
    });
    for (let n = 1; n <= 4; n += 1) {
      const c = { client: CLIENT, order: "ord-1",
        at: "2026-12-26T09:00:00.000Z" };
      await marketingIntakeAsked(r.ports.store, { work: 1, ...c,
        words: `v${n}` });
      await marketingIntakeJudged(r.ports.store, { work: 1, ...c, enough: false,
        words: "Still no audience.", gaps: ["no audience is named"],
        draft: "THE DRAFT", form: ["They typed: families"],
        said: [{ from: "client", text: "we sell to families",
          at: c.at }] }, ruler);
    }
    expect(shown).toEqual([{ brief: "No brief stands yet: the client's "
      + "chat is the source. The list as filled so far: THE DRAFT",
      client: "The form, as the client filled it:\nThey typed: families\n"
        + "The chat, whole, in order, each turn with who said it:\n"
        + "2026-12-26, Client: we sell to families\n"
        + "What stands now: 2026-12-26, Client: we sell to families",
      work: "THE DRAFT" }]);
  });
});

describe("the manager who says nothing on a draft brief", () => {
  it("fails no run: the brief is not enough, and the talk waits", async () => {
    const r = await m2aRig();
    const ruler: MarketingIntakeRuler = pointedSeats({
      rule: async () => ({ enough: false, words: "" }),
      have: async (who) => ({ confirmed: true, words: `${who} has it.` }),
    });
    const out = [];
    for (let n = 1; n <= 4; n += 1) {
      const c = { client: CLIENT, order: "ord-1",
        at: "2026-12-26T09:00:00.000Z" };
      await marketingIntakeAsked(r.ports.store, { work: 1, ...c,
        words: `v${n}` });
      out.push(await marketingIntakeJudged(r.ports.store, { work: 1, ...c,
        enough: false, words: "Still no audience.",
        gaps: ["no audience is named"], draft: "THE DRAFT" }, ruler));
    }
    expect(out.map((x) => x.enough)).toEqual([false, false, false, false]);
    expect(out.at(-1)!.held).toMatch(/\S/);
  });
});
