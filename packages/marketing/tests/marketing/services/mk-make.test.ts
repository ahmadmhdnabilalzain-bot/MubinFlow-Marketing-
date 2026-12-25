import { beforeEach, describe, expect, it } from "vitest";
import { said } from "./m2a-kit";
import { backing, ask, judge, make, maker, mkRig, reviewer } from "./mk-kit";

describe.each([false, true])("with the store %s", (store) => {
  beforeEach(() => { backing.store = store; });
  describe("media_make: making", () => {
    it("makes a still, keeps the attempt and has the viewer look",
      async () => {
        const r = await mkRig();
        const a = ask(await (await maker(r)).call("media_make",
          make("still-one", "key-still-1")));
        expect(a.ok).toBe(true);
        expect(a.output).toMatchObject({ asset: "still-one", attempt: 1,
          seed: 7, cost: 40_000, looked: "usable", usable: true,
          replayed: false, state: "made" });
        expect(a.output.file).toMatch(/media/);
        expect(JSON.stringify(a.output)).not.toMatch(/google|nano|banana/i);
        expect(r.media.log).toHaveLength(1);
      });
    it("acts once for one key: a retry spends nothing", async () => {
      const r = await mkRig();
      const h = await maker(r);
      await h.call("media_make", make("still-one", "key-still-1"));
      const b = ask(await h.call("media_make",
        make("still-one", "key-still-1")));
      expect(b.output.replayed).toBe(true);
      expect(r.media.log).toHaveLength(1);
      expect(said(ask(await h.call("media_make",
        make("shot-one", "key-still-1"))))).toMatch(/^key-used/);
    });
    it("is the maker's, in the task of the piece, to make", async () => {
      const r = await mkRig();
      const own = await maker(r);
      expect(said(ask(await own.call("media_make",
        make("still-one", "key-still-1"))))).not.toMatch(/not-your-task/);
      for (const who of ["graphic-designer", "quality-reviewer",
        "film-editor"]) {
        const h = await r.run(who);
        expect(said(ask(await h.call("media_make",
          make("still-one", "key-still-1"))))).toMatch(/^not-your-task/);
      }
      const other = await r.run("generation-specialist",
        "generation-plan", "k2");
      expect(said(ask(await other.call("media_make",
        make("still-one", "key-still-1"))))).toMatch(/^not-your-task/);
      expect(r.media.log).toHaveLength(1); // the specialist's, only
    });
    it("refuses a plan that is not signed, or not there", async () => {
      for (const plan of ["in-review", "none"] as const) {
        const r = await mkRig({ plan });
        const a = ask(await (await maker(r)).call("media_make",
          make("still-one", "key-still-1")));
        expect(said(a)).toMatch(/^plan-refused/);
        expect(r.media.log).toHaveLength(0);
      }
    });
    it("refuses an asset the plan does not name, before any request",
      async () => {
        const r = await mkRig();
        const a = ask(await (await maker(r)).call("media_make",
          make("surprise", "key-surprise")));
        expect(said(a)).toMatch(/^plan-refused: not-in-plan/);
        expect(r.media.log).toHaveLength(0);
      });
    it("refuses film and says where films are made", async () => {
      const r = await mkRig();
      const h = await maker(r);
      for (const id of ["shot-one", "shot-two"]) {
        expect(said(ask(await h.call("media_make",
          make(id, `key-${id}`))))).toMatch(
          /^plan-refused: a film is made in the film flow/);
      }
      expect(r.media.log).toHaveLength(0);
    });
    it("refuses a cost over the asset's estimate before any request",
      async () => {
        const r = await mkRig();
        const a = ask(await (await maker(r)).call("media_make",
          make("voice-one", "key-voice")));
        expect(said(a)).toMatch(/over-estimate/);
        expect(r.media.log).toHaveLength(0);
      });
    it("refuses a first attempt whose prompt differs from the plan",
      async () => {
        const r = await mkRig();
        const a = ask(await (await maker(r)).call("media_make",
          make("still-one", "key-still-1", { promptData: "Another" })));
        expect(said(a)).toMatch(/^plan-refused/);
        expect(r.media.log).toHaveLength(0);
      });
    it("answers not connected, naming the adapter, with no key",
      async () => {
        const r = await mkRig({ notConnected: ["fal"] });
        const a = ask(await (await maker(r)).call("media_make",
          make("still-one", "key-still-1")));
        expect(said(a)).toMatch(/^not-connected: the adapter "fal"/);
        expect(r.media.log).toHaveLength(0);
      });
  });

  describe("media_make: redoes and judgement", () => {
    it("needs a named attempt and a reason for a redo, and counts it",
      async () => {
        const r = await mkRig();
        const h = await maker(r);
        const rv = await reviewer(r);
        await h.call("media_make", make("still-one", "key-still-1"));
        expect(said(ask(await h.call("media_make",
          make("still-one", "key-still-2"))))).toMatch(/^redo-refused/);
        expect(said(ask(await h.call("media_make", make("still-one",
          "key-still-2", { words: "I mended the light.",
          redo: { replaces: 1, why: "Looks fine" } })))))
          .toMatch(/^redo-refused/);
        expect(ask(await rv.call("media_make", judge("still-one", 1,
          "refuse", { note: "Light is cold" }))).ok).toBe(true);
        const b = ask(await h.call("media_make", make("still-one",
          "key-still-2", { words: "I mended the light.",
          redo: { replaces: 1, why: "Light is cold" } })));
        expect(b.ok).toBe(true);
        expect(b.output).toMatchObject({ attempt: 2, replaces: 1 });
        expect(b.output.redoes).toMatchObject({ attempts: 2, redone: 1,
          redoPercent: 50 });
        expect(said(ask(await h.call("media_make", make("still-one",
          "key-still-3", { words: "I mended the light.",
          redo: { replaces: 2, why: "More" } })))))
          .toMatch(/attempts-used|redo-refused/);
      });
    it("refuses a film even once its still is accepted", async () => {
      const r = await mkRig();
      const h = await maker(r);
      const rv = await reviewer(r);
      await h.call("media_make", make("still-one", "key-still-1"));
      const j = ask(await rv.call("media_make",
        judge("still-one", 1, "accept",
        { words: "It will do now." })));
      expect(j.output.state).toBe("accepted");
      expect(said(ask(await h.call("media_make",
        make("shot-one", "key-shot-1")))))
        .toMatch(/^plan-refused: a film is made in the film flow/);
      expect(r.media.log).toHaveLength(1);
    });
    it("accepts nothing the viewer found fault in, and nothing twice",
      async () => {
        const r = await mkRig({ viewer: { on: { question:
          "first-frame-stops-a-scroll", problemFound: true } } });
        const h = await maker(r);
        const rv = await reviewer(r);
        const a = ask(await h.call("media_make",
          make("still-one", "key-still-1")));
        expect(a.output).toMatchObject({ looked: "problem", usable: false });
        expect(said(ask(await rv.call("media_make",
          judge("still-one", 1, "accept",
        { words: "It will do now." }))))).toMatch(/^not-usable/);
        await rv.call("media_make", judge("still-one", 1, "refuse",
          { note: "The viewer found a problem" }));
        expect(said(ask(await rv.call("media_make",
          judge("still-one", 1, "accept",
        { words: "It will do now." }))))).toMatch(/^already-decided/);
      });
    it("is the reviewer's alone to judge, and needs a reason to refuse",
      async () => {
        const r = await mkRig();
        await (await maker(r)).call("media_make",
          make("still-one", "key-still-1"));
        expect(said(ask(await (await maker(r)).call("media_make",
          judge("still-one", 1, "accept",
        { words: "It will do now." }))))).toMatch(/^not-your-task/);
        expect(said(ask(await (await reviewer(r)).call("media_make",
          judge("still-one", 1, "refuse"))))).toMatch(/^bad-input/);
      });
    it("never says the viewer could not look is a pass", async () => {
      const r = await mkRig({ viewer: { off: true } });
      const a = ask(await (await maker(r)).call("media_make",
        make("still-one", "key-still-1")));
      expect(a.output).toMatchObject({ looked: "not-available",
        usable: false });
    });
  });

});
