import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildPage, buildTimeline, compareFrames, decodeFrame,
  extractFrames, runtimeSource, seamCheck, simpleTimeline, writeSite,
  type Manifest, type Pixels, type Timeline } from "../src";
import { makeFilms, type Films } from "./film";

let films: Films;
type Leg = { dir: string; manifest: Manifest };
const legs: Record<string, Leg> = {};
beforeAll(async () => {
  films = makeFilms();
  for (const [k, src] of [["a", films.a], ["r", films.reversed],
    ["red", films.red], ["wide", films.wide]] as const) {
    const dir = path.join(films.dir, `fr-${k}`);
    const r = await extractFrames({ source: src, outDir: dir, fps: 10 });
    if (!r.ok) throw new Error(r.message);
    legs[k] = { dir, manifest: r.value };
  }
});
afterAll(() => fs.rmSync(films.dir, { recursive: true, force: true }));

const timeline = (m: Manifest, copy: [string, string] = ["Hi", "Bye"]):
  Timeline => {
  const r = simpleTimeline(m.frames.count, { copy });
  if (!r.ok) throw new Error(r.message);
  return r.value;
};

describe("the seam check", () => {
  it("passes where one leg ends on the frame the next begins with",
    async () => {
      const r = await seamCheck(legs.a!, legs.r!);
      if (!r.ok) throw new Error(r.message);
      expect(r.value.ok).toBe(true);
      expect(r.value.meanDiff).toBeLessThan(0.1);
    });
  it("is the same read backward", async () => {
    const x = await decodeFrame(path.join(legs.a!.dir, "frame-00019.webp"));
    const y = await decodeFrame(path.join(legs.red!.dir, "frame-00000.webp"));
    if (!x.ok || !y.ok) throw new Error("decode");
    const f = compareFrames(x.value, y.value);
    const b = compareFrames(y.value, x.value);
    expect(f).toEqual(b);
  });
  it("fails where the light and picture change", async () => {
    const r = await seamCheck(legs.a!, legs.red!);
    if (!r.ok) throw new Error(r.message);
    expect(r.value.ok).toBe(false);
    expect(r.value.issues).toContain("picture differs");
  });
  it("refuses legs of different sizes", async () => {
    expect(await seamCheck(legs.a!, legs.wide!)).toMatchObject(
      { ok: false, code: "mismatch" });
  });
  it("sees a picture that has moved though the light is the same",
    async () => {
      const px = (shift: number): Pixels => {
        const rgb = new Uint8Array(64 * 36 * 3);
        for (let y = 0; y < 36; y++) for (let x = 0; x < 64; x++)
          if (x >= 8 + shift && x < 24 + shift) rgb.fill(255,
            (y * 64 + x) * 3, (y * 64 + x) * 3 + 3);
        return { w: 64, h: 36, rgb };
      };
      const r = compareFrames(px(0), px(30));
      expect(r.issues).toContain("position or scale differs");
      expect(compareFrames(px(0), px(0)).ok).toBe(true);
    });
  it("says so when a frame cannot be read", async () => {
    const r = await decodeFrame(path.join(films.dir, "none.webp"));
    expect(r).toMatchObject({ ok: false, code: "tool-failed" });
  });
});

describe("the page", () => {
  const mk = (copy: string) => {
    const a = legs.a!;
    return buildPage({ title: "Demo <bakery>", posterAlt: "A loaf",
      sets: [{ id: "wide", manifest: a.manifest,
        timeline: timeline(a.manifest, [copy, "Bye"]) },
      { id: "tall", media: "(max-aspect-ratio: 1/1)",
        manifest: a.manifest, timeline: timeline(a.manifest) }] });
  };
  it("escapes the title and the text", () => {
    const html = mk('<script>alert(1)</script> & "q"');
    expect(html).not.toContain("<script>alert(1)");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain("Demo &lt;bakery&gt;");
  });
  it("carries the skip link, a poster and the text in order", () => {
    const html = mk("Hi");
    expect(html).toContain('href="#sk-after"');
    expect(html).toContain('id="sk-after"');
    expect(html).toContain('<source media="(max-aspect-ratio: 1/1)"');
    expect(html).toContain('alt="A loaf"');
    expect(html.indexOf('data-beat="open"'))
      .toBeLessThan(html.indexOf('data-beat="close"'));
  });
  it("keeps the layers off the clicks and honours reduced motion", () => {
    const html = mk("Hi");
    expect(html).toContain("canvas{display:none;pointer-events:none}");
    expect(html).toContain("prefers-reduced-motion");
    expect(html).not.toMatch(/preventDefault|wheel/);
    expect(runtimeSource()).not.toMatch(/preventDefault|"wheel"/);
  });
  it("has a config the script can read, safe inside the page", () => {
    const html = mk("</script>x");
    const m = /id="sk-config">(.*?)<\/script>/s.exec(html)!;
    const cfg = JSON.parse(m[1]!);
    expect(cfg.sets).toHaveLength(2);
    expect(cfg.sets[0].names[0]).toBe("frame-00000.webp");
    expect(cfg.sets[1].media).toBe("(max-aspect-ratio: 1/1)");
  });
});

describe("writeSite", () => {
  it("writes the page, the script, the frames and the text", () => {
    const a = legs.a!;
    const out = path.join(films.dir, "site");
    const r = writeSite({ outDir: out, title: "Demo", posterAlt: "Loaf",
      legs: [{ id: "main", frameDir: a.dir, manifest: a.manifest,
        timeline: timeline(a.manifest) }] });
    if (!r.ok) throw new Error(r.message);
    for (const f of ["index.html", "scroll-kit.js", "copy.json",
      "frames/main/frame-00000.webp", "frames/main/frame-00019.webp"])
      expect(fs.existsSync(path.join(out, f))).toBe(true);
    expect(fs.readFileSync(path.join(out, "scroll-kit.js"), "utf8"))
      .toBe(runtimeSource());
    expect(r.value.budget.ok).toBe(true);
    expect(r.value.issues).toEqual([]);
    expect(JSON.parse(fs.readFileSync(path.join(out, "copy.json"), "utf8"))
      .main[0]).toEqual({ id: "open", copy: "Hi" });
  });
  it("refuses frames that changed, a wrong count, a bad leg id", () => {
    const a = legs.a!;
    const t = timeline(a.manifest);
    const base = { outDir: path.join(films.dir, "s2"), title: "T",
      posterAlt: "x" };
    const bad = buildTimeline([{ id: "x", distance: 1, from: 0, to: 3 }], 4);
    if (!bad.ok) throw new Error("t");
    expect(writeSite({ ...base, legs: [{ id: "main", frameDir: a.dir,
      manifest: a.manifest, timeline: bad.value }] }))
      .toMatchObject({ ok: false, code: "mismatch" });
    expect(writeSite({ ...base, legs: [{ id: "Bad Id", frameDir: a.dir,
      manifest: a.manifest, timeline: t }] })).toMatchObject({ ok: false });
    expect(writeSite({ ...base, legs: [] })).toMatchObject({ ok: false });
    expect(writeSite({ ...base, legs: [{ id: "x",
      frameDir: legs.red!.dir, manifest: a.manifest, timeline: t }] }))
      .toMatchObject({ ok: false, code: "mismatch" });
  });
});
