// One import for a frame sequence: the set is checked as a whole (count,
// size, format, weight, source) and either all of it is written or none.
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import { FakeRunner, plainSite } from "../src/fake-runner";
import type { FrameShape } from "../src/frame-set";
import { PreviewStore } from "../src/previews";
import { SiteWorkspace } from "../src/service";
import { tarOf, type TarFile } from "../src/tar";

const SHAPE: FrameShape = {
  desk: { min: 4, max: 6, width: 32, height: 20, maxBytes: 20_000,
    small: { width: 16, height: 10 } },
  phone: { min: 3, max: 3, width: 10, height: 20, maxBytes: 10_000 },
};
const SOURCE = "c1/media/film.mp4";
const ctx = { client: "c1", task: "t1" };
const id = (i: number) => `f${String(i).padStart(3, "0")}.avif`;

const image = (width: number, height: number) => sharp({ create: {
  width, height, channels: 3, background: "#336699" } });
let desk: Buffer;
let phone: Buffer;
beforeAll(async () => {
  desk = await image(32, 20).avif().toBuffer();
  phone = await image(10, 20).avif().toBuffer();
});

function set(change: (files: TarFile[]) => TarFile[] = (f) => f,
  json: object = {}): Buffer {
  const files: TarFile[] = [{ path: "set.json", data: Buffer.from(
    JSON.stringify({ source: SOURCE, counts: { desk: 6, phone: 3 },
      ...json })) },
  ...Array.from({ length: 6 }, (_, i) => (
    { path: `desk/${id(i)}`, data: desk })),
  ...Array.from({ length: 3 }, (_, i) => (
    { path: `phone/${id(i)}`, data: phone }))];
  const t = tarOf(change(files));
  if (!t.ok) throw new Error(t.name);
  return t.tar;
}

let dir: string;
let ws: SiteWorkspace;
const root = () => path.join(dir, "ws/c1/t1/files/public/seq");
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "frames-"));
  ws = new SiteWorkspace({ root: path.join(dir, "ws"),
    runner: new FakeRunner(plainSite()), frameShape: SHAPE,
    packs: { files: () => null, read: () => Buffer.alloc(0) },
    limits: { calls: 100, builds: 5, installs: 5, previews: 5,
      imports: 60 },
    previews: new PreviewStore({ root: path.join(dir, "pv"),
      baseUrl: "http://127.0.0.1:1" }) });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const put = (tar: Buffer, held = true) =>
  ws.putFrames(ctx, "public/seq", tar, async () => held);

describe("putFrames", () => {
  it("writes both formats, the narrow set and the stills as one import",
    async () => {
      const r = await put(set());
      expect(r).toMatchObject({ ok: true, n: 1,
        data: { imported: "public/seq", source: SOURCE, files: 37 } });
      expect(JSON.parse(readFileSync(path.join(root(), "set.json"), "utf8")))
        .toEqual({ desk: 6, phone: 3 });
      for (const f of ["desk-l/f005.avif", "desk-l/f005.webp",
        "desk-s/f000.avif", "desk-s/f005.webp", "phone/f002.avif",
        "phone/f002.webp", "still/desk-0.webp", "still/phone-149.webp"]) {
        expect(existsSync(path.join(root(), f)), f).toBe(true);
      }
      const small = await sharp(path.join(root(), "desk-s/f001.webp"))
        .metadata();
      expect([small.width, small.height]).toEqual([16, 10]);
    });

  const bad: [string, (f: TarFile[]) => TarFile[], RegExp][] = [
    ["a frame short", (f) => f.slice(0, -1), /phone holds 2 frames of 3/],
    ["a gap", (f) => f.map((x) => x.path === "desk/f002.avif"
      ? { ...x, path: "desk/f009.avif" } : x), /desk\/f009\.avif/],
    ["a file not of a set", (f) => [...f,
      { path: "desk/note.txt", data: Buffer.from("x") }],
    /desk\/note\.txt/],
    ["no set.json", (f) => f.slice(1), /set\.json/],
    ["a wrong size", (f) => f.map((x) => x.path === "phone/f001.avif"
      ? { ...x, data: desk } : x), /phone\/f001\.avif is 32 x 20/],
    ["not AVIF", (f) => f.map((x) => x.path === "desk/f001.avif"
      ? { ...x, data: Buffer.from("nope") } : x), /not an AVIF/],
    ["over the weight", (f) => f.map((x) => x.path === "desk/f000.avif"
      ? { ...x, data: Buffer.concat([desk, Buffer.alloc(30_000)]) } : x),
    /desk frames weigh \d+ bytes, over 20000/],
  ];
  it.each(bad)("refuses %s and writes nothing", async (_n, change, why) => {
    const r = await put(set(change));
    expect(r).toMatchObject({ ok: false });
    expect((r as { message: string }).message).toMatch(why);
    expect(existsSync(root())).toBe(false);
  });
  it("takes fewer desk frames, as declared, within the limits",
    async () => {
      const less = (f: TarFile[]) => f.filter((x) =>
        !/desk\/f00[45]/.test(x.path));
      expect(await put(set(less, { counts: { desk: 4, phone: 3 } })))
        .toMatchObject({ ok: true, data: { files: 29 } });
    });
  it.each([
    ["too few declared", { counts: { desk: 3, phone: 3 } },
      /desk declares 3 frames, not 4 to 6/],
    ["no counts", { counts: undefined }, /desk declares/],
    ["another count than held", { counts: { desk: 5, phone: 3 } },
      /desk holds 6 frames of 5/],
    ["a quick look", { quick: true }, /quick look/],
  ])("refuses %s", async (_n, json, why) => {
    const r = await put(set((f) => f, json));
    expect((r as { message: string }).message).toMatch(why);
    expect(existsSync(root())).toBe(false);
  });
  it("refuses a source that is not this client's file", async () => {
    expect(await put(set(), false)).toMatchObject({ ok: false,
      code: "refused" });
    expect(existsSync(root())).toBe(false);
  });
  it("refuses a file that is no tar", async () => {
    expect(await put(Buffer.from("x".repeat(2000)))).toMatchObject({
      ok: false, code: "bad-input" });
  });
  it("refuses a folder outside the workspace", async () => {
    expect(await ws.putFrames(ctx, "../out", set(), async () => true))
      .toMatchObject({ ok: false, code: "bad-input" });
  });
});
