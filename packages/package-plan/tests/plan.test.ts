import { describe, expect, it } from "vitest";
import { BeatsRefused, checkBeats, planMix, planPackage, total,
  type Beat, type WriteRequest, type Writer } from "../src";

const beat = (t: number, voice = "A cot for every night"): Beat =>
  ({ t, picture: "cot in a sunlit room", voice, text: "Cot" });

/** Recorded writer: valid beats for every kind. */
const recorded: Writer = {
  async write(r: WriteRequest) {
    const hook = `Stop: ${r.topic}`;
    const cover = "Safe cots, Dubai";
    if (r.kind === "picture") return { hook, cover, beats: [beat(0, "")] };
    if (r.kind === "carousel" || r.kind === "story") {
      return { hook, cover, beats: Array.from({ length: r.slides! },
        (_, i) => beat(i, "")) };
    }
    return { hook, cover, beats: [beat(0, "Sleep safe"), beat(2),
      beat(10), beat(16)] };
  },
};

const count = (s: { kind: string }[], k: string) =>
  s.filter((x) => x.kind === k).length;

describe("package sizes", () => {
  it.each([["twice-a-week", 9], ["four-a-week", 17], ["daily", 30]] as const)
  ("%s gives %i specs", async (pkg, n) => {
    const specs = await planPackage(pkg, recorded, {}, ["x"], ["en"]);
    expect(specs).toHaveLength(n);
    expect(count(specs, "motion")).toBeGreaterThanOrEqual(1);
    expect(new Set(specs.map((s) => s.id)).size).toBe(n);
  });

  it("films carry voice and music, stills do not", async () => {
    const specs = await planPackage("twice-a-week", recorded, {}, ["x"],
      ["en"]);
    for (const s of specs) {
      const film = s.kind === "reel" || s.kind === "motion";
      expect(s.music).toBe(film);
      expect(s.voice !== null).toBe(film);
      expect(s.durationS).toBe(film ? 20 : null);
    }
  });
});

describe("the study moves the mix", () => {
  it("no findings keeps the base mix", () => {
    expect(planMix("four-a-week")).toEqual(
      { reel: 6, motion: 2, carousel: 4, picture: 5 });
  });
  it("weak rivals and client gaps add pieces", () => {
    const m = planMix("daily", { rivalWeakness: { motion: 0.9 },
      clientGaps: ["carousel"] });
    expect(m.motion).toBeGreaterThan(4);
    expect(total(m)).toBe(30);
  });
  it("never removes the last motion piece", () => {
    const m = planMix("twice-a-week", { rivalWeakness: { picture: 1 } });
    expect(m.motion).toBeGreaterThanOrEqual(1);
    expect(total(m)).toBe(9);
  });
  it("changes the specs a package gives", async () => {
    const a = await planPackage("four-a-week", recorded, {}, ["x"],
      ["en"]);
    const b = await planPackage("four-a-week", recorded,
      { rivalWeakness: { carousel: 1 } }, ["x"], ["en"]);
    expect(count(b, "carousel")).toBeGreaterThan(count(a, "carousel"));
    expect(b).toHaveLength(17);
  });
});

describe("beat checks", () => {
  const base = { kind: "reel" as const, durationS: 20, slides: null,
    hook: "h", cover: "Safe cots" };
  it("accepts a good list", () => {
    expect(checkBeats({ ...base, beats: [beat(0, "Sleep safe"),
      beat(2), beat(12)] })).toEqual([]);
  });
  it("refuses an overrun", () => {
    const f = checkBeats({ ...base, beats: [beat(0), beat(2),
      beat(21)] });
    expect(f.join()).toMatch(/past 20s/);
  });
  it("refuses a missing hook beat at t=0", () => {
    expect(checkBeats({ ...base, beats: [beat(1), beat(5)] }))
      .toContain("first beat is not at t=0");
  });
  it("refuses too many voice words", () => {
    const long = "one two three four five six seven eight nine ten a b c d e";
    const f = checkBeats({ ...base, beats: [beat(0), beat(2, long), beat(6)] });
    expect(f.join()).toMatch(/words in/);
  });
  it("refuses a slow hook and a wrong slide count", () => {
    expect(checkBeats({ ...base, beats: [beat(0, ""), beat(5)] })
      .join()).toMatch(/hook beat runs/);
    const c = { ...base, kind: "carousel" as const, durationS: null,
      slides: 5 };
    expect(checkBeats({ ...c, beats: [beat(0), beat(1)] }).join())
      .toMatch(/2 beats for 5 slides/);
  });
  it("refuses an unreadable cover", () => {
    const cover = "one two three four five six seven eight";
    expect(checkBeats({ ...base, cover, beats: [beat(0, "")] }).join())
      .toMatch(/cover over/);
  });
  it("planPackage throws on an overrunning writer", async () => {
    const bad: Writer = { async write(r) {
      const w = await recorded.write(r);
      return r.kind === "reel" ? { ...w, beats: [beat(0), beat(30)] } : w;
    } };
    await expect(planPackage("twice-a-week", bad, {}, ["x"], ["en"]))
      .rejects.toBeInstanceOf(BeatsRefused);
  });
});

describe("the plan is in the languages the client chose (5bf)", () => {
  type Spec = { languages: string[]; voice: { lang: string } | null };
  const langs = (s: Spec[]) => [...new Set(s.flatMap((x) =>
    [...x.languages, ...(x.voice ? [x.voice.lang] : [])]))].sort();
  const plan = (l: ("ar" | "en")[]) =>
    planPackage("twice-a-week", recorded, {}, ["x"], l);
  it("is English alone, Arabic alone or both", async () => {
    expect(langs(await plan(["en"]))).toEqual(["en"]);
    expect(langs(await plan(["ar"]))).toEqual(["ar"]);
    expect(langs(await plan(["en", "ar"]))).toEqual(["ar", "en"]);
  });
  it("is never assumed: no answer is refused", async () => {
    await expect(plan([])).rejects.toThrow(/language/);
  });
});

describe("stories sold beside the package (4nm)", () => {
  it("adds them after the count, three frames each", async () => {
    const out = await planPackage("twice-a-week", recorded, {}, ["x"],
      ["en"], 4);
    expect(out).toHaveLength(9 + 4);
    const st = out.filter((p) => p.kind === "story");
    expect(st).toHaveLength(4);
    expect(st.every((p) => p.slides === 3 && p.beats.length === 3
      && p.voice === null && !p.music && p.durationS === null)).toBe(true);
    expect(out.filter((p) => p.kind !== "story")).toHaveLength(9);
  });

  it("refuses a story with the wrong number of frames", async () => {
    const bad = { async write(r: WriteRequest) {
      const w = await recorded.write(r);
      return r.kind === "story" ? { ...w, beats: w.beats.slice(0, 1) } : w;
    } };
    await expect(planPackage("twice-a-week", bad, {}, ["x"], ["en"], 1))
      .rejects.toThrow(/story has 1 beats for 3 slides/);
  });

  it("refuses a count that is not a whole number", async () => {
    await expect(planPackage("twice-a-week", recorded, {}, ["x"], ["en"],
      -1)).rejects.toThrow(/whole number/);
  });
});
