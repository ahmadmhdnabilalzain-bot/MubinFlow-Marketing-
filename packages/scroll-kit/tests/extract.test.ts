import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { extractArgs, extractFrames, probe, sha256, sourceMatches,
  transferBudget, verifyFrames, type Manifest } from "../src";
import { makeFilms, type Films } from "./film";

let films: Films;
beforeAll(() => { films = makeFilms(); });
afterAll(() => fs.rmSync(films.dir, { recursive: true, force: true }));

async function frames(name: string, o: object = {}) {
  const outDir = path.join(films.dir, name);
  const r = await extractFrames({ source: films.a, outDir, fps: 30, ...o });
  if (!r.ok) throw new Error(r.message);
  return { outDir, m: r.value };
}

describe("probe", () => {
  it("reads the size and length of the film", async () => {
    const p = await probe(films.a);
    if (!p.ok) throw new Error(p.message);
    expect(p.value).toMatchObject({ width: 160, height: 90, fps: 25 });
    expect(p.value.durationSec).toBeCloseTo(2, 1);
  });
  it("says so when the file is not a film", async () => {
    const bad = path.join(films.dir, "bad.mp4");
    fs.writeFileSync(bad, "not a film");
    const p = await probe(bad);
    expect(p.ok).toBe(false);
  });
});

describe("extractFrames", () => {
  it("writes numbered frames and a manifest of what it wrote", async () => {
    const { outDir, m } = await frames("webp");
    expect(m.frames).toMatchObject({ count: 60, width: 160, height: 90,
      format: "webp", pattern: "frame-%05d.webp", fps: 30 });
    expect(m.files[0]!.name).toBe("frame-00000.webp");
    expect(m.files[19]!.name).toBe("frame-00019.webp");
    expect(m.source.sha256).toBe(sha256(films.a));
    expect(m.totalBytes).toBe(m.files.reduce((a, f) => a + f.bytes, 0));
    expect(fs.readdirSync(outDir)).toHaveLength(60);
    expect(verifyFrames(outDir, m).ok).toBe(true);
    expect(sourceMatches(films.a, m)).toBe(true);
    expect(sourceMatches(films.red, m)).toBe(false);
  });
  it("never widens a film past its own width", async () => {
    const outDir = path.join(films.dir, "wide");
    const r = await extractFrames({ source: films.wide, outDir, fps: 24,
      width: 1280 });
    if (!r.ok) throw new Error(r.message);
    expect(r.value.frames.width).toBe(320);
    const n = await extractFrames({ source: films.wide, outDir, fps: 24,
      width: 160 });
    if (!n.ok) throw new Error(n.message);
    expect(n.value.frames).toMatchObject({ width: 160, height: 46 });
  });
  it("makes JPEG frames where asked", async () => {
    const { m } = await frames("jpeg", { format: "jpeg" });
    expect(m.frames.pattern).toBe("frame-%05d.jpg");
    expect(m.files[0]!.name).toBe("frame-00000.jpg");
  });
  it("replaces an earlier run in the same folder", async () => {
    await frames("again", { fps: 30 });
    const { outDir, m } = await frames("again", { fps: 24 });
    expect(m.frames.count).toBe(48);
    expect(fs.readdirSync(outDir)).toHaveLength(48);
  });
  it("refuses more frames than the cap", async () => {
    const r = await extractFrames({ source: films.a, fps: 30, maxFrames: 5,
      outDir: path.join(films.dir, "cap") });
    expect(r).toMatchObject({ ok: false, code: "too-many-frames" });
  });
  it("refuses a bad setting or a missing file", async () => {
    const o = path.join(films.dir, "x");
    expect(await extractFrames({ source: films.a, outDir: o, fps: 0 }))
      .toMatchObject({ ok: false, code: "bad-input" });
    expect(await extractFrames({ source: "/no/such.mp4", outDir: o }))
      .toMatchObject({ ok: false, code: "bad-input" });
  });
  it("says when ffmpeg is not installed", async () => {
    const r = await extractFrames({ source: films.a, outDir: films.dir,
      run: async () => ({ code: 127, out: Buffer.alloc(0), err: "" }) });
    expect(r).toMatchObject({ ok: false, code: "tool-missing" });
  });
  it("builds the arguments to be read", () => {
    const a = extractArgs({ source: "in.mp4", outDir: "o", fps: 30,
      width: 1280, quality: 78, format: "webp" });
    expect(a).toContain("libwebp");
    expect(a.join(" ")).toContain("fps=30");
    expect(a[a.length - 1]).toBe("o/frame-%05d.webp");
  });
});

describe("verifyFrames", () => {
  it("catches a missing, changed or renamed frame", async () => {
    const { outDir, m } = await frames("check");
    const f = path.join(outDir, m.files[3]!.name);
    fs.appendFileSync(f, "x");
    expect(verifyFrames(outDir, m)).toMatchObject({ ok: false,
      code: "mismatch" });
    fs.rmSync(f);
    expect(verifyFrames(outDir, m).ok).toBe(false);
    const bad: Manifest = { ...m, files: m.files.slice().reverse() };
    expect(verifyFrames(outDir, bad).ok).toBe(false);
  });
});

describe("transferBudget", () => {
  it("measures the bytes written against the limit", async () => {
    const { m } = await frames("budget");
    expect(transferBudget([m]).ok).toBe(true);
    const big = { ...m, totalBytes: 40 * 1024 * 1024 };
    const b = transferBudget([big], "desktop");
    expect(b.ok).toBe(false);
    expect(b.advice).toContain("over by");
    expect(transferBudget([{ ...m, totalBytes: 20 * 1024 * 1024 }],
      "mobile").ok).toBe(false);
    expect(transferBudget([m], "desktop", 0.001).ok).toBe(false);
  });
});
