// Ruled "does not stand", the intake brief goes on only once the maker
// says so, the brief has changed and the reviewer passes it.
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingIntakeAsked, marketingIntakeJudged, type MarketingIntakeRuler,
} from "../../../src/marketing";
import { CLIENT, m2aRig } from "./m2a-kit";

const RULER: MarketingIntakeRuler = pointedSeats({
  rule: async () => ({ enough: false, words: "Name the audience." }),
  have: async (who) => ({ confirmed: true, words: `${who} has it.` }),
});
const OLD = { audience: "" };
const NEW = { audience: "Office workers near the shop." };

/** A talk ruled against the brief; then one more turn of the maker. */
async function ruled() {
  const r = await m2aRig();
  const c = { client: CLIENT, order: "ord-1",
    at: "2026-12-26T09:00:00.000Z" };
  const turn = async (brief: object, words: string, enough: boolean) => {
    const a = await marketingIntakeAsked(r.ports.store,
      { ...c, words, work: brief });
    if (a.silent) return false;
    return (await marketingIntakeJudged(r.ports.store, { draft: "{}", ...c,
      enough,
      made: words, work: brief, gaps: enough ? [] : ["no audience"],
      words: enough ? "It names them now." : "No audience." }, RULER))
      .enough;
  };
  for (let n = 1; n <= 4; n += 1) await turn(OLD, `Draft ${n}.`, false);
  return turn;
}

describe("a brief ruled not to stand", () => {
  it("does not go on where nothing changed, run after run", async () => {
    const turn = await ruled();
    expect(await turn(OLD, "Done.", true)).toBe(false);
    expect(await turn(OLD, "Done.", true)).toBe(false);
  });
  it("does not go on where the reviewer says no to the change",
    async () => {
      const turn = await ruled();
      expect(await turn(NEW, "I named them.", false)).toBe(false);
    });
  it("goes on once the change is made, said and passed", async () => {
    const turn = await ruled();
    expect(await turn(NEW, "I named them.", true)).toBe(true);
  });
});
