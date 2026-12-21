import { describe, expect, it } from "vitest";
import {
  addDraft, batchPlan, joinVoices, lockAsset, planVoices, storyboard,
  type Registry, type Storyboard, type Supply,
} from "../src";
import { speechSeconds } from "../src/speech-timing";
import type { FilmGuard } from "../src/film-chain-guard";

const SCRIPT = `Title: The Date Jar
Outline: A baker finds her grandmother's jar.
Character: Noor (28): a baker, warm and quick
Character: Sami (30): her brother
INT. SHOP - DAY
Cast: Noor, Sami
> Noor walks to the counter and lifts the jar.
Noor: Not this one. It was my grandmother's.
`;
const LONG = SCRIPT.split("\nNoor:")[0] + "\nNoor: "
  + Array(60).fill("Come and taste the dates").join(" today, ")
  + ".\n";
const supply: Supply = {
  Noor: { references: ["refs/noor.png"],
    bible: { face: "oval face", hair: "black plait", build: "slim",
      skin: "olive", wardrobe: "navy apron", signature: "silver ring" } },
  Sami: { references: ["refs/sami.png"] },
  Shop: { references: ["refs/shop.png"] },
};
const tries = (["angle", "shot-size", "scene-light", "two-shot"] as const)
  .flatMap((d, i) => [0, 1, 2].map((k) => ({ dimension: d,
    file: `t${i}${k}.png`, matches: true })));
const AT = "2026-12-20T10:00:00Z";
function locked(): Registry {
  let reg: Registry = [];
  for (const [id, kind] of [["noor", "character"], ["sami", "character"],
    ["shop", "place"]] as const) {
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
const guard = (): FilmGuard => ({ registry: locked(),
  request: (s) => ({ model: "happy_wan", mode: "t2v",
    fields: { duration: s.seconds, ratio: "16:9" } }),
  need: (s) => ({ shot: s.id, needs: ["text-to-video"],
    seconds: s.seconds, ratio: "16:9" }),
  estimate: () => 10 });

function board(script = SCRIPT, voiced = true, o = {}): Storyboard {
  const r = storyboard(script, { supply, ...o });
  if (!r.ok) throw new Error(r.message);
  if (voiced) for (const c of r.board.sheet.characters) {
    c.voice = { id: `voice-${c.id}-01`, language: "en" };
  }
  return r.board;
}
const plan = (b: Storyboard) => {
  const r = batchPlan(b, guard(), { voice: true });
  if (!r.ok) throw new Error(r.message);
  return r;
};
const said = (b: Storyboard) => b.shots.find((s) => s.line)!;
const exact = (b: Storyboard) => speechSeconds(said(b).line!.text,
  "standard");

describe("the voice stage of the batch", () => {
  it("makes a speaking shot wait for its voice job", () => {
    const b = board(); const p = plan(b);
    const sid = said(b).id;
    const v = p.jobs.find((j) => j.id === `voice-${sid}`)!;
    expect(v.stage).toBe("voice");
    expect(v.voiceId).toBe("voice-noor-01");
    const video = p.jobs.find((j) => j.id === `video-${sid}`)!;
    expect(video.needs).toContain(v.id);
    const wave = (id: string) => p.waves.findIndex((w) => w.includes(id));
    expect(wave(v.id)).toBeLessThan(wave(video.id));
  });
  it("makes no voice job for a silent shot", () => {
    const b = board(); const p = plan(b);
    const silent = b.shots.filter((s) => !s.line).map((s) => s.id);
    expect(silent.length).toBeGreaterThan(0);
    for (const id of silent) {
      expect(p.jobs.some((j) => j.id === `voice-${id}`)).toBe(false);
      expect(p.jobs.find((j) => j.id === `video-${id}`)!.needs
        .some((n) => n.startsWith("voice-"))).toBe(false);
    }
    expect(p.jobs.filter((j) => j.stage === "voice")).toHaveLength(1);
  });
  it("plans no voice unless asked, as before", () => {
    const r = batchPlan(board(SCRIPT, false), guard());
    expect(r.ok && r.jobs.some((j) => j.stage === "voice")).toBe(false);
  });
  it("refuses a speaker with no voice, before any spend", () => {
    const r = batchPlan(board(SCRIPT, false), guard(), { voice: true });
    expect(!r.ok && r.message).toContain("has no voice");
  });
});

describe("a made voice fits its shot", () => {
  const jobs = (b: Storyboard) => {
    const v = planVoices(b.sheet, b.shots);
    if (!v.ok) throw new Error(v.message);
    return v.jobs;
  };
  it("makes the shot at least the voice plus padding", () => {
    const b = board(); const m = { [said(b).id]: exact(b) };
    const r = joinVoices(b, jobs(b), m, { padding: 1 });
    if (!r.ok) throw new Error(r.message);
    const takes = r.board.film.filter((t) => t.id.startsWith(said(b).id));
    const len = takes.reduce((n, t) => n + (t.trim ?? t.seconds), 0);
    expect(len).toBeGreaterThanOrEqual(m[said(b).id]! + 1);
    expect(takes[0]!.voice).toMatchObject({ file: `voice/${said(b).id}.mp3`,
      from: 0 });
  });
  it("splits a shot over the model's limit, never cuts it", () => {
    const b = board(LONG); const id = said(b).id;
    const m = { [id]: speechSeconds(said(b).line!.text, "standard") };
    expect(m[id]).toBeGreaterThan(8);
    const r = joinVoices(b, jobs(b), m);
    if (!r.ok) throw new Error(r.message);
    const takes = r.board.film.filter((t) => t.id.startsWith(id));
    expect(takes.length).toBeGreaterThan(1);
    expect(takes.every((t) => t.seconds <= 8)).toBe(true);
    expect(takes.slice(1).every((t) => t.chain === true)).toBe(true);
    const parts = takes.flatMap((t) => t.voice ? [t.voice] : []);
    expect(parts[0]!.from).toBe(0);
    expect(parts.at(-1)!.to).toBeCloseTo(m[id]!, 5);
    for (const [i, p] of parts.entries()) if (i) {
      expect(p.from).toBeCloseTo(parts[i - 1]!.to, 5);
    }
  });
  it("carries the voice slice onto the video job as its audio", () => {
    const b = board(); const id = said(b).id;
    const r = joinVoices(b, jobs(b), { [id]: exact(b) });
    if (!r.ok) throw new Error(r.message);
    const p = batchPlan(r.board, guard(), { voice: true });
    if (!p.ok) throw new Error(p.message);
    const v = p.jobs.find((j) => j.id === `video-${id}`)!;
    expect(v.audio).toMatchObject({ file: `voice/${id}.mp3` });
    expect(v.needs).toContain(`voice-${id}`);
  });
  it("refuses a voice that is missing or off its script's time", () => {
    const b = board(); const id = said(b).id;
    const none = joinVoices(b, jobs(b), {});
    expect(!none.ok && none.message).toContain(`shot ${id}`);
    const off = joinVoices(b, jobs(b), { [id]: exact(b) * 3 });
    expect(off.ok).toBe(false);
  });
});
