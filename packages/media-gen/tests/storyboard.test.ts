import { describe, expect, it } from "vitest";
import {
  addDraft, batchPlan, groupShots, lockAsset, planStoryboard, readScript,
  runTime, shotCsv, shotTable, storyboard, toSheet, Sheet,
  type Registry, type Storyboard, type Supply,
} from "../src";
import type { FilmGuard } from "../src/film-chain-guard";

const SCRIPT = `Title: The Date Jar
Outline: A baker finds her grandmother's jar.
Character: Noor (28): a baker, warm and quick
Character: Sami (30): her brother
INT. SHOP - DAY
Cast: Noor, Sami
> Noor walks to the counter and lifts the jar.
[Later that morning]
Sami: (teasing) You never sell the good ones, do you?
Noor: Not this one. It was my grandmother's.
EXT. ROOFTOP - NIGHT
△ Noor opens the jar and looks at the city skyline.
`;
const supply: Supply = {
  Noor: { references: ["refs/noor.png"],
    bible: { face: "oval face", hair: "black plait", build: "slim",
      skin: "olive", wardrobe: "navy apron", signature: "silver ring" } },
  Sami: { references: ["refs/sami.png"] },
  Shop: { references: ["refs/shop.png"] },
  Rooftop: { references: ["refs/roof.png"] },
};

function board(o = {}): Storyboard {
  const r = storyboard(SCRIPT, { supply, ...o });
  if (!r.ok) throw new Error(r.message);
  return r.board;
}

const dims = ["angle", "shot-size", "scene-light", "two-shot"] as const;
const tries = Array.from({ length: 10 }, (_, i) => ({
  dimension: dims[i % 4]!, file: `t${i}.png`, matches: true }));
const AT = "2026-12-10T10:00:00Z";

function locked(ids: [string, "character" | "place"][]): Registry {
  let reg: Registry = [];
  for (const [id, kind] of ids) {
    const a = addDraft(reg, id, kind, id);
    if (!a.ok) throw new Error(a.message);
    const l = lockAsset(a.registry, id, kind === "character"
      ? { kind: "tries", tries, at: AT }
      : { kind: "reader", model: "blind-reader-1", passed: true,
        why: "same", pictures: 2, at: AT });
    if (!l.ok) throw new Error(l.message);
    reg = l.registry;
  }
  return reg;
}
const ALL = locked([["noor", "character"], ["sami", "character"],
  ["shop", "place"], ["rooftop", "place"]]);

function guard(over: Partial<FilmGuard> = {}): FilmGuard {
  return { registry: ALL,
    request: (s) => ({ model: "wan_3_0", mode: "default",
      fields: { duration: s.seconds, ratio: "16:9" } }),
    need: (s) => ({ shot: s.id, needs: ["text-to-video"],
      seconds: s.seconds, ratio: "16:9" }),
    estimate: () => 10, ...over };
}

describe("reading a script", () => {
  it("finds title, people, scenes, speech and captions", () => {
    const r = readScript(SCRIPT);
    if (!r.ok) throw new Error(r.message);
    expect(r.doc.title).toBe("The Date Jar");
    expect(r.doc.people.map((p) => p.name)).toEqual(["Noor", "Sami"]);
    expect(r.doc.scenes).toHaveLength(2);
    expect(r.doc.scenes[0]!.inside).toBe(true);
    expect(r.doc.scenes[1]!.time).toBe("night");
    expect(r.doc.scenes[0]!.beats.map((b) => b.kind)).toEqual(
      ["action", "caption", "line", "line"]);
  });
  it("adds a speaker with no Character line, and cast by name", () => {
    const r = readScript("INT. SHOP - DAY\nLina: hello\n> Lina waves.");
    if (!r.ok) throw new Error(r.message);
    expect(r.doc.people.map((p) => p.name)).toEqual(["Lina"]);
  });
  it("refuses text before a scene, or no scene, or an empty one", () => {
    expect(readScript("> hello").ok).toBe(false);
    expect(readScript("Title: x").ok).toBe(false);
    expect(readScript("INT. SHOP - DAY").ok).toBe(false);
  });
  it("reads full-width colons and the triangle action mark", () => {
    const r = readScript("INT. 店 - DAY\n△ 他走进来。\nAli：你好");
    if (!r.ok) throw new Error(r.message);
    expect(r.doc.scenes[0]!.beats[1]).toMatchObject({ kind: "line" });
  });
});

describe("the shot list", () => {
  it("opens each scene wide and covers each beat", () => {
    const b = board();
    const first = b.shots.filter((s) => s.scene === "s1");
    expect(first[0]!.size).toBe("wide");
    expect(first).toHaveLength(4);
    expect(b.shots.find((s) => s.id === "s2-1")!.move).toBe("crane");
  });
  it("uses a detail close-up and a track for action cues", () => {
    const s = board().shots.find((x) => x.id === "s1-2")!;
    expect(s.size).toBe("close-up");
    expect(s.move).toBe("track");
  });
  it("keeps speech and captions for the voice, not the picture", () => {
    const b = board();
    const talk = b.shots.find((s) => s.line?.who === "Sami")!;
    expect(talk.caption).toBe("Later that morning");
    const p = b.film.find((s) => s.id === talk.id)!.prompt;
    expect(p).not.toContain("good ones");
    expect(p).toContain("Sami speaks, teasing");
  });
  it("lengthens a line with its words and caps it", () => {
    const b = board();
    const s = b.shots.find((x) => x.id === "s1-4")!;
    expect(s.seconds).toBeGreaterThan(2);
    expect(runTime(b.shots)).toBeGreaterThan(10);
  });
});

describe("the planned film", () => {
  it("is accepted by the film planner", () => {
    const r = planStoryboard(board(), guard());
    if (!r.ok) throw new Error(r.message);
    expect(r.shots).toHaveLength(board().film.length);
    const s = r.shots.find((x) => x.id === "s1-2")!;
    expect(s.references.map((x) => x.file)).toContain("refs/noor.png");
    expect(s.looks.some((l) => l.startsWith("grade:"))).toBe(true);
  });
  it("chains shots inside a scene, not across scenes", () => {
    const r = planStoryboard(board(), guard());
    if (!r.ok) throw new Error(r.message);
    const by = (id: string) => r.shots.find((x) => x.id === id)!;
    expect(by("s1-1").firstFrameOf).toBeNull();
    expect(by("s1-2").firstFrameOf).toBe("s1-1");
    expect(by("s2-1").firstFrameOf).toBeNull();
  });
  it("writes the bible anchors into the prompt", () => {
    const p = board().film.find((s) => s.id === "s1-2")!.prompt;
    expect(p).toContain("face: oval face");
    expect(p).toContain("signature: silver ring");
  });
  it("lists the pictures and anchors still missing", () => {
    const b = board({ supply: { Noor: supply.Noor! } });
    expect(b.needs).toEqual(["character:sami", "place:shop",
      "place:rooftop"]);
    expect(b.gaps).toContain("Sami:face");
    expect(b.gaps).not.toContain("Noor:face");
    const r = planStoryboard(b, guard());
    expect(r.ok).toBe(false);
  });
  it("joins pieces that would fall below the minimum", () => {
    const b = board({ maxTake: 2, model: "wan_3_0", mode: "default" });
    expect(b.film.find((s) => s.id.startsWith("s1-2"))?.id).toBe("s1-2");
    expect(b.film.every((s) => s.seconds >= 2)).toBe(true);
    expect(planStoryboard(b, guard({ request: (s) => ({
      model: "wan_3_0", mode: "default",
      fields: { duration: s.seconds } }) })).ok).toBe(true);
  });
  it("refuses a take below the model the guard picks", () => {
    const b = board({ model: "wan_3_0", mode: "default" });
    const g = guard({ request: (s) => ({ model: "seedance_2_0",
      mode: "default", fields: { duration: s.seconds } }) });
    const r = planStoryboard(b, g);
    expect(!r.ok && r.message).toMatch(/duration/);
  });
  it("refuses an unknown style, in words", () => {
    const r = storyboard(SCRIPT, { style: "oil" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain("realistic");
  });
  it("switches the visual style by one word", () => {
    const p = board({ style: "stop-motion" }).film[0]!.prompt;
    expect(p).toContain("stop-motion puppets");
  });
  it("refuses a bad reference path through the sheet", () => {
    const r = storyboard(SCRIPT, { supply: { Noor: {
      references: ["../../etc/passwd"] } } });
    expect(r.ok).toBe(false);
  });
  it("makes a request sheet a provider call can take", () => {
    const r = planStoryboard(board(), guard());
    if (!r.ok) throw new Error(r.message);
    const sh = toSheet(r.shots[0]!);
    if (typeof sh === "string") throw new Error(sh);
    expect(Sheet.safeParse(sh).success).toBe(true);
  });
});

function planned(b: Storyboard, g = guard()) {
  const r = batchPlan(b, g, { parallel: 3 });
  if (!r.ok) throw new Error(r.message);
  return r;
}

describe("the batch plan", () => {
  it("sends only reference jobs while pictures are due", () => {
    const b = board({ supply: { Noor: supply.Noor! } });
    const plan = planned(b);
    expect(plan.jobs.map((j) => j.id)).toEqual(["ref-sami", "ref-shop",
      "ref-rooftop"]);
    expect(plan.held).toEqual(b.film.map((s) => s.id));
    expect(plan.checks).toBeUndefined();
  });
  it("waits chains on the shot before, after the checks", () => {
    const plan = planned(board());
    const v = plan.jobs.find((j) => j.id === "video-s1-2")!;
    expect(v.needs).toContain("video-s1-1");
    expect(plan.checks?.models["s1-1"]).toBeTruthy();
    const wave = (id: string) =>
      plan.waves.findIndex((w) => w.includes(id));
    expect(wave("video-s1-1")).toBeLessThan(wave("video-s1-2"));
    expect(plan.waves.flat()).toHaveLength(plan.jobs.length);
    expect(plan.waves.every((w) => w.length <= 3)).toBe(true);
  });
  it("needs no reference jobs when pictures are supplied", () => {
    const plan = planned(board());
    expect(plan.jobs.some((j) => j.stage === "reference")).toBe(false);
    expect(plan.jobs.every((j) => j.tries === 2)).toBe(true);
  });
  it("returns no jobs when an asset is not locked", () => {
    const r = batchPlan(board(), guard({ registry: [] }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain("refused before spend");
  });
  it("returns no jobs when a shot breaks a rule", () => {
    const g = guard({ request: () => ({ model: "seedance_2_5",
      mode: "t2v", fields: { duration: 99 } }) });
    const r = batchPlan(board(), g);
    expect(!r.ok && r.message).toMatch(/shot "s1-1".*duration/);
  });
});

describe("the checks on the storyboard path", () => {
  it("refuses an unlocked asset before planning", () => {
    const r = planStoryboard(board(), guard({ registry: [] }));
    expect(!r.ok && r.message).toContain("refused before spend");
  });
  it("cuts every take at or above the model minimum", () => {
    for (const [model, mode, min] of [["seedance_2_5", "t2v", 4],
      ["kling3_0", "default", 3], ["wan_3_0", "default", 2]] as const) {
      const b = board({ model, mode });
      expect(b.film.every((s) => s.seconds >= min)).toBe(true);
      const g = guard({ request: (s) => ({ model, mode,
        fields: { duration: s.seconds } }) });
      expect(planStoryboard(b, g).ok).toBe(true);
    }
  });
  it("marks a lengthened take with the length the edit keeps", () => {
    const b = board();
    const longer = b.film.filter((s) => s.trim !== undefined);
    expect(longer.length).toBeGreaterThan(0);
    expect(longer.every((s) => s.trim! < s.seconds)).toBe(true);
    const r = batchPlan(b, guard());
    if (!r.ok) throw new Error(r.message);
    const j = r.jobs.find((x) => x.id === `video-${longer[0]!.id}`)!;
    expect(j.trim).toBe(longer[0]!.trim);
    expect(j.seconds).toBe(longer[0]!.seconds);
  });
  it("refuses a longest take below the model minimum", () => {
    const r = storyboard(SCRIPT, { supply, maxTake: 3 });
    expect(!r.ok && r.message).toMatch(/no less than 4 s/);
  });
  it("keeps the chosen models and lint warnings on the plan", () => {
    const r = planStoryboard(board(), guard());
    if (!r.ok) throw new Error(r.message);
    expect(Object.keys(r.checks!.models)).toHaveLength(r.shots.length);
  });
  it("does not reach the checks while pictures are due", () => {
    let called = 0;
    const g = guard({ request: (s) => { called++; return {
      model: "seedance_2_5", mode: "t2v",
      fields: { duration: s.seconds } }; } });
    const b = board({ supply: { Noor: supply.Noor! } });
    expect(planStoryboard(b, g).ok).toBe(false);
    expect(called).toBe(0);
  });
});

describe("clips of several shots", () => {
  it("groups within a scene and the limits", () => {
    const r = planStoryboard(board(), guard());
    if (!r.ok) throw new Error(r.message);
    const g = groupShots(r.shots);
    if (!g.ok) throw new Error(g.message);
    expect(g.groups.length).toBeGreaterThanOrEqual(2);
    for (const x of g.groups) {
      expect(x.seconds).toBeLessThanOrEqual(15);
      expect(x.files.length).toBeLessThanOrEqual(9);
      expect(new Set(x.shots.map((s) => s.split("-")[0])).size).toBe(1);
    }
    expect(g.groups[0]!.prompt).toContain("Shot 1 (0-");
  });
  it("refuses a shot that cannot fit a clip", () => {
    const r = planStoryboard(board(), guard());
    if (!r.ok) throw new Error(r.message);
    const g = groupShots(r.shots, { seconds: 1, pictures: 9,
      promptChars: 5000 });
    expect(g.ok).toBe(false);
  });
});

describe("export", () => {
  it("writes markdown and CSV with every shot", () => {
    const b = board();
    expect(shotTable(b.shots).split("\n")).toHaveLength(b.shots.length + 2);
    const csv = shotCsv(b.shots).split("\n");
    expect(csv[0]).toContain("size");
    expect(csv).toHaveLength(b.shots.length + 1);
  });
});
