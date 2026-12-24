// A shot rendered as a scroll sequence's frame set, with a stand-in
// engine: the tar is the one the workspace door takes.
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { frameFiles } from "@payroll/marketing-site-workspace";
import { CLIENT, rig, SHOT, store } from "./kit";

const sharp = createRequire(new URL("../../site-workspace/package.json",
  import.meta.url))("sharp");
const SHAPE = { desk: { min: 4, max: 4, width: 64, height: 36,
  maxBytes: 100_000, small: { width: 32, height: 18 } },
phone: { min: 2, max: 2, width: 18, height: 36, maxBytes: 100_000 } };

type Shot = { canvas: { width: number; height: number; fps: number;
  seconds: number } };
const fake = (sizes: string[], bar = false) => ({
  name: "blender" as const, available: async () => ({ ok: true }),
  render: async (s: Shot, o: { outDir: string }) => {
    const { width, height, fps, seconds } = s.canvas;
    sizes.push(`${width}x${height}`);
    const files = [];
    for (let i = 0; i < Math.round(fps * seconds); i++) {
      const f = path.join(o.outDir, `frame_${i}.png`);
      writeFileSync(f, await sharp({ create: { width, height,
        channels: 3, background: { r: 10 * i, g: 20, b: 20 } } })
        // a floor or a cut subject: something hard across the frame
        .composite(bar ? [{ input: { create: { width, height: height / 2,
          channels: 3, background: "#fff" } }, left: 0,
        top: height / 4 }] : []).png().toBuffer());
      files.push(f);
    }
    return { files };
  } });
const engine = (r: unknown) => ({ shotEngine: "runpod-blender" as const,
  runpodBlender: r as never, frameShape: SHAPE });
const shot = (fps: number, seconds: number) => {
  const s = JSON.parse(SHOT);
  return JSON.stringify({ ...s, canvas: { ...s.canvas, fps, seconds } });
};

describe("a shot as a frame set", () => {
  it("renders the desk and the phone sizes into one tar the door takes, "
    + "with a few frames to look at", async () => {
    const sizes: string[] = [];
    const { media, files } = rig(engine(fake(sizes)));
    const source = await store(files, "shot", shot(24, 0.25));
    const r = await media.renderPiece(CLIENT, { piece: "f1",
      route: "shot", source, mode: "frames" });
    expect(r.ok, JSON.stringify(r)).toBe(true);
    if (!r.ok) return;
    expect(sizes).toEqual(["64x36", "18x36"]);
    expect(r.rendered.frames).toHaveLength(3);
    const tar = await files.read(CLIENT, r.rendered.file!);
    expect(tar.ok).toBe(true);
    if (!tar.ok) return;
    const set = await frameFiles(Buffer.from(tar.bytes), SHAPE);
    expect(set.source).toMatch(new RegExp(`^${CLIENT}/media/`));
    const scene = await files.read(CLIENT, set.source);
    expect(scene.ok).toBe(true);
  });
  it("refuses a set where a floor or the subject reaches the side",
    async () => {
      const { media, files } = rig(engine(fake([], true)));
      const source = await store(files, "shot", shot(24, 0.25));
      const r = await media.renderPiece(CLIENT, { piece: "f1",
        route: "shot", source, mode: "frames" });
      expect(!r.ok && r.message).toContain("an edge reaches the side");
    });
  it("refuses a shot with fewer frames than the set", async () => {
    const { media, files } = rig(engine(fake([])));
    const source = await store(files, "shot", shot(24, 0.1));
    const r = await media.renderPiece(CLIENT, { piece: "f1",
      route: "shot", source, mode: "frames" });
    expect(!r.ok && r.message).toContain("at least 4 frames");
  });
  it("makes a frame set from a shot only", async () => {
    const { media, files } = rig();
    const source = await store(files, "scene", "{}");
    const r = await media.renderPiece(CLIENT, { piece: "f1",
      route: "scene", source, mode: "frames" });
    expect(!r.ok && r.message).toContain("from a shot");
  });
});
