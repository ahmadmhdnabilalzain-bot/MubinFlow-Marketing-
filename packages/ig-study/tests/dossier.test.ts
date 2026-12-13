import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  compareSheet, readBeats, recordedDescriber, recordedSource,
  studyAndReport, type PieceDossier, type Seams,
} from "../src";
import { NOW, rig } from "./kit";

type Run = Awaited<ReturnType<typeof studyAndReport>>;
let r: ReturnType<typeof rig>;
let seams: Seams & { describer: ReturnType<typeof recordedDescriber> };
let first: Run;
let again: Run;
let callsAfterFirst = 0;
let text1 = "";
let text2 = "";
const opts = () => ({ handle: "rivala", role: "rival" as const,
  workDir: r.work, now: NOW, limit: 15, topics: ["cot"],
  dossier: { ratePerSecond: 0.01 } });

beforeAll(async () => {
  r = rig();
  const describer = recordedDescriber();
  seams = { ...r.seams, describer };
  first = await studyAndReport(seams, opts());
  callsAfterFirst = describer.calls.length;
  text1 = readFileSync(first.report, "utf8");
  again = await studyAndReport(seams, opts());
  text2 = readFileSync(again.report, "utf8");
}, 400000);

const ds = () => first.account.dossiers!;
const one = (id: string): PieceDossier =>
  ds().find((d) => d.reference.postId === `rivala_${id}`)!;

describe("every post gets a dossier", () => {
  it("has one per post, written as JSON and markdown", () => {
    expect(ds()).toHaveLength(15);
    for (const d of ds()) {
      expect(existsSync(d.paths.json)).toBe(true);
      const md = readFileSync(d.paths.markdown, "utf8");
      expect(md).toContain("## Direction to beat it");
      const j = JSON.parse(readFileSync(d.paths.json, "utf8"));
      expect(j.reference.fingerprint).toBe(d.reference.fingerprint);
    }
  });
  it("fills every field, or says why it is unknown", () => {
    for (const d of ds()) {
      const must: [string, unknown][] = [
        ["what.topic", d.what.topic], ["what.offer", d.what.offer],
        ["what.callToAction", d.what.callToAction],
        ["hook.firstTwoSeconds", d.hook.firstTwoSeconds],
        ["sound.music.mood", d.sound.music.mood || null],
        ["sound.music.bpm", d.sound.music.bpm],
        ["sound.lufs", d.sound.lufs],
        ["results.views", d.results.views.value],
        ["locationName", d.locationName], ["pinned", d.pinned]];
      for (const [k, v] of must) {
        if (v === null) expect(d.unknown[k], `${d.reference.postId} ${k}`)
          .toBeTruthy();
      }
      expect(d.structure.length).toBeGreaterThan(0);
      expect(Object.keys(d.scores)).toHaveLength(7);
      for (const s of Object.values(d.scores)) {
        expect(s.reason.length).toBeGreaterThan(3);
      }
      expect(d.reference.date).toMatch(/^2026/);
    }
  });
  it("references files by fingerprint and keeps stills at the marks", () => {
    const d = one("00");
    expect(d.reference.files[0]!.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(d.reference.fingerprint).toBe(d.reference.files[0]!.sha256);
    const labels = d.reference.stills.map((s) => s.label);
    for (const l of ["first frame", "0.5 s", "1 s", "2 s", "shot 1"]) {
      expect(labels).toContain(l);
    }
    for (const s of d.reference.stills) expect(existsSync(s.path)).toBe(true);
  });
  it("measures sound: loudness and peak where there is sound", () => {
    expect(one("00").sound.lufs).toBeLessThan(0);
    expect(one("00").sound.truePeakDb).not.toBeNull();
    expect(one("09").sound.lufs).toBeNull();
    expect(one("09").unknown["sound.lufs"]).toContain("no sound");
  });
  it("gives results as ratios to the account's median", () => {
    const d = one("00");
    expect(d.results.likes.value).toBe(10);
    expect(d.results.likes.vsMedian).toBeGreaterThan(0);
    expect(d.results.views.vsMedian).not.toBeNull();
    expect(one("02").results.views.vsMedian).toBeNull();
    expect(one("02").unknown["results.views"]).toBeTruthy();
  });
  it("handles a carousel: a shot per slide, no sound", () => {
    const d = one("01");
    expect(d.what.kind).toBe("carousel");
    expect(d.structure).toHaveLength(2);
    expect(d.sound.voice.kind).toBe("none");
  });
});

describe("a film is watched once", () => {
  it("makes one describe call per film, none on the second study", () => {
    expect(callsAfterFirst).toBe(7);
    expect(seams.describer.calls).toHaveLength(7);
    expect(again.account.dossiers!.every((d) =>
      d.cost.cacheHit || d.reference.stills.length > 0)).toBe(true);
    const films = again.account.dossiers!.filter((d) =>
      d.what.kind !== "picture" && d.what.kind !== "carousel");
    expect(films).toHaveLength(7);
    expect(films.every((d) => d.cost.cacheHit)).toBe(true);
  });
  it("records the cost: seconds x rate, totalled in the report", () => {
    const f = ds().find((d) => d.cost.seconds > 0)!;
    expect(f.cost.estimate).toBeCloseTo(f.cost.seconds * 0.01, 6);
    const text = text1;
    expect(text).toContain("7 described this run, 0 from the cache");
    expect(text).toMatch(/estimated describe cost 0\.2\d+/);
    expect(text2).toContain("0 described this run, 7 from the cache");
    expect(text2).toContain("estimated describe cost 0.0000");
  });
});

describe("the direction section", () => {
  it("links each dossier and names best, never and the bar", () => {
    const text = text1;
    expect(text).toContain("## Direction");
    expect(text).toContain("### What it does best, per kind");
    expect(text).toContain("### What it never does");
    expect(text).toContain("effect: split-screen");
    expect(text).toContain("### The bar to beat");
    expect(text).toMatch(/\]\(\.\.\/rivala_00\/dossier\.md\)/);
    const link = /\]\((\.\.\/[^)]+dossier\.md)\)/.exec(text)![1]!;
    expect(existsSync(path.join(path.dirname(first.report), link))).toBe(true);
  });
});

describe("the compare sheet", () => {
  it("puts our stills next to the references at the same marks", async () => {
    const ourFile = Object.values(r.fx.files).find((f) =>
      f.endsWith("v07.mp4"))!;
    const out = path.join(r.root, "cmp");
    const file = await compareSheet(ourFile, ["rivala_00", "rivala_99"],
      { dossiers: ds(), dir: out });
    const md = readFileSync(file, "utf8");
    expect(md).toContain("rivala_00");
    expect(md).toContain("rivala_99 (no dossier)");
    for (const l of ["first frame", "0.5 s", "1 s", "2 s"]) {
      expect(md).toContain(`| ${l} |`);
    }
    const imgs = [...md.matchAll(/!\[\]\(([^)]+)\)/g)].map((m) => m[1]!);
    expect(imgs.length).toBeGreaterThanOrEqual(8);
    for (const i of imgs) expect(existsSync(path.join(out, i))).toBe(true);
  });
});

describe("post details from a downloader", () => {
  it("uses music, hashtags, place and pin where given", async () => {
    const t = rig();
    const posts = [{ ...t.fx.posts[0]!, url: "https://x.test/p/a",
      music: { title: "Soft Morning", artist: "A. Maker" }, pinned: true,
      locationName: "Dubai", caption: "Oak cot #nursery #قدم" }];
    const s = { ...t.seams, source: recordedSource(posts) };
    const run = await studyAndReport(s, { ...opts(), workDir: t.work });
    const d = run.account.dossiers![0]!;
    expect(d.sound.music.title).toBe("Soft Morning");
    expect(d.sound.music.artist).toBe("A. Maker");
    expect(d.reference.url).toBe("https://x.test/p/a");
    expect(d.hashtags).toEqual(["nursery", "قدم"]);
    expect(d.pinned).toBe(true);
    expect(d.locationName).toBe("Dubai");
  });
});

describe("tempo by onset detection", () => {
  const click = (bpm: number, f: string) => execFileSync("ffmpeg",
    ["-v", "error", "-y", "-f", "lavfi", "-i", "aevalsrc="
    + `'sin(2*PI*1000*t)*lt(mod(t,${60 / bpm}),0.04)':s=8000:d=8`,
    "-f", "lavfi", "-i", "color=c=black:size=64x64:rate=10:d=8",
    "-pix_fmt", "yuv420p", "-shortest", f]);
  it("finds 120 bpm and cuts on the beat, and off it", async () => {
    const f = path.join(r.root, "click120.mp4");
    click(120, f);
    const on = await readBeats(f, [2, 4, 6]);
    expect(on.bpm).toBeGreaterThanOrEqual(118);
    expect(on.bpm).toBeLessThanOrEqual(122);
    expect(on.cutsOnBeat).toBe(1);
    const off = await readBeats(f, [2.25, 4.25, 6.25]);
    expect(off.cutsOnBeat).toBe(0);
  });
  it("finds no tempo in silence", async () => {
    const f = path.join(r.root, "quiet.mp4");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
      "anullsrc=r=8000:cl=mono", "-f", "lavfi", "-i",
      "color=c=black:size=64x64:rate=10", "-t", "6", "-pix_fmt", "yuv420p",
      f]);
    expect((await readBeats(f, [2])).bpm).toBeNull();
  });
});
