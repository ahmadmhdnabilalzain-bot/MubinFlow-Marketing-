// `import` (putBytes) and `packPreview` of the site workspace.
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync,
  writeFileSync,
} from "node:fs";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { FakeRunner, plainSite } from "../src/fake-runner";
import { PreviewStore } from "../src/previews";
import { SiteWorkspace } from "../src/service";
import { tarOf } from "../src/tar";

const ctx = { client: "c1", task: "t1" };
const BIN = Buffer.from([0, 255, 1, 2, 0, 128, 10, 13]);
let dir: string;
let ws: SiteWorkspace;
const make = (imports = 60) => new SiteWorkspace({
  root: path.join(dir, "ws"), runner: new FakeRunner(plainSite()),
  packs: { files: () => null, read: () => Buffer.alloc(0) },
  limits: { calls: 100, builds: 5, installs: 5, previews: 5, imports },
  previews: new PreviewStore({ root: path.join(dir, "pv"),
    baseUrl: "http://127.0.0.1:1" }) });
const files = () => path.join(dir, "ws/c1/t1/files");

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "sw-imp-"));
  ws = make();
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("putBytes", () => {
  it("writes the bytes as they are, in folders made for them",
    async () => {
      const r = await ws.putBytes(ctx, "public/img/hero.png", BIN);
      expect(r).toMatchObject({ ok: true, n: 1, data: {
        imported: "public/img/hero.png", bytes: 8 } });
      expect(readFileSync(path.join(files(), "public/img/hero.png")))
        .toEqual(BIN);
    });
  it("replaces a file it wrote before", async () => {
    await ws.putBytes(ctx, "a.png", BIN);
    await ws.putBytes(ctx, "a.png", Buffer.from([1]));
    expect(readFileSync(path.join(files(), "a.png"))).toEqual(
      Buffer.from([1]));
  });
  it.each(["../x.png", "/etc/x.png", "a/../../b.png", "a\\b.png"])(
    "refuses the path %s", async (p) => {
      expect(await ws.putBytes(ctx, p, BIN)).toMatchObject({ ok: false,
        code: "bad-input" });
    });
  it("refuses a path through a link that leaves the workspace",
    async () => {
      mkdirSync(files(), { recursive: true });
      const out = path.join(dir, "outside");
      mkdirSync(out);
      symlinkSync(out, path.join(files(), "link"));
      expect(await ws.putBytes(ctx, "link/a.png", BIN)).toMatchObject({
        ok: false, code: "refused" });
      expect(existsSync(path.join(out, "a.png"))).toBe(false);
    });
  it("refuses a link as the file itself", async () => {
    mkdirSync(files(), { recursive: true });
    writeFileSync(path.join(dir, "target"), "x");
    symlinkSync(path.join(dir, "target"), path.join(files(), "a.png"));
    expect(await ws.putBytes(ctx, "a.png", BIN)).toMatchObject({
      ok: false, code: "refused" });
    expect(readFileSync(path.join(dir, "target"), "utf8")).toBe("x");
  });
  it("refuses the build's own folders and a type not allowed",
    async () => {
      expect(await ws.putBytes(ctx, "dist/a.png", BIN)).toMatchObject({
        ok: false, code: "refused" });
      expect(await ws.putBytes(ctx, "a.html", BIN)).toMatchObject({
        ok: false, code: "bad-input" });
      expect(await ws.putBytes(ctx, "noext", BIN)).toMatchObject({
        ok: false, code: "bad-input" });
    });
  it("refuses a file over 25 MB", async () => {
    const r = await ws.putBytes(ctx, "m.glb", new Uint8Array(25_000_001));
    expect(r).toMatchObject({ ok: false, code: "over-size" });
    expect(existsSync(path.join(files(), "m.glb"))).toBe(false);
  });
  it("refuses what would overfill the workspace", async () => {
    await ws.putBytes(ctx, "a.glb", new Uint8Array(24_000_000));
    expect(await ws.putBytes(ctx, "b.glb", new Uint8Array(24_000_000)))
      .toMatchObject({ ok: false, code: "over-size" });
  });
  it("counts each import, failed ones too, and stops at the limit",
    async () => {
      ws = make(2);
      expect(await ws.putBytes(ctx, "a.png", BIN)).toMatchObject({
        ok: true, n: 1 });
      expect(await ws.putBytes(ctx, "../b.png", BIN)).toMatchObject({
        ok: false, n: 2 });
      expect(await ws.putBytes(ctx, "c.png", BIN)).toMatchObject({
        ok: false, code: "over-quota" });
      expect(existsSync(path.join(files(), "c.png"))).toBe(false);
    });
  it("is held to the calls of the task as well", async () => {
    const w = new SiteWorkspace({ root: path.join(dir, "ws2"),
      runner: new FakeRunner(plainSite()),
      packs: { files: () => null, read: () => Buffer.alloc(0) },
      limits: { calls: 1, builds: 1, installs: 1, previews: 1 },
      previews: new PreviewStore({ root: path.join(dir, "pv2"),
        baseUrl: "http://127.0.0.1:1" }) });
    await w.putBytes(ctx, "a.png", BIN);
    expect(await w.putBytes(ctx, "b.png", BIN)).toMatchObject({
      ok: false, code: "over-quota" });
  });
  it("is never done through act", async () => {
    expect(await ws.act(ctx, { act: "import", ref: "c1/a.png",
      path: "a.png" })).toMatchObject({ ok: false, code: "bad-input" });
  });
});

/** Reads a ustar archive back: name to bytes. */
function untar(tar: Buffer): Map<string, Buffer> {
  const out = new Map<string, Buffer>();
  for (let at = 0; at + 512 <= tar.length;) {
    const h = tar.subarray(at, at + 512);
    if (h.every((b) => b === 0)) break;
    const str = (a: number, n: number) => h.subarray(a, a + n)
      .toString("utf8").replace(/\0.*$/s, "");
    const size = parseInt(str(124, 12), 8);
    const prefix = str(345, 155);
    const name = prefix ? `${prefix}/${str(0, 100)}` : str(0, 100);
    let sum = 0;
    for (let i = 0; i < 512; i++) {
      sum += i >= 148 && i < 156 ? 32 : h[i] as number;
    }
    expect(parseInt(str(148, 8), 8)).toBe(sum);
    out.set(name, Buffer.from(tar.subarray(at + 512, at + 512 + size)));
    at += 512 + Math.ceil(size / 512) * 512;
  }
  return out;
}

async function previewOf(site: Record<string, Buffer | string>) {
  await ws.act(ctx, { act: "write", path: "x.txt", content: "x" });
  const dist = path.join(files(), "dist");
  for (const [rel, data] of Object.entries(site)) {
    mkdirSync(path.dirname(path.join(dist, rel)), { recursive: true });
    writeFileSync(path.join(dist, rel), data);
  }
  const r = await ws.act(ctx, { act: "preview" });
  if (!r.ok) throw new Error(r.message);
  return r.data.preview as string;
}

describe("packPreview", () => {
  it("packs the built files, relative, bytes intact", async () => {
    const id = await previewOf({ "index.html": "<p>hi</p>",
      "assets/app.js": "let a=1", "assets/hero.png": BIN });
    const r = ws.packPreview("c1", "t1", id);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const got = untar(gunzipSync(r.tgz));
    expect([...got.keys()].sort()).toEqual(["assets/app.js",
      "assets/hero.png", "index.html"]);
    expect(got.get("index.html")!.toString()).toBe("<p>hi</p>");
    expect(got.get("assets/hero.png")).toEqual(BIN);
  });
  it("leaves links out: only regular files are packed", async () => {
    const id = await previewOf({ "index.html": "<p>hi</p>" });
    const site = path.join(dir, "pv", id, "site");
    writeFileSync(path.join(dir, "secret.txt"), "secret");
    symlinkSync(path.join(dir, "secret.txt"), path.join(site, "l.txt"));
    const r = ws.packPreview("c1", "t1", id);
    expect(r.ok && [...untar(gunzipSync(r.tgz)).keys()]).toEqual([
      "index.html"]);
  });
  it("answers not-found, not-yours and not-ready", async () => {
    const id = await previewOf({ "index.html": "x" });
    expect(ws.packPreview("c1", "t1", `pv_${"0".repeat(24)}`))
      .toMatchObject({ ok: false, code: "not-found" });
    expect(ws.packPreview("c1", "nope", "bad")).toMatchObject({
      ok: false, code: "not-found" });
    expect(ws.packPreview("c2", "t1", id)).toMatchObject({ ok: false,
      code: "not-yours" });
    expect(ws.packPreview("c1", "t2", id)).toMatchObject({ ok: false,
      code: "not-yours" });
    rmSync(path.join(dir, "pv", id, "site", "index.html"));
    expect(ws.packPreview("c1", "t1", id)).toMatchObject({ ok: false,
      code: "not-ready" });
  });
  it("refuses a pack over 8 MB", async () => {
    const noise = randomBytes(9_000_000);
    const id = await previewOf({ "index.html": "x", "big.bin": noise });
    expect(ws.packPreview("c1", "t1", id)).toMatchObject({ ok: false,
      code: "too-big" });
  });
  it("refuses a path ustar cannot hold", async () => {
    const long = `${"d".repeat(90)}/${"e".repeat(90)}/${"f".repeat(90)}.js`;
    const id = await previewOf({ "index.html": "x", [long]: "y" });
    expect(ws.packPreview("c1", "t1", id)).toMatchObject({ ok: false,
      code: "too-big" });
  });
});

describe("tarOf", () => {
  it("splits a name over 100 characters into prefix and name", () => {
    const name = `${"d".repeat(60)}/${"e".repeat(60)}.js`;
    const t = tarOf([{ path: name, data: Buffer.from("y") }]);
    expect(t.ok && [...untar(t.tar).keys()]).toEqual([name]);
  });
});
