// A seat's turn holds only words that seat said. Where it said none the
// call is refused and nothing moves; what code measured is an event
// beside the words, never the words themselves.
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingAdjustmentReviewed, marketingIntakeAsked,
  marketingIntakeJudged,
} from "../../../src/marketing";
import { CLIENT, m2aRig } from "./m2a-kit";
import { ask, judge, make, maker, mkRig, reviewer } from "./mk-kit";
import { buildWorld } from "./talk-kit-s";

const talks = async (store: { list: Function }, channel: string) => {
  const l = await store.list(CLIENT, "consult",
    (t: { channel: string }) => t.channel === channel);
  return (l.records as { record: any }[]).map((x) => x.record);
};
const spoken = (t: any) => t.turns.filter((x: any) => x.kind !== "event")
  .map((x: any) => x.text);
const events = (t: any) => t.turns.filter((x: any) => x.kind === "event")
  .map((x: any) => x.text);

describe("the check of a changed site", () => {
  const reviewed = async (v: "approved" | "changes-asked") => {
    const w = await buildWorld();
    await w.made();
    const before = await talks(w.r.ports.store, "build-review");
    const r = await marketingAdjustmentReviewed(w.env, w.k,
      { kind: "agent", id: "quality-reviewer" }, v, "  ");
    return { w, r, before };
  };
  for (const v of ["approved", "changes-asked"] as const) {
    it(`refuses ${v} from a reviewer who said nothing`, async () => {
      const { w, r, before } = await reviewed(v);
      expect(r.ok ? "" : r.message).toContain("your own words");
      expect(await talks(w.r.ports.store, "build-review")).toEqual(before);
      const again = await marketingAdjustmentReviewed(w.env, w.k,
        { kind: "agent", id: "quality-reviewer" }, "approved", "Larger now.");
      expect(again.ok).toBe(true);
    });
  }
  it("files the pass in the reviewer's words, the change as made",
    async () => {
      const w = await buildWorld();
      await w.made();
      const checker = { kind: "agent", id: "quality-reviewer" } as const;
      await marketingAdjustmentReviewed(w.env, w.k, checker,
        "changes-asked", "The logo is still small.");
      await w.made();
      const r = await marketingAdjustmentReviewed(w.env, w.k, checker,
        "approved", "It reads well now.", "Made the logo larger.");
      expect(r.ok).toBe(true);
      const [t] = await talks(w.r.ports.store, "build-review");
      expect(spoken(t)).toContain("It reads well now.");
      expect(spoken(t)).not.toContain("Made the logo larger.");
      const l = await w.r.ports.store.list(CLIENT, "job-adjustment",
        () => true);
      expect((l as any).records[0].record.change)
        .toBe("Made the logo larger.");
    });
});

describe("the reading of a draft brief", () => {
  const at = { work: {}, client: CLIENT, order: "ord-1", at:
    "2026-12-26T09:00:00.000Z", enough: false, gaps: [] };
  it("opens no talk on a refusal with no words", async () => {
    const r = await m2aRig();
    await expect(marketingIntakeJudged(r.ports.store, { ...at, draft: "{}" }))
      .rejects.toThrow("gave no words");
    expect(await talks(r.ports.store, "intake-review")).toEqual([]);
  });
  it("files the reviewer's words where it listed no gap", async () => {
    const r = await m2aRig();
    await marketingIntakeJudged(r.ports.store,
      { draft: "{}", ...at, words: "Who is it for?" });
    const [t] = await talks(r.ports.store, "intake-review");
    expect(spoken(t)).toEqual(["Who is it for?"]);
  });
});

describe("the refusal of a paid attempt", () => {
  const made = async () => {
    const r = await mkRig();
    const m = await maker(r);
    ask(await m.call("media_make", make("still-one", "key-talk-1")));
    return { r, q: await reviewer(r) };
  };
  it("files the reviewer's words; the finding is an event", async () => {
    const { r, q } = await made();
    ask(await q.call("media_make", judge("still-one", 1, "refuse",
      { words: "The light is cold.", note: "Cold light" })));
    const [t] = await talks(r.ports.store, "attempt-judge");
    expect(spoken(t)).toEqual(["The light is cold."]);
    expect(events(t).join(" ")).toContain("prompt-fault");
  });
});

describe("the manager's ruling on a draft brief", () => {
  const at = { work: {}, client: CLIENT, order: "ord-1",
    at: "2026-12-26T09:00:00.000Z" };
  const ruled = async (enough: boolean) => {
    const r = await m2aRig();
    const store = r.ports.store;
    const shown: unknown[] = [];
    const ruler = pointedSeats({
      rule: async (_t: unknown, seen: unknown) => {
        shown.push(seen);
        return { enough, words: "Name who it is for." };
      },
      have: async () => ({ confirmed: true, words: "Understood." }) });
    let j = { enough: false, held: null as string | null };
    for (let n = 1; n <= 4; n += 1) {
      await marketingIntakeAsked(store,
        { ...at, work: 1, words: `Draft ${n}.` });
      j = await marketingIntakeJudged(store, { ...at, enough: false,
        work: 1, gaps: ["no audience"], words: "Still none.",
        draft: "THE DRAFT", form: { goal: "more walk-ins" } }, ruler);
    }
    const talk = async () => (await talks(store, "intake-review"))[0];
    expect(shown[0]).toMatchObject({ work: "THE DRAFT",
      client: expect.stringContaining("more walk-ins") });
    return { store, j, talk };
  };
  it("files the ruling in the manager's words, with what stands",
    async () => {
      const yes = await ruled(true);
      expect(yes.j).toEqual({ enough: true, held: null });
      const t = await yes.talk();
      expect(t.stands).toBe(true);
      expect(t.turns.find((x: any) => x.kind === "ruling").text)
        .toBe("Name who it is for.");
    });
  it("waits for the maker's own act where it does not stand", async () => {
    const no = await ruled(false);
    expect(no.j.enough).toBe(false);
    expect(no.j.held).not.toBeNull();
    expect((await marketingIntakeAsked(no.store,
      { ...at, work: 1 })).silent).toBe(true);
    const asked = await marketingIntakeAsked(no.store,
      { ...at, work: 2, words: "I named who it is for." });
    expect(asked).toEqual({ open: ["Name who it is for."], silent: false });
    expect((await no.talk()).acted).toBeUndefined();
    const j = await marketingIntakeJudged(no.store, { draft: "{}", ...at,
      enough: true,
      gaps: [], words: "Named now.", work: 2,
      made: "I named who it is for." });
    expect(j).toEqual({ enough: true, held: null });
    expect((await no.talk()).acted).toBe(at.at);
  });
});
