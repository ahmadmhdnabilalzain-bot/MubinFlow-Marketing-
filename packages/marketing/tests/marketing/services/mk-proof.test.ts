// The proof of part M, scripted, no model and no paid call: a film of
// three shots walked from a signed generation plan through media_make,
// with one redo, one refused over-estimate and one refused unplanned
// asset; the cost of the piece from its attempts.
import { beforeEach, describe, expect, it } from "vitest";
import { marketingMakeRedoCount } from "../../../src/marketing";
import { said } from "./m2a-kit";
import { backing, ask, judge, make, maker, mkRig, reviewer } from "./mk-kit";

describe.each([false, true])("with the store %s", (store) => {
  beforeEach(() => { backing.store = store; });
  describe("part M: a generated film of three shots", () => {
    it("is made from a signed plan, every refusal shown once", async () => {
      const r = await mkRig();
      const h = await maker(r);
      const rv = await reviewer(r);
      const call = async (x: unknown) => ask(await h.call("media_make", x));
      // The unplanned asset and the over-estimate are refused unpaid.
      expect(said(await call(make("surprise", "key-surprise"))))
        .toMatch(/not-in-plan/);
      expect(said(await call(make("voice-one", "key-voice"))))
        .toMatch(/over-estimate/);
      expect(r.media.log).toHaveLength(0);
      // The still: the reviewer refuses the first, the redo is accepted.
      await call(make("still-one", "key-still-1"));
      await rv.call("media_make", judge("still-one", 1, "refuse",
        { note: "The light is cold" }));
      const redo = await call(make("still-one", "key-still-2",
        { redo: { replaces: 1, why: "The light is cold" } }));
      expect(redo.output.attempt).toBe(2);
      await rv.call("media_make", judge("still-one", 2, "accept"));
      // The two shots: the first from the still, the second from words.
      for (const [id, key] of [["shot-one", "key-shot-1"],
        ["shot-two", "key-shot-2"]] as const) {
        expect((await call(make(id, key))).output.usable).toBe(true);
        await rv.call("media_make", judge(id, 1, "accept"));
      }
      expect(r.media.log).toHaveLength(4);
      const rows = await r.attempts.list(r.client, "k1");
      const cost = rows.reduce((n, x) => n + x.cost, 0);
      expect(rows.map((x) => `${x.asset}#${x.attempt}:${x.state}`).sort())
        .toEqual([
        "shot-one#1:accepted", "shot-two#1:accepted",
          "still-one#1:rejected", "still-one#2:accepted"]);
      expect(cost).toBe(40_000 * 2 + 600_000 * 2);
      expect(marketingMakeRedoCount(rows)).toMatchObject({ attempts: 4,
        redone: 1, redoPercent: 25, acceptedFirstTime: 2,
        assetsAccepted: 3 });
      expect(rows.every((x) => x.prompt.length > 0 && x.seed >= 0
        && x.model.length > 0)).toBe(true);
    });
    it("counts the cost and the redoes of the piece from its attempts",
      async () => {
        const r = await mkRig();
        const h = await maker(r);
        const rv = await reviewer(r);
        await h.call("media_make", make("still-one", "key-still-1"));
        await rv.call("media_make", judge("still-one", 1, "refuse",
          { note: "Cold light" }));
        const b = ask(await h.call("media_make", make("still-one",
          "key-still-2", { redo: { replaces: 1, why: "Cold light" } })));
        expect(b.output.redoes).toMatchObject({ attempts: 2, redone: 1,
          redoPercent: 50 });
      });
  });

});
