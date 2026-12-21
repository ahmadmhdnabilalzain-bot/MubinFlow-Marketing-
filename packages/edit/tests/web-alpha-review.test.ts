// Review of cm-b-alpha: inputs the first tests did not try.
import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { ffmpeg } from "../src/ff";
import { packWebAlpha } from "../src/web-alpha";
import { makeRingFrames, makeRingMatte } from "./support/alpha-frames";
import { work } from "./support/env";

let ring = "", matte = { colour: "", matte: "" };
beforeAll(async () => {
  ring = path.join(work("web-alpha-rv"), "ring");
  await makeRingFrames(ring, 6);
  matte = await makeRingMatte(path.join(work("web-alpha-rvm"), "m"), 8);
});
const o = (name = "x") => path.join(work(`web-alpha-ro-${name}`), "o");

describe("frame names with characters a pattern uses", () => {
  it("a name holding brackets, a plus and dots is still listed", async () => {
    const d = path.join(work("web-alpha-rv-pat"), "f");
    fs.mkdirSync(d);
    for (const n of fs.readdirSync(ring)) {
      fs.copyFileSync(path.join(ring, n),
        path.join(d, `a(1)+b.v2_${n}`));
    }
    const r = await packWebAlpha({ source: { dir: d,
      pattern: "a(1)+b.v2_%04d.png" }, fps: 24, name: "x", maxWidth: 160,
    outDir: o("pat") });
    expect(r.frames).toBe(6);
  }, 120_000);
  it("a name with a dot does not match a name with another letter",
    async () => {
      const d = path.join(work("web-alpha-rv-dot"), "f");
      fs.mkdirSync(d);
      for (const n of fs.readdirSync(ring)) {
        fs.copyFileSync(path.join(ring, n), path.join(d, `a.${n}`));
        fs.copyFileSync(path.join(ring, n), path.join(d, `aX${n}`));
      }
      const r = await packWebAlpha({ source: { dir: d,
        pattern: "a.%04d.png" }, fps: 24, name: "x", maxWidth: 160,
      outDir: o("dot") });
      expect(r.frames).toBe(6);
    }, 120_000);
});

describe("a matte that does not cover every frame", () => {
  it("is refused in words, not cut short", async () => {
    const d = path.join(work("web-alpha-rv-mm"), "matte");
    fs.cpSync(matte.matte, d, { recursive: true });
    for (const n of ["0006.png", "0007.png", "0008.png"]) {
      fs.rmSync(path.join(d, n));
    }
    await expect(packWebAlpha({ source: { dir: matte.colour, matteDir: d },
      fps: 24, name: "x", outDir: o("mm") }))
      .rejects.toThrow(/matte has 5 frames/);
  });
});

describe("a refused loop is not left on disk", () => {
  async function solid(dir: string) {
    fs.mkdirSync(dir, { recursive: true });
    await ffmpeg(["-f", "lavfi", "-i", "color=c=red:s=64x64:r=24:d=0.5,"
      + "format=rgba", "-start_number", "1", path.join(dir, "%04d.png")]);
  }
  it("no webm, no sequence, no manifest after a refusal", async () => {
    const out = o("gone");
    const d = path.join(work("web-alpha-rv-solid"), "f");
    await solid(d);
    await expect(packWebAlpha({ source: { dir: d }, fps: 24, name: "x",
      outDir: out })).rejects.toThrow(/nothing was cut out/);
    expect(fs.readdirSync(out)).toEqual([]);
  }, 60_000);
  it("files of an earlier good run are not mistaken for this one",
    async () => {
      const out = o("stale");
      await packWebAlpha({ source: { dir: ring }, fps: 24, name: "x",
        maxWidth: 160, outDir: out });
      expect(fs.existsSync(path.join(out, "x.webm"))).toBe(true);
      const d = path.join(work("web-alpha-rv-solid2"), "f");
      await solid(d);
      await expect(packWebAlpha({ source: { dir: d }, fps: 24, name: "x",
        outDir: out })).rejects.toThrow(/nothing was cut out/);
      expect(fs.readdirSync(out)).toEqual([]);
    }, 120_000);
});

describe("options that cannot work are refused before any encode", () => {
  const base = () => ({ source: { dir: ring }, fps: 24, name: "x",
    outDir: o("opt") });
  it("a width, a quality, a sequence cap or a name out of range",
    async () => {
      for (const [bad, re] of [
        [{ maxWidth: 0 }, /maxWidth/], [{ maxWidth: Number.NaN }, /maxWidth/],
        [{ crf: 99 }, /crf/], [{ crf: Number.NaN }, /crf/],
        [{ maxSequence: 0 }, /maxSequence/], [{ fps: Infinity }, /fps/],
        [{ name: "../x" }, /name/], [{ name: "" }, /name/],
      ] as const) {
        await expect(packWebAlpha({ ...base(), ...bad }))
          .rejects.toThrow(re);
      }
      expect(fs.existsSync(base().outDir)).toBe(false);
    });
});
