import { describe, expect, it } from "vitest";
import { storeDoc } from "./m2a-kit";
import { ask, maker, scene, t9Rig, type T9Options, type T9Rig }
  from "./t9-kit";
import {
  marketingAttentionHoldOf, marketingAttentionShown,
} from "../../../src/marketing/services/toolhost-review";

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
