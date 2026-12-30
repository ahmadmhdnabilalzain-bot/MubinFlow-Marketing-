import { describe, expect, it } from "vitest";
import { storeDoc } from "./m2a-kit";
import { ask, maker, scene, t9Rig, type T9Options, type T9Rig }
  from "./t9-kit";
import {
  marketingAttentionHoldOf, marketingAttentionShown,
} from "../../../src/marketing/services/toolhost-review";
import {
  marketingFoundQuestions, marketingHeldQuestions, marketingViewerWords,
} from "../../../src/marketing/services/toolhost-render-final";
import { marketingHeldFilmNote }
  from "../../../src/marketing/services/queue-silence";
import { marketingPieceIdOf }
  from "../../../src/marketing/services/piece-id";

const final = { mode: "final", times: undefined };
const SLOT = { type: "calendar-slot", id: "k1" };

async function render(r: T9Rig) {
  const { host } = await maker(r);
  expect(ask(await host.call("media_render", { ...scene(), ...final })).ok)
    .toBe(true);
}
const held = (r: T9Rig, item: unknown = SLOT) =>
  marketingAttentionHoldOf(r.ports.store as never, "demo-bakery",
    item as never);

describe("the viewer holds the piece for a person", () => {
  it("holds nothing when there is no final", async () => {
    expect(await held(await t9Rig())).toBe(false);
  });
  it("holds nothing when the three are answered, no problem", async () => {
    const r = await t9Rig();
    await render(r);
    expect(await held(r)).toBe(false);
  });
  it.each(["problem", "not-applicable", "not-answered"] as const)(
    "holds on %s on the first frame", async (firstFrame) => {
      const r = await t9Rig({ viewer: { firstFrame } });
      await render(r);
      expect(await held(r)).toBe(true);
    });
  it("holds when the viewer gave no report", async () => {
    const r = await t9Rig({ viewer: { off: true } });
    await render(r);
    expect(await held(r)).toBe(true);
  });
  it("holds nothing for an item that is no piece", async () => {
    const r = await t9Rig({ viewer: { off: true } });
    await render(r);
    expect(await held(r, { type: "campaign", id: "k1" })).toBe(false);
    expect(await marketingAttentionHoldOf(r.ports.store as never,
      "demo-bakery", undefined)).toBe(false);
  });
  it("is lifted only by a later final whose report is clear", async () => {
    const o: T9Options = { viewer: { firstFrame: "problem" } };
    const r = await t9Rig(o);
    await render(r);
    expect(await held(r)).toBe(true);
    await storeDoc(r, "review-decision", 1, "in-review");
    expect(await held(r)).toBe(true);
    delete o.viewer!.firstFrame;
    await render(r);
    expect(await held(r)).toBe(false);
  });
});

// actions already stored write a calendar slot with underscores, the
// piece and its films are filed with hyphens: the hold must see both
describe("a held film, however its slot is written", () => {
  it.each(["rim-202612-001", "rim_202612_001"])("holds %s", async (id) => {
    const r = await t9Rig({ viewer: { firstFrame: "problem" } });
    await render(r);
    const store = r.ports.store as any;
    const jobs = await store.list("demo-bakery", "media-job");
    const piece = marketingPieceIdOf("demo-bakery", "rim-202612-001",
      "slot");
    for (const { record, version } of jobs.records) {
      const w = await store.replace("demo-bakery", "media-job",
        { ...record, piece }, version);
      expect(w.ok).toBe(true);
    }
    expect(await held(r, { type: "calendar-slot", id })).toBe(true);
  });
});

// the client's own queue says what is true of a held film: nobody has
// watched it, and silence will not send it
describe("a held film in the client's queue", () => {
  it("asks them to watch it and names no silence date", () => {
    const held = marketingHeldFilmNote(true);
    expect(held).toEqual({ releases: false, why: "attention-hold",
      message: "Nobody has watched this film: watch it, then release it. "
        + "It will not go out by itself." });
    expect(marketingHeldFilmNote(false)).toBeUndefined();
  });
});

describe("the person who decides is shown both", () => {
  it("gives the viewer's words and the signer's reasons", async () => {
    const r = await t9Rig({ viewer: { firstFrame: "problem" } });
    await render(r);
    let said: any[] = [];
    await storeDoc(r, "review-decision", 1, "in-review", {}, undefined,
      false, (b: any) => {
        const rows = b.attentionReview.onViewer;
        rows[1] = { ...rows[1], stance: "overrules",
          reason: "A logo is the brand's own first frame." };
        said = rows; return b; });
    const shown = await marketingAttentionShown(r.ports.store as never,
      "demo-bakery", SLOT);
    expect(shown?.viewerSaid).toHaveLength(3);
    expect(shown?.viewerSaid).toContainEqual(expect.objectContaining(
      { question: "first-frame-stops-a-scroll", problemFound: true }));
    expect(shown?.signer?.onViewer).toEqual(said);
  });
  it("says there is no report when the viewer gave none", async () => {
    const r = await t9Rig({ viewer: { off: true } });
    await render(r);
    const shown = await marketingAttentionShown(r.ports.store as never,
      "demo-bakery", SLOT);
    expect(shown?.viewerSaid).toBe("no report");
    expect(shown?.signer).toBeNull();
  });
});

describe("the deliverable carries the hold the viewer puts on it", () => {
  const heldOf = async (r: T9Rig) => {
    const l = await r.ports.store.list("demo-bakery", "analysis");
    return marketingHeldQuestions((l as any).records[0].record);
  };
  it("names an attention question with a problem found", async () => {
    const r = await t9Rig({ viewer: { firstFrame: "problem" } });
    await render(r);
    expect(await heldOf(r)).toContain("first-frame-stops-a-scroll");
  });
  it("names one called not applicable", async () => {
    const r = await t9Rig({ viewer: { firstFrame: "not-applicable" } });
    await render(r);
    expect(await heldOf(r)).toContain("first-frame-stops-a-scroll");
  });
  it("names none of them when the three are clear", async () => {
    const r = await t9Rig();
    await render(r);
    const h = await heldOf(r);
    expect(h.filter((q) => q.includes("first-frame")
      || q.includes("about-after") || q.includes("remembered"))).toEqual([]);
  });
});

describe("a problem found or low confidence on any question holds", () => {
  const motion = { question: "motion", problemFound: true };
  it("holds the piece for a problem found on a question of craft",
    async () => {
      const r = await t9Rig({ viewer: { on: motion } });
      await render(r);
      expect(await held(r)).toBe(true);
    });
  it("holds the piece for a confidence below the floor", async () => {
    const r = await t9Rig({ viewer: { on: { question: "artefacts",
      confidence: 0.3 } } });
    await render(r);
    expect(await held(r)).toBe(true);
  });
  it("holds on a confidence between the default floor and a higher "
    + "one the client set", async () => {
    const r = await t9Rig({ viewer: { on: { question: "artefacts",
      confidence: 0.7 } } });
    await render(r);
    expect(await held(r)).toBe(false);
    const cur = await r.ports.store.get("demo-bakery", "settings",
      "demo-bakery") as any;
    expect(cur.ok).toBe(true);
    expect((await r.ports.store.replace("demo-bakery", "settings",
      { ...cur.record, viewerFloor: 0.9 }, cur.version)).ok).toBe(true);
    expect(await held(r)).toBe(true);
  });
  it("names the question and the viewer's words in the deliverable",
    async () => {
      const r = await t9Rig({ viewer: { on: motion } });
      await render(r);
      const l = await r.ports.store.list("demo-bakery", "analysis");
      const a = (l as any).records[0].record;
      expect(marketingHeldQuestions(a)).toContain("motion");
      expect(marketingFoundQuestions(a)).toContain("motion");
      expect(marketingViewerWords(a, "motion").length).toBeGreaterThan(0);
    });
  it("is lifted by a later final that is clear", async () => {
    const o: T9Options = { viewer: { on: motion } };
    const r = await t9Rig(o);
    await render(r);
    expect(await held(r)).toBe(true);
    delete o.viewer!.on;
    await render(r);
    expect(await held(r)).toBe(false);
  });
});
