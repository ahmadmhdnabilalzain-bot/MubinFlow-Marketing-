import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryFiles } from "@payroll/marketing/marketing";
import { LIMITS, chatPictures, sizeOf, withPictures } from "../src";

const clock = { now: async () => ({ ok: true as const,
  instant: "2026-12-06T09:00:00.000Z" }),
localDate: async () => ({ ok: true as const, date: "2026-12-06" }) };

/** A PNG header that says `w` by `h`, then filler: enough for sizes. */
function png(w: number, h: number, extra = 0): Uint8Array {
  const b = new Uint8Array(33 + extra);
  b.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
  new DataView(b.buffer).setUint32(16, w);
  new DataView(b.buffer).setUint32(20, h);
  return b;
}

async function rig(out: (r: (b: Uint8Array, ext?: string) => Promise<string>)
  => Promise<unknown>, o: Parameters<typeof withPictures>[3] = {}) {
  const files = marketingMemoryFiles(clock);
  const put = async (bytes: Uint8Array, extension = "png") => {
    const r = await files.put("c1", { purpose: "evidence", bytes,
      extension });
    if (!r.ok) throw new Error(r.message);
    return r.ref;
  };
  const output = await out(put);
  const inner = { forRun: () => ({ call: async () => ({ ok: true as const,
    output }) }) };
  const folder = mkdtempSync(join(tmpdir(), "vision-test-"));
  const host = withPictures(inner as never, files, folder, o)
    .forRun({ client: "c1" } as never);
  const call = async (name: string): Promise<any> =>
    (await host.call(name as never, {})) as any;
  return { call, folder };
}

const keep = { scale: async () => true };

describe("the chat agent's own looks", () => {
  it("turns the stored pictures of a look into images", async () => {
    const files = marketingMemoryFiles(clock);
    const put = await files.put("c1", { purpose: "evidence",
      bytes: png(10, 10), extension: "png" });
    const folder = mkdtempSync(join(tmpdir(), "vision-test-"));
    const got = await chatPictures(files, folder, keep)("c1",
      [put.ok ? put.ref : ""]);
    expect(got).toHaveLength(1);
    expect(got[0]!.mediaType).toBe("image/png");
  });
});

describe("each tool's pictures reach the model as images", () => {
  it("site_look and site_check: pictures", async () => {
    for (const tool of ["site_look", "site_check"]) {
      const { call } = await rig(async (put) => ({ pictures: [
        { ref: await put(png(10, 10)) }] }), keep);
      const r = await call(tool);
      expect(r.output.images).toHaveLength(1);
      expect(r.output.images[0].mediaType).toBe("image/png");
      expect(readFileSync(r.output.images[0].path).length).toBe(33);
    }
  });
  it("web_capture: the files that are pictures, not the rest", async () => {
    const { call } = await rig(async (put) => ({ files: [
      { name: "phone.png", id: await put(png(10, 10)) },
      { name: "page.html", id: await put(new Uint8Array([60]), "html") },
      { name: "tour.webm", id: await put(new Uint8Array([1]), "webm") }] }),
    keep);
    const r = await call("web_capture");
    expect(r.output.images).toHaveLength(1);
    expect(r.output.imageReport.problems).toEqual([]);
  });
  it("4ox: media_render shows no frame cut from a film", async () => {
    const { call } = await rig(async (put) => ({
      frames: [{ ref: await put(png(10, 10)) },
        { ref: await put(png(11, 11), "jpg") }],
      contactSheet: await put(png(12, 12, 5)),
      file: await put(new Uint8Array([1]), "mp4") }), keep);
    const r = await call("media_render");
    expect(r.output.images).toEqual([]);
  });
  it("media_render: a rendered picture file is shown", async () => {
    const { call } = await rig(async (put) => ({
      frames: [{ ref: await put(png(10, 10)) }],
      file: await put(png(12, 12, 5)) }), keep);
    expect((await call("media_render")).output.images).toHaveLength(1);
  });
  it("media_make: an attempt's file when it is a picture", async () => {
    const a = await rig(async (put) => ({ state: "made",
      file: await put(png(10, 10)) }), keep);
    expect((await a.call("media_make")).output.images).toHaveLength(1);
    const b = await rig(async (put) => ({ state: "made",
      file: await put(new Uint8Array([1]), "mp3") }), keep);
    expect((await b.call("media_make")).output.images).toEqual([]);
  });
  it("another tool, or a refusal, is left as it was", async () => {
    const a = await rig(async (put) => ({ pictures: [
      { ref: await put(png(10, 10)) }] }), keep);
    expect((await a.call("artifact_read")).output.images).toBeUndefined();
    const files = marketingMemoryFiles(clock);
    const no = { forRun: () => ({ call: async () => ({ ok: false as const,
      code: "refused" as const, message: "no" }) }) };
    const host = withPictures(no as never, files, tmpdir())
      .forRun({ client: "c1" } as never);
    expect(((await host.call("site_look" as never, {})) as any).ok)
      .toBe(false);
  });
});

describe("the cap holds", () => {
  it("lists the pictures beyond the count by reference", async () => {
    const refs: string[] = [];
    const { call } = await rig(async (put) => {
      for (let i = 0; i < 12; i++) refs.push(await put(png(10 + i, 10)));
      return { pictures: refs.map((ref) => ({ ref })) };
    }, keep);
    const r = await call("site_look");
    expect(r.output.images).toHaveLength(LIMITS.maxImages);
    const left = r.output.imageReport.byReference;
    expect(left.map((l: any) => l.ref)).toEqual(refs.slice(8));
    expect(left[0].reason).toMatch(/over the 8/);
  });
  it("lists the pictures beyond the bytes by reference", async () => {
    const { call } = await rig(async (put) => ({ pictures: [
      { ref: await put(png(10, 10, 600)) },
      { ref: await put(png(11, 10, 600)) }] }),
    { ...keep, limits: { maxTotalBytes: 1000 } });
    const r = await call("site_look");
    expect(r.output.images).toHaveLength(1);
    expect(r.output.imageReport.byReference).toHaveLength(1);
  });
  it("reports a picture over its own size, never shows it", async () => {
    const { call } = await rig(async (put) => ({ pictures: [
      { ref: await put(png(10, 10, 5000)) }] }),
    { ...keep, limits: { maxBytes: 1000 } });
    const r = await call("site_look");
    expect(r.output.images).toEqual([]);
    expect(r.output.imageReport.problems[0].reason).toMatch(/over the 1000/);
  });
  it("asks the scaler for a picture longer than 1568 px", async () => {
    const asked: number[] = [];
    const { call } = await rig(async (put) => ({ pictures: [
      { ref: await put(png(1920, 1080)) }, { ref: await put(png(1568, 900)) },
    ] }), { scale: async (_p, edge) => { asked.push(edge); return true; } });
    await call("site_look");
    expect(asked).toEqual([1568]);
  });
  it("reports a picture that could not be scaled", async () => {
    const { call } = await rig(async (put) => ({ pictures: [
      { ref: await put(png(3000, 2000)) }] }), { scale: async () => false });
    const r = await call("site_look");
    expect(r.output.images).toEqual([]);
    expect(r.output.imageReport.problems[0].reason).toMatch(/scaled/);
  });
});

describe("what is wrong is told, never dropped", () => {
  it("a missing file and a wrong type are in the report", async () => {
    const { call } = await rig(async (put) => ({ pictures: [
      { ref: "c1/evidence/" + "0".repeat(24) + ".png" },
      { ref: "c1/evidence/x.exe" }, { ref: await put(png(10, 10)) }] }),
    keep);
    const r = await call("site_look");
    expect(r.output.images).toHaveLength(1);
    const p = r.output.imageReport.problems;
    expect(p).toHaveLength(2);
    expect(p[0].reason).toMatch(/missing/);
    expect(p[1].reason).toMatch(/not a picture/);
  });
});

describe("the real downscale", () => {
  it.each(["png", "jpg", "webp"])("brings a 2400 px %s to 1568 px",
    async (ext) => {
      const dir = mkdtempSync(join(tmpdir(), "vision-src-"));
      const src = join(dir, `wide.${ext}`);
      execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
        "color=c=red:s=2400x1200", "-frames:v", "1", src]);
      const bytes = readFileSync(src);
      expect(sizeOf(bytes)).toEqual({ width: 2400, height: 1200 });
      const { call } = await rig(async (put) => ({ pictures: [
        { ref: await put(bytes, ext) }] }));
      const r = await call("site_look");
      const out = readFileSync(r.output.images[0].path);
      expect(sizeOf(out)).toEqual({ width: 1568, height: 784 });
    });
});

describe("the size of a picture", () => {
  it("reads PNG, and is null for anything else", () => {
    expect(sizeOf(png(320, 200))).toEqual({ width: 320, height: 200 });
    expect(sizeOf(new Uint8Array([1, 2, 3]))).toBeNull();
  });
});
