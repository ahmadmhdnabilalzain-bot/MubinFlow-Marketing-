import { describe, expect, it } from "vitest";
import { applies, barFor, deliverFor, gate } from "../src";
import type { Dimension, Piece } from "../src";
import { byScore, field, measures, ours, piece, sample } from "./kit";

const O = { deliver: { w: 1080, h: 1920 } };

describe("beat gate", () => {
  it("passes when better on every dimension", async () => {
    const r = await gate(ours("reel", 9, { sharpness: 0.6 }),
      field("reel"), byScore, O);
    expect(r.cannotPass).toBeNull();
    expect(r.dimensions).toHaveLength(7);
    expect(r.pass).toBe(true);
  });

  it("fails when equal to the best rival", async () => {
    const r = await gate(ours("reel", 8, { sharpness: 0.6 }),
      field("reel"), byScore, O);
    expect(r.pass).toBe(false);
    expect(r.dimensions.every((d) => !d.pass)).toBe(true);
    expect(r.dimensions[0]?.fix).toContain("bar of 8");
  });

  it("fails when better on all but one dimension", async () => {
    const m = measures("reel", 9, { sharpness: 0.6 });
    m.judged.effects = 8;
    const r = await gate(piece("ours", m), field("reel"), byScore, O);
    expect(r.pass).toBe(false);
    const bad = r.dimensions.filter((d) => !d.pass);
    expect(bad.map((d) => d.dimension)).toEqual(["effects"]);
    expect(bad[0]?.setBy).toMatch(/^r\d-a$/);
  });

  it("needs the judge to win both orders", async () => {
    const biased = { compare: async (a: Piece, b: Piece, d: Dimension) =>
      (await byScore.compare(a, b, d)) === "first" ? "first" as const
        : "tie" as const };
    const r = await gate(ours("reel", 9, { sharpness: 0.6 }),
      field("reel"), biased, O);
    expect(r.dimensions[0]?.wonFirst).toBe(true);
    expect(r.dimensions[0]?.wonSecond).toBe(false);
    expect(r.pass).toBe(false);
  });

  it("cannot pass with missing rival data", async () => {
    const c = field("reel");
    c.rivals = c.rivals.slice(0, 4);
    const r = await gate(ours("reel", 9, { sharpness: 0.6 }), c, byScore, O);
    expect(r.pass).toBe(false);
    expect(r.cannotPass).toContain("4 of 5");
    const empty = field("reel");
    empty.rivals[2]!.pieces = [];
    expect((await gate(ours("reel", 9), empty, byScore, O)).pass).toBe(false);
  });

  it("cannot pass with no client data or no pieces of the kind", async () => {
    const c = field("reel");
    c.client = [];
    expect((await gate(ours("reel", 9), c, byScore, O)).cannotPass)
      .toContain("client");
    const r = await gate(ours("picture", 9), field("reel"), byScore, O);
    expect(r.cannotPass).toContain("picture");
    expect(r.pass).toBe(false);
  });

  it("does not judge a still on voice", async () => {
    const r = await gate(ours("picture", 9, { sharpness: 0.6 }),
      field("picture"), byScore, O);
    const names = r.dimensions.map((d) => d.dimension);
    expect(names).toEqual(["visual", "hook", "cover"]);
    expect(r.technical.map((t) => t.measure))
      .not.toContain("loudness");
    expect(r.pass).toBe(true);
    expect(applies("carousel", measures("carousel", 1)))
      .not.toContain("voice");
  });

  it("judges a motion piece on voice only when it has one", async () => {
    const quiet = measures("motion", 9, { voice: "none" });
    expect(applies("motion", quiet)).not.toContain("voice");
    expect(applies("motion", measures("motion", 9))).toContain("voice");
  });

  it("fails on technical measures even with top scores", async () => {
    const f = field("reel");
    const soft = await gate(ours("reel", 9, { sharpness: 0.4 }), f,
      byScore, O);
    expect(soft.pass).toBe(false);
    expect(soft.technical.find((t) => t.measure === "sharpness")?.fix)
      .toContain("sharper");
    const loud = await gate(ours("reel", 9, { sharpness: 0.6,
      lufs: -8 }), f, byScore, O);
    expect(loud.technical.find((t) => t.measure === "loudness")?.pass)
      .toBe(false);
    const nolufs = await gate(ours("reel", 9, { sharpness: 0.6,
      lufs: null }), f, byScore, O);
    expect(nolufs.pass).toBe(false);
    const narrow = await gate(ours("reel", 9, { sharpness: 0.6,
      width: 720 }), f, byScore, O);
    expect(narrow.technical.find((t) => t.measure === "size")?.pass)
      .toBe(false);
  });

  it("does not reward a size above the network's", async () => {
    const big = await gate(ours("reel", 9, { sharpness: 0.6,
      width: 2160, height: 3840 }), field("reel"), byScore, O);
    const t = big.technical.find((x) => x.measure === "size");
    expect(t?.pass).toBe(false);
    expect(t?.fix).toContain("compresses");
    expect(big.pass).toBe(false);
  });

  it("takes the size from delivery-profiles", async () => {
    expect(deliverFor("instagram.reel")).toEqual({ w: 1080, h: 1920 });
    expect(deliverFor("no.such")).toBeNull();
  });

  it("sets the bar from client median or a rival top quarter", async () => {
    const client = [sample("c1", "c", "reel", 9),
      sample("c2", "c", "reel", 9), sample("c3", "c", "reel", 1)];
    const rival = [1, 2, 3, 4].map((s) => sample(`x${s}`, "x", "reel", s));
    const b = barFor(client, [rival], "visual");
    expect(b?.value).toBe(9);
    expect(b?.setBy).toMatch(/^c/);
    const lowClient = [sample("c1", "c", "reel", 2)];
    expect(barFor(lowClient, [rival], "visual")).toEqual(
      { value: 3, setBy: "x3" });
    expect(barFor([], [[]], "visual")).toBeNull();
  });
});

describe("a story (4nm)", () => {
  it("is held to the bar of the rivals' pictures", async () => {
    const win = await gate(ours("story", 9, { sharpness: 0.6 }),
      field("picture"), byScore, O);
    expect(win.cannotPass).toBeNull();
    expect(win.kind).toBe("story");
    expect(win.dimensions.map((d) => d.dimension).sort())
      .toEqual(["cover", "hook", "visual"]);
    expect(win.pass).toBe(true);
    const lose = await gate(ours("story", 8, { sharpness: 0.6 }),
      field("picture"), byScore, O);
    expect(lose.pass).toBe(false);
    expect(lose.dimensions[0]?.fix).toContain("bar of 8");
  });

  it("cannot pass when the field holds no pictures at all", async () => {
    const r = await gate(ours("story", 9), field("reel"), byScore, O);
    expect(r.pass).toBe(false);
    expect(r.cannotPass).toMatch(/no story pieces to compare/);
  });
});
