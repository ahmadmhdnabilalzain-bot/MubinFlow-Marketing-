import { describe, expect, it } from "vitest";
import {
  classOf, costMonth, costPiece, coverShot, editHours, MAX_CLIP_S,
  pieceLines, planShots, planningRate, costText, renderSheet,
  takesFor, toAed,
} from "../src";
import { outputFor, costOfMix } from "../src";
import { readFileSync } from "node:fs";
import {
  FAL_IMAGE_TOKENS, FAL_PRICES, lineCap, MAX_LINE_FACTOR, priceOf,
} from "@payroll/marketing-media-gen";
import { costAcross } from "../src/sheet";
import { PICTURE_MODEL } from "../src/lines";
import { COSTING_MICROS_PER_S, COSTING_MODEL } from "../src/shots";
import { CAROUSEL, PICTURE, REEL, SET } from "./kit";

describe("shots", () => {
  it("makes one shot a beat with camera, lens and model", () => {
    const s = planShots(REEL);
    expect(s).toHaveLength(6);
    expect(s.map((x) => x.cls)).toEqual(
      ["hero", "people", "plate", "product", "people", "hero"]);
    expect(s[0]).toMatchObject({ size: "close-up", angle: "low",
      lens: "lens-85", move: "push-in", seconds: 5,
      mode: "image-to-video", model: "Happy Wan" });
    expect(s[2]!.model).toBe("Happy Wan");
    expect(s[1]!.route.route).toBe("fal");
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

describe("the sheet shows cost, never a price (4ml)", () => {
  it("holds no price and no multiplier of cost", () => {
    const p: any = costPiece(REEL, SET);
    expect(p).not.toHaveProperty("priceAed");
    const m: any = costMonth([REEL, CAROUSEL], SET);
    expect(m).not.toHaveProperty("priceAed");
    expect(renderSheet(m)).not.toMatch(/price/i);
  });
  it("shows no floor now every film rate is stated (4pa)", () => {
    const p = costPiece(REEL, SET);
    expect(p.floor).toBe(false);
    expect(costMonth([REEL, CAROUSEL], SET).floor).toBe(false);
  });
  it("still shows a floor when a line carries one", () => {
    const p = costPiece(REEL, SET);
    expect(costText(p.costAedMicros, true)).toMatch(/^from AED /);
    const base = costMonth([REEL, CAROUSEL], SET);
    const lines = base.pieces[0]!.lines.map((l, i) =>
      i === 0 ? { ...l, floor: true } : l);
    const m = { ...base, floor: true, pieces: [{ ...base.pieces[0]!,
      lines, floor: true }, ...base.pieces.slice(1)] };
    expect(renderSheet(m)).toContain("(floor)");
    expect(renderSheet(m)).toContain("cost from AED");
  });
  it("a month's cost is the sum of its pieces' costs", () => {
    const m = costMonth([REEL, CAROUSEL, PICTURE], SET);
    expect(m.costAedMicros).toBe(
      m.pieces.reduce((n, p) => n + p.costAedMicros, 0));
  });
});

describe("network size", () => {
  const yt = { ...SET, network: "youtube.long-film" };
  const fourK = (set: typeof SET & { clientAsked4k?: boolean }) =>
    costPiece(REEL, set).width >= 3840;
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
  it("4K only on YouTube with the client's flag, and no allowed model "
    + "makes it: a reel at 4K is refused, not costed", () => {
    expect(outputFor("youtube.long-film", true).fourK).toBe(true);
    expect(() => costPiece(REEL, { ...yt, clientAsked4k: true }))
      .toThrow(/4K film is not made/);
    expect(fourK({ ...SET, clientAsked4k: true })).toBe(false);
    expect(fourK({ ...SET, network: "instagram.feed-image",
      clientAsked4k: true })).toBe(false);
  });
  it("refuses an unknown network", () => {
    expect(() => outputFor("nowhere.feed")).toThrow(/no delivery/);
  });
});

const packages = JSON.parse(readFileSync(
  new URL("../../../org/packages.json", import.meta.url), "utf8"));

describe("the quote is the plan, call by call (4fx)", () => {
  it("prices one line a shot, never seconds times a rate", () => {
    const shots = planShots(REEL);
    const film = pieceLines(REEL, SET)
      .filter((l) => l.key.startsWith("video"));
    expect(film.map((l) => l.key)).toEqual(
      shots.map((s) => `video:${s.id}`));
    shots.forEach((s, i) => {
      const gen = film[i]!.qty;
      expect(film[i]!.aedMicros).toBe(
        toAed(Math.ceil(Math.max(s.route.micros,
          COSTING_MICROS_PER_S) * gen)));
      expect(film[i]!.label).toContain(s.model);
    });
    const secs = film.reduce((n, l) => n + l.qty, 0);
    for (const s of shots) {
      expect(film.reduce((n, l) => n + l.aedMicros, 0)).not.toBe(
        toAed(Math.ceil(COSTING_MICROS_PER_S
          * REEL.durationS!)));
    }
    expect(secs).not.toBe(REEL.durationS);
  });
  it("a still and a carousel are priced by picture, not by time", () => {
    const l = pieceLines(CAROUSEL, SET);
    expect(l.map((x) => x.unit)).toEqual(["picture", "hour"]);
  });
});

describe("a line carries at most one over 0.9 (4de)", () => {
  it("caps a generation at the film kept over the aim", () => {
    expect(MAX_LINE_FACTOR).toBeCloseTo(1 / 0.9, 10);
    expect(lineCap(9)).toBeCloseTo(10, 10);
    expect(lineCap(9, 0.5)).toBeCloseTo(10, 10);
    for (const rate of [0.9, 0.8, 0.5]) {
      const film = pieceLines(REEL, { ...SET, rate })
        .filter((l) => l.key.startsWith("video"));
      planShots(REEL).forEach((s, i) => {
        expect(film[i]!.qty).toBeLessThanOrEqual(
          s.seconds / 0.9 + 1e-9);
      });
    }
  });
  it("a picture line is at most its unit cost over 0.9", () => {
    const one = priceOf(FAL_PRICES, "google/nano-banana-3:out-image",
      FAL_IMAGE_TOKENS["4K"]!);
    const l = pieceLines(CAROUSEL, { ...SET, rate: 0.5 })[0]!;
    expect(l.aedMicros).toBeLessThanOrEqual(
      Math.ceil(l.qty * one / 0.9 * 3.6725) + l.qty);
  });
});

describe("one generation a piece, on every platform (4df)", () => {
  const nets = ["instagram.reel", "tiktok.short-film",
    "youtube.long-film"];
  it("costs the film once and a resize for each other platform", () => {
    const one = costPiece(REEL, SET);
    const all = costAcross(REEL, SET, nets);
    const gen = (p: typeof one) => p.lines
      .filter((l) => l.key.startsWith("video")).map((l) => l.key);
    expect(gen(all)).toEqual(gen(one));
    expect(all.lines.filter((l) => l.key.startsWith("resize")))
      .toHaveLength(2);
    expect(all.costAedMicros).toBeLessThan(one.costAedMicros * 2);
    expect(costAcross(REEL, SET, [nets[0]!, nets[0]!]).lines)
      .toEqual(one.lines);
  });
  it("refuses a piece that goes nowhere", () => {
    expect(() => costAcross(REEL, SET, [])).toThrow(/at least one/);
  });
});

describe("the two packages are org data, costed on the dearer model "
  + "(4hi, 4pa)", () => {
  it("holds package 1 and 2 as data, counted per month (4wn)", () => {
    const pk = (id: string) => packages.packages
      .find((p: { id: string }) => p.id === id);
    expect(packages.weeksPerMonth).toBe(4);
    expect(pk("social-package-1").perPeriod).toEqual(
      { static: 4, carousel: 4, motion: 4, cinematic: 4 });
    expect(pk("social-package-2").perPeriod).toEqual(
      { static: 6, carousel: 8, motion: 8, cinematic: 8 });
    expect(pk("social-package-2").videoChoice).toEqual({ total: 16,
      default: { motion: 8, cinematic: 8 } });
    for (const p of packages.packages) {
      const month = Object.values(p.perPeriod as Record<string, number>)
        .reduce((n, v) => n + v, 0);
      expect(p.piecesPerMonth).toBe(month);
    }
    expect(packages.packages.map((p: { piecesPerMonth: number }) =>
      p.piecesPerMonth)).toEqual([16, 30]);
  });
  it("costs every shot of every class on the dearest model", () => {
    expect(COSTING_MODEL).toBe(packages.costBasis.footage.model);
    const every = { ...REEL, beats: REEL.beats.concat(
      { t: 30, picture: "skyline texture", voice: "", text: "" }) };
    for (const s of planShots(every)) {
      expect(s.model).toBe(packages.costBasis.footage.model);
    }
    expect(planShots(REEL).map((s) => s.cls)).toContain("plate");
  });
  it("costs footage at USD 0.20 a second, the dearer of the two "
    + "models at 1080p, never below it", () => {
    expect(COSTING_MICROS_PER_S).toBe(
      packages.costBasis.footage.usdPerSecond * 1e6);
    const muse = priceOf(FAL_PRICES, "muse-video-2:second", 1);
    expect(COSTING_MICROS_PER_S).toBeGreaterThan(muse);
    expect(packages.costBasis.footage.size).toBe("1080p");
    for (const l of pieceLines(REEL, SET)
      .filter((x) => x.key.startsWith("video"))) {
      expect(l.aedMicros).toBeGreaterThanOrEqual(
        toAed(Math.ceil(COSTING_MICROS_PER_S * l.qty)));
    }
  });
  it("costs pictures on Nano Banana 3 at 4K, USD 0.133", () => {
    expect(PICTURE_MODEL).toBe(packages.costBasis.picture.model);
    const usd = priceOf(FAL_PRICES, "google/nano-banana-3:out-image",
      FAL_IMAGE_TOKENS["4K"]!) / 1e6;
    expect(usd.toFixed(3)).toBe(String(packages.costBasis.picture.usd));
  });
  it("a cinematic reel is nine shots of five seconds", () => {
    const c = packages.cinematicReel;
    expect(c.shots * c.shotSeconds).toBe(c.seconds);
    expect(c.generatedSeconds).toBeGreaterThanOrEqual(
      c.shots * c.shotSeconds * c.takesPerShot);
  });
});

describe("no revision line in the sheet (4gg)", () => {
  it("has none for any kind of piece, in lines or text", () => {
    const m = costMonth([REEL, CAROUSEL, PICTURE], SET);
    for (const p of m.pieces) {
      for (const l of p.lines) {
        expect(`${l.key} ${l.label}`).not.toMatch(
          /revis|redo|re-do|rework|retake|free round/i);
      }
    }
    expect(renderSheet(m)).not.toMatch(/revis|rework/i);
  });
});

describe("a story (4nm)", () => {
  const STORY = { id: "nn-st-1", kind: "story" as const, durationS: null,
    slides: 3, hook: "Cot of the week", cover: "oak cot",
    languages: ["en" as const], voice: null, music: false,
    beats: [0, 1, 2].map((t) => ({ t, picture: "cot", voice: "",
      text: "" })) };

  it("costs three pictures and edit hours by the existing rule", () => {
    const c = costPiece(STORY, SET);
    expect(pieceLines(STORY, SET).filter((l) => l.key === "pictures")[0]!
      .qty).toBe(3);
    expect(editHours(STORY)).toBe(0.5 + 0.25 * 3);
    expect(c.costAedMicros).toBeGreaterThan(0);
    expect(c.lines.some((l) => l.key === "voice" || l.key === "music"))
      .toBe(false);
  });

  it("is sized for a story whatever network the month uses", () => {
    const c = costPiece(STORY, { ...SET, network: "instagram.feed-image" });
    expect([c.width, c.height]).toEqual([1080, 1920]);
  });

  it("adds its cost to the month", () => {
    const m = costMonth([STORY, PICTURE], SET);
    expect(m.costAedMicros).toBe(costPiece(STORY, SET).costAedMicros
      + costPiece(PICTURE, SET).costAedMicros);
  });
});

describe("the month's cost follows the chosen video split (4wn)", () => {
  const unit = { static: 1, carousel: 2, motion: 3, cinematic: 10 };
  const p2 = packages.packages[1].perPeriod;
  it("moving a reel from motion to cinematic adds the difference", () => {
    const base = costOfMix(p2, unit);
    const moved = costOfMix({ ...p2, motion: p2.motion - 1,
      cinematic: p2.cinematic + 1 }, unit);
    expect(moved - base).toBe(unit.cinematic - unit.motion);
  });
  it("costs 30 pieces for package 2 and 16 for package 1", () => {
    const n = (m: Record<string, number>) =>
      Object.values(m).reduce((a, b) => a + b, 0);
    expect(n(p2)).toBe(30);
    expect(n(packages.packages[0].perPeriod)).toBe(16);
    expect(costOfMix(p2, { static: 1, carousel: 1, motion: 1,
      cinematic: 1 })).toBe(30);
  });
});
