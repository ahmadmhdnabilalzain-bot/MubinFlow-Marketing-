// The proof of the picture export, with no model and no network: a
// made-up square master and layouts of the piece's designed ratios are
// written for Instagram's feed and story, LinkedIn and X; each passes
// its profile and the colour check. A plan that designed 9:16 only is
// refused for the feed; a crop the plan did not design is never made.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  checkFile, getProfile, measureFile,
} from "@payroll/marketing-delivery-profiles";
import { execFileSync } from "node:child_process";
import { colourCheck, exportPicture, type PictureRender } from "../src";
import { BRAND, poster } from "./picture-kit";

const dir = process.env.PIC_DIR ?? fs.mkdtempSync(path.join(os.tmpdir(), "picture-"));
afterAll(() => {
  if (!process.env.KEEP_PICTURES) fs.rmSync(dir, { recursive: true });
});
const master = path.join(dir, "master.png");
poster(master, 2160, 2160);

const log: string[] = [];
const render: PictureRender = async (q) => {
  log.push(`${q.ratio} ${q.width}x${q.height}`);
  const f = path.join(dir, `layout-${q.ratio.replace(":", "x")}.png`);
  poster(f, q.width, q.height);
  return { ok: true, file: f };
};
const base = (out: string) => ({ brandColours: BRAND,
  pictures: [{ master: { file: master, ratio: "1:1" }, render }], out });

describe("a picture, exported through its platform's profile", () => {
  it("writes the feed, story, LinkedIn and X files", async () => {
    const out = path.join(dir, "all");
    const r = await exportPicture({ ...base(out),
      designedRatios: ["1:1", "4:5", "9:16", "1.91:1"],
      profiles: ["instagram.feed-image", "instagram.story-image",
        "linkedin.link-image", "x.image"] });
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const got = Object.fromEntries(r.files.map((f) => [f.profile, f]));
    expect(got["instagram.feed-image"]).toMatchObject({ ratio: "4:5",
      width: 1080, height: 1350, from: "re-rendered" });
    expect(got["instagram.story-image"]).toMatchObject({ ratio: "9:16",
      width: 1080, height: 1920 });
    expect(got["linkedin.link-image"]).toMatchObject({ ratio: "1.91:1",
      width: 1200, height: 627 });
    for (const f of r.files) {
      const p = getProfile(f.profile)!;
      expect(f.file.endsWith(".jpg")).toBe(true);
      const c = await checkFile(f.file, p);
      expect(c.differences, f.profile).toEqual([]);
      const m = await measureFile(f.file);
      expect([m.width, m.height]).toEqual([f.width, f.height]);
      expect(f.encoding.status).toBe("judgement");
      expect(f.colour.ok, f.colour.problems.join()).toBe(true);
    }
    // 4:5 is wanted at 1080 wide: the render asked is no larger
    expect(log).toContain("4:5 1080x1350");
  });

  it("refuses the feed of a plan designed for 9:16 only", async () => {
    const r = await exportPicture({ ...base(path.join(dir, "tall")),
      designedRatios: ["9:16"],
      profiles: ["instagram.feed-image", "instagram.story-image"] });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.refusals).toHaveLength(1);
    expect(r.refusals[0]).toMatchObject({ profile: "instagram.feed-image" });
    expect(r.refusals[0]!.why).toMatch(/9:16.*4:5 to 1.91:1.*not designed/);
    expect(r.files.map((f) => f.profile)).toEqual(
      ["instagram.story-image"]);
  });

  it("never enlarges a master that is too small", async () => {
    const small = path.join(dir, "small.png");
    poster(small, 600, 600);
    const r = await exportPicture({ ...base(path.join(dir, "small")),
      pictures: [{ master: { file: small, ratio: "1:1" } }],
      designedRatios: ["1:1"], profiles: ["instagram.feed-image"] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.refusals[0]!.why).toMatch(/not enlarged/);
  });

  it("writes a carousel's slides in order, and only to a carousel", async () => {
    const two = path.join(dir, "second.png");
    poster(two, 2160, 2160);
    const slides = [master, two].map((file) => ({
      master: { file, ratio: "1:1" }, render }));
    const r = await exportPicture({ ...base(path.join(dir, "car")),
      pictures: slides, designedRatios: ["1:1", "4:5"],
      profiles: ["instagram.carousel-item", "instagram.feed-image"] });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.refusals[0]).toMatchObject({ profile: "instagram.feed-image" });
    expect(r.files.map((f) => [f.slide, path.basename(f.file)])).toEqual([
      [0, "instagram.carousel-item-1.jpg"],
      [1, "instagram.carousel-item-2.jpg"]]);
  });

  it("holds a file whose colours or edges the encoder spoiled", async () => {
    const bad = path.join(dir, "bad.jpg");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", master, "-vf",
      "scale=1080:1080", "-q:v", "31", "-pix_fmt", "yuvj420p", bad]);
    const c = await colourCheck(master, bad, 1080, 1080, BRAND);
    expect(c.ok).toBe(false);
    expect(c.problems.join()).toMatch(/edges|colour scale/);
  });
});
