import { describe, expect, it } from "vitest";
import {
  classOf, costMonth, costPiece, coverShot, editHours, MAX_CLIP_S,
  pieceLines, planShots, planningRate, priceAed, priceText, renderSheet,
  takesFor,
} from "../src";
import { outputFor } from "../src";
import { CAROUSEL, PICTURE, REEL, SET } from "./kit";

describe("shots", () => {
  it("makes one shot a beat with camera, lens and model", () => {
    const s = planShots(REEL);
    expect(s).toHaveLength(6);
    expect(s.map((x) => x.cls)).toEqual(
      ["hero", "people", "plate", "product", "people", "hero"]);
    expect(s[0]).toMatchObject({ size: "close-up", angle: "low",
      lens: "lens-85", move: "push-in", seconds: 5,
      mode: "image-to-video", model: "Seedance 2.5" });
    expect(s[2]!.model).toBe("Happy Wan");
    expect(s[1]!.route.route).toBe("higgsfield");
  });
  it("classes pictures", () => {
    expect(classOf("a mother and baby")).toBe("people");
    expect(classOf("sofa packshot")).toBe("hero");
    expect(classOf("crib on white")).toBe("product");
  });
  it("has no shots for stills and carousels", () => {
    expect(planShots(CAROUSEL)).toEqual([]);
    expect(planShots(PICTURE)).toEqual([]);
  });
});

describe("coverage", () => {
  it("takes follow ratio over rate", () => {
    expect(takesFor("hero", 1)).toBe(3);
    expect(takesFor("people", 1)).toBe(4);
    expect(takesFor("plate", 1)).toBe(2);
    expect(takesFor("hero", 0.9)).toBe(4);
  });
  it("a 30 s reel generates more than 30 s, not six 5 s clips", () => {
    const gen = planShots(REEL).map((s) => coverShot(s, 0.9));
    const total = gen.reduce((n, g) => n + g.generatedS, 0);
    expect(gen.reduce((n, g) => n + g.filmS, 0)).toBe(30);
    expect(total).toBeGreaterThan(30);
    expect(total).toBeGreaterThanOrEqual(60);
    expect(gen.reduce((n, g) => n + g.attempts, 0)).toBeGreaterThan(6);
  });
  it("cuts a long shot into clips", () => {
    const s = { ...planShots(REEL)[0]!, seconds: 20 };
    const c = coverShot(s, 1);
    expect(c.clips).toBe(3);
    expect(c.clipS).toBeLessThanOrEqual(MAX_CLIP_S);
    expect(c.generatedS).toBe(60);
  });
  it("uses a measured rate only with enough assets", () => {
    const r = (status: string, share: number) =>
      ({ status, share } as never);
    expect(planningRate()).toBe(0.9);
    expect(planningRate(r("too-few", 0.5))).toBe(0.9);
    expect(planningRate(r("alarm", 0.5))).toBe(0.8);
    expect(planningRate(r("below-aim", 0.85))).toBe(0.85);
  });
});

describe("cost", () => {
  it("a still carousel has no video line", () => {
    const k = pieceLines(CAROUSEL, SET).map((l) => l.key);
    expect(k.some((x) => x.startsWith("video"))).toBe(false);
    expect(k).toEqual(["pictures", "edit"]);
    expect(pieceLines(PICTURE, SET).map((l) => l.key))
      .toEqual(["pictures", "edit"]);
  });
  it("a reel has video, voice, music, sfx, cover and edit", () => {
    const k = pieceLines(REEL, SET).map((l) => l.key);
    expect(k.filter((x) => x.startsWith("video"))).toHaveLength(6);
    expect(k).toEqual(expect.arrayContaining(
      ["voice", "music", "sfx", "pictures", "edit"]));
  });
  it("a carousel prices its slides", () => {
    const l = pieceLines(CAROUSEL, SET).find((x) => x.key === "pictures");
    expect(l!.qty).toBe(6);
  });
  it("edit hours follow kind and the operator rate", () => {
    expect(editHours(REEL)).toBe(4.5);
    const a = costPiece(REEL, SET).lines.find((l) => l.key === "edit")!;
    expect(a.aedMicros).toBe(4.5 * 120 * 1e6);
    const b = costPiece(REEL, { ...SET, hourlyRateAed: 0 });
    expect(b.costAedMicros).toBeLessThan(costPiece(REEL, SET)
      .costAedMicros);
  });
});

describe("price", () => {
  it("is cost x 5 rounded up to the next AED 10", () => {
    expect(priceAed(1_000_000)).toBe(10);      // 5 -> 10
    expect(priceAed(2_000_000)).toBe(10);      // 10 stays
    expect(priceAed(2_000_001)).toBe(20);      // 10.000005 -> 20
    expect(priceAed(7_300_000)).toBe(40);      // 36.5 -> 40
  });
  it("has no minimum", () => {
    expect(priceAed(0)).toBe(0);
    expect(priceAed(1)).toBe(10);
  });
  it("is a fifth of the cost plus at most AED 10", () => {
    const p = costPiece(REEL, SET);
    const raw = p.costAedMicros * 5 / 1e6;
    expect(p.priceAed).toBeGreaterThanOrEqual(raw);
    expect(p.priceAed - raw).toBeLessThan(10);
    expect(p.priceAed % 10).toBe(0);
  });
  it("shows a floor", () => {
    const p = costPiece(REEL, SET);
    expect(p.floor).toBe(true);
    expect(priceText(p.priceAed, p.floor)).toMatch(/^from AED /);
    const m = costMonth([REEL, CAROUSEL], SET);
    expect(m.floor).toBe(true);
    expect(renderSheet(m)).toContain("(floor)");
    expect(renderSheet(m)).toContain("price from AED");
  });
  it("a month is the sum of its piece prices", () => {
    const m = costMonth([REEL, CAROUSEL, PICTURE], SET);
    expect(m.priceAed).toBe(m.pieces.reduce((n, p) => n + p.priceAed, 0));
    expect(m.costAedMicros).toBe(
      m.pieces.reduce((n, p) => n + p.costAedMicros, 0));
  });
});

describe("network size", () => {
  const yt = { ...SET, network: "youtube.long-film" };
  const fourK = (set: typeof SET & { clientAsked4k?: boolean }) =>
    costPiece(REEL, set).lines.some((l) => l.key.startsWith("video4k"));
  it("costs a Reel at 1080x1920 and picks 1080-capable routes", () => {
    const p = costPiece(REEL, SET);
    expect([p.width, p.height]).toEqual([1080, 1920]);
    expect(fourK(SET)).toBe(false);
    expect(p.lines.find((l) => l.key === "video:nn-reel-1-s1")!.label)
      .toContain("1080x1920");
    for (const s of planShots(REEL, 1080)) {
      expect(s.route.size === "any" || parseInt(s.route.size) >= 1080)
        .toBe(true);
    }
  });
  it("uses the delivered size of a picture network", () => {
    const o = outputFor("instagram.feed-image");
    expect([o.width, o.height]).toEqual([1080, 1350]);
  });
  it("never 4K by default, even on YouTube", () => {
    expect(outputFor("youtube.long-film")).toMatchObject(
      { width: 1920, height: 1080, fourK: false });
    expect(fourK(yt)).toBe(false);
  });
  it("4K only on YouTube with the client's flag", () => {
    expect(fourK({ ...yt, clientAsked4k: true })).toBe(true);
    expect(costPiece(REEL, { ...yt, clientAsked4k: true }).width)
      .toBe(3840);
    expect(fourK({ ...SET, clientAsked4k: true })).toBe(false);
    expect(fourK({ ...SET, network: "tiktok.short-film",
      clientAsked4k: true })).toBe(false);
  });
  it("refuses an unknown network", () => {
    expect(() => outputFor("nowhere.feed")).toThrow(/no delivery/);
  });
});
