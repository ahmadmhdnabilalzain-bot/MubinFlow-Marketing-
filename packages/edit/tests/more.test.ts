// Speed, holds, reverses, the refusals, and the service the tools sit
// on, with files as references.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { conformClip } from "../src/conform";
import { layout } from "../src/layout";
import { lookAt } from "../src/look";
import { MARKETING_EDIT_NEEDS, marketingEditRefuse } from "../src/index";
import { draftEngine, type FinishingEngine } from "../src/finishing";
import { createEditService, type EditFiles } from "../src/service";
import { ease, speedAt } from "../src/speed";
import { readTimeline, videoTrack, type Timeline } from "../src/timeline";
import { music } from "./support/music";
import { OUT, SET, plain, useSet, work } from "./support/env";

useSet();

function tl(items: Record<string, unknown>[]): Timeline {
  const r = readTimeline({ canvas: { width: 480, height: 270, fps: 30 },
    sources: [{ id: "a1", path: SET.a1 as string }],
    tracks: [{ id: "v1", kind: "video", items: items.map((x, i) => ({
      id: `k${i + 1}`, source: "a1", in: 0, out: 2, ...x })) }] });
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return r.timeline;
}

async function seconds(t: Timeline, dir: string) {
  const p = layout(t)[0]!;
  const f = await conformClip(t, p, SET.a1 as string, dir);
  return (await lookAt(f, { scan: false })).info.seconds;
}

describe("speed, hold and reverse", () => {
  it("lays out a ramp as longer than its source and eases", async () => {
    const t = tl([{ ramp: { at: 0.5, seconds: 0.4, to: 40, ease:
      "sineInOut" } }]);
    const c = videoTrack(t)?.items[0];
    expect(speedAt(100, c?.ramp, 0.2)).toBe(100);
    expect(speedAt(100, c?.ramp, 0.7)).toBeCloseTo(70, 0);
    expect(speedAt(100, c?.ramp, 2)).toBeCloseTo(40, 5);
    expect(ease("sineInOut", 0.5)).toBeCloseTo(0.5, 2);
    const s = await seconds(t, work("ramp"));
    // 0.5 s at full, 0.4 s easing down (0.28 s of source), then the
    // other 1.22 s of source at 40 per cent: 3.95 s.
    expect(Math.abs(s - 3.95)).toBeLessThan(0.1);
  });

  it("plays at half speed, holds a frame, and reverses", async () => {
    expect(await seconds(tl([{ speed: 50 }]), work("half"))).toBeCloseTo(4,
      0);
    expect(await seconds(tl([{ hold: 1.5, effect: "freeze" }]),
      work("hold"))).toBeCloseTo(
      1.5, 0);
    expect(await seconds(tl([{ reverse: true }]), work("rev"))).toBeCloseTo(
      2, 0);
  });
});

describe("what needs more than this is refused", () => {
  it("names what would do each, and that none is connected", () => {
    for (const k of MARKETING_EDIT_NEEDS) {
      const r = marketingEditRefuse(k);
      expect(r.ok).toBe(false);
      expect(r.code).toBe("not-connected");
      if (["enlarge", "newframes", "removal"].includes(k)) {
        // no such service is used, so none is named (see refuse.ts)
        expect(r.whatDoesIt).toMatch(/no service/);
        expect(r.adapterTakes).toBe("nothing");
        continue;
      }
      expect(r.whatDoesIt.length).toBeGreaterThan(30);
      expect(r.adapterTakes.length).toBeGreaterThan(10);
    }
    expect(MARKETING_EDIT_NEEDS).toHaveLength(6);
  });
});

/** Files as references: a folder, `ref` is a name inside it. */
function port(dir: string): EditFiles {
  const known = new Map<string, string>();
  return {
    local: async (r) => (r.startsWith("set/") ? SET[r.slice(4)] ?? null
      : known.get(r) ?? null),
    keep: async (file) => {
      const ref = `kept/${path.basename(path.dirname(file))}-${
        path.basename(file)}`;
      known.set(ref, file);
      return ref;
    } };
}

describe("the service behind the tools", () => {
  it("looks, tries a change, refuses, and renders stills", async () => {
    const dir = work("service");
    const svc = createEditService({ files: port(dir), work: dir });
    const look = await svc.look({ piece: "p1", sources: [
      { id: "a", ref: "set/a1" }, { id: "b", ref: "set/a2" }],
    align: true, times: [0.5, 1.5] });
    expect(look.ok).toBe(true);
    const o = look as { align?: { offsetSec: number }[] };
    expect(Math.abs((o.align?.[0]?.offsetSec as number) + 0.45))
      .toBeLessThan(0.034);
    const sp = await svc.look({ piece: "p1", sources: [
      { id: "a", ref: "set/a1" }], speech: true });
    expect(sp).toMatchObject({ ok: false, code: "not-connected",
      kind: "speech" });
    const base = plain(["dark"]);
    const sources = base.sources.map((s) => ({ ...s,
      path: `set/${s.id}` }));
    const timeline = { ...base, sources };
    const t = await svc.try({ piece: "p1", timeline, op: { op: "expose",
      clip: "c-dark" } });
    expect(t).toMatchObject({ ok: true });
    const r = t as unknown as { timeline: unknown; report: { grade: {
      exposure: number } } };
    expect(r.report.grade.exposure).toBeGreaterThan(1);
    const bad = await svc.try({ piece: "p1", timeline, op: { op: "refuse",
      need: "relight" } });
    expect(bad).toMatchObject({ ok: false, kind: "relight" });
    const st = await svc.render({ piece: "p1", timeline: r.timeline,
      mode: "stills", times: [0.5, 1.5] });
    expect(st).toMatchObject({ ok: true, draft: true,
      engine: { id: "ffmpeg-draft", tier: "draft" } });
    expect((st as { frames: unknown[] }).frames).toHaveLength(2);
    expect(fs.existsSync(OUT)).toBe(true);
  });

  it("cuts: split, order, choose, takes and a cut on the beat", async () => {
    const dir = work("service-cut");
    const svc = createEditService({ files: port(dir), work: dir });
    const base = plain(["a1", "a2", "a3"], {}, 1.5, 0.4);
    const bed = await music(120, 0.12, 8);
    const timeline = { ...base, sources: [...base.sources.map((s) => ({
      ...s, path: `set/${s.id}` })), { id: "bed", path: "set/bed" }] };
    const files = port(dir);
    const local = files.local;
    files.local = async (r) => (r === "set/bed" ? bed : local(r));
    const s2 = createEditService({ files, work: dir });
    const sp = await s2.try({ piece: "p2", timeline, op: { op: "split",
      clip: "c-a1", at: 0.6 } });
    expect(sp).toMatchObject({ ok: true });
    const t2 = (sp as unknown as { timeline: unknown }).timeline;
    const bc = await s2.try({ piece: "p2", timeline: t2, op: { op:
      "beat-cut", music: "bed", within: 0.25 } });
    expect((bc as unknown as { report: { bpm: number } }).report.bpm)
      .toBeCloseTo(120, -1);
    const tk = await s2.try({ piece: "p2", timeline, op: { op: "takes",
      takes: [{ id: "t1", source: "a1" }, { id: "t2", source: "a2" }] } });
    expect(tk).toMatchObject({ ok: true });
    const ch = await s2.try({ piece: "p2", timeline, op: { op: "choose",
      shot: "move", takes: ["a1", "a2"], chosen: "a2",
      why: "better framing of the move" } });
    expect((ch as unknown as { timeline: { decisions: unknown[] } })
      .timeline.decisions).toHaveLength(1);
  });

  it("takes another engine behind the same interface", async () => {
    const dir = work("service-engine");
    const calls: string[] = [];
    const engine: FinishingEngine = { ...draftEngine, info: { id: "pro",
      tier: "professional", note: "stand-in for the test" },
    render: async (t, o) => { calls.push("render");
      const r = await draftEngine.render(t, o);
      return r.ok ? { ...r, engine: engine.info } : r; } };
    const svc = createEditService({ files: port(dir), work: dir, engine });
    const base = plain(["a1"]);
    const timeline = { ...base, sources: base.sources.map((s) => ({ ...s,
      path: `set/${s.id}` })) };
    const r = await svc.render({ piece: "p3", timeline, mode: "stills",
      times: [0.5] });
    expect(r).toMatchObject({ ok: true, draft: false,
      engine: { id: "pro", tier: "professional" } });
    expect(calls).toEqual(["render"]);
  });

  it("refuses input outside its bounds", async () => {
    const dir = work("service-bounds");
    const svc = createEditService({ files: port(dir), work: dir });
    const r = await svc.render({ piece: "p1", timeline: {}, mode: "final" });
    expect(r).toMatchObject({ ok: false, code: "invalid-input" });
    const l = await svc.look({ piece: "p1", sources: [], times: [] });
    expect(l).toMatchObject({ ok: false, code: "invalid-input" });
  });
});
