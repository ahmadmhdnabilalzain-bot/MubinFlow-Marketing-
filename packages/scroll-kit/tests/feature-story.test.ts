import { describe, expect, it } from "vitest";
import { FEATURE_STORY_CSS, featureSlots, featureStoryHtml, featureWants,
  fillSlots, slotFaults, type SlotMedia } from "../src";

const feats = [
  { id: "orders", title: "Orders in one place", body: "Every order." },
  { id: "pay", title: "Pay on delivery", body: "Cash or card." },
  { id: "track", title: "Know where it is", body: "Live status." },
];
const slots = () => {
  const r = featureSlots(feats);
  if (!r.ok) throw new Error(r.message);
  return r.value;
};
const pic = (id: string, w = 1600, h = 1000): SlotMedia => ({
  kind: "image", src: `img/${id}.webp`, alt: `The ${id} screen`,
  width: w, height: h });

describe("the slots", () => {
  it("make one empty slot per feature with its shape", () => {
    const s = slots();
    expect(s).toHaveLength(3);
    expect(s.every((x) => x.media === null)).toBe(true);
    expect(s.map((x) => x.ratio)).toEqual([1.6, 0.8, 1]);
  });
  it("refuse one feature, nine, repeated ids and empty words", () => {
    const f = (n: number) => Array.from({ length: n }, (_, i) =>
      ({ id: `f${i}`, title: "T", body: "B" }));
    expect(featureSlots(f(1)).ok).toBe(false);
    expect(featureSlots(f(9)).ok).toBe(false);
    expect(featureSlots([...f(2), { id: "f0", title: "T", body: "B" }]).ok)
      .toBe(false);
    expect(featureSlots([{ id: "a", title: "", body: "B" }, ...f(2)]).ok)
      .toBe(false);
  });
  it("tell the order what to make for each", () => {
    const w = featureWants(slots());
    expect(w.map((x) => x.id)).toEqual(["orders", "pay", "track"]);
    expect(w[1]!.minWidth).toBe(1200);
    expect(w[0]!.note).toContain("alt text required");
  });
});

describe("filling the slots", () => {
  it("fills by id and refuses an id with no slot", () => {
    const ok = fillSlots(slots(), { orders: pic("orders") });
    expect(ok.ok && ok.value[0]!.media?.src).toBe("img/orders.webp");
    expect(fillSlots(slots(), { nope: pic("x") }).ok).toBe(false);
  });
  it("names every empty or half-filled slot", () => {
    const r = fillSlots(slots(), { orders: { ...pic("orders"), alt: " " },
      pay: pic("pay", 1000, 1600) });
    if (!r.ok) throw new Error("fill");
    const f = slotFaults(r.value, ["img/orders.webp", "img/pay.webp"]);
    expect(f.join("|")).toMatch(/orders: the media has no alt/);
    expect(f.join("|")).toMatch(/pay: the media is 1000x1600/);
    expect(f.join("|")).toMatch(/track: the media slot is empty/);
  });
  it("refuses a file that is not the order's and a video with no poster",
    () => {
      const v: SlotMedia = { kind: "video", src: "x/a.mp4", alt: "a",
        width: 1600, height: 1000 };
      const r = fillSlots(slots(), { orders: v });
      if (!r.ok) throw new Error("fill");
      const f = slotFaults(r.value, []).join("|");
      expect(f).toContain('"x/a.mp4" is not a file of this order');
      expect(f).toContain("needs a poster");
    });
});

describe("the markup", () => {
  const full = () => {
    const r = fillSlots(slots(), { orders: pic("orders"),
      pay: pic("pay", 800, 1000), track: pic("track", 1000, 1000) });
    if (!r.ok) throw new Error("fill");
    return r.value;
  };
  it("is refused while a slot is empty", () => {
    expect(featureStoryHtml(slots()).ok).toBe(false);
  });
  it("keeps each slot's shape, size and alt, and escapes words", () => {
    const s = full();
    s[0]!.title = "Fast <b> & easy";
    const h = featureStoryHtml(s);
    if (!h.ok) throw new Error(h.message);
    expect(h.value).toContain("Fast &lt;b&gt; &amp; easy");
    expect(h.value.match(/<img /g)).toHaveLength(3);
    expect(h.value).toContain('aspect-ratio:1.600');
    expect(h.value).toContain('width="1600" height="1000"');
    expect(h.value).toContain('fetchpriority="high"');
    expect(h.value).toContain('loading="lazy"');
  });
  it("uses logical properties and honours reduced motion", () => {
    expect(FEATURE_STORY_CSS).not.toMatch(
      /margin-(left|right)|padding-(left|right)|text-align:\s*(left|right)/);
    expect(FEATURE_STORY_CSS).toContain("prefers-reduced-motion");
    expect(FEATURE_STORY_CSS).not.toMatch(/box-shadow|autoplay/);
  });
});
