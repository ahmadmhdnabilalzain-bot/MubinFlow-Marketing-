// A film re-times itself to the voice: one composition, an English
// and an Arabic timing of the same script, and every refusal.
import { describe, expect, it } from "vitest";
import { marketingStudioValidate } from "@payroll/marketing-studio";
import {
  MAX_HOLD_SECONDS, MIN_HOLD_SECONDS, retime, withoutAnchors,
  type LineTiming,
} from "../src/retime";

const FPS = 30;
const pic = { source: "scene" };
const word = (text: string, from: number, to: number) =>
  ({ text, lang: "en", from, to });

/** Three scenes over a background, one caption per scene, a join and
 * sound events, all drawn for a voice of 3 x 3 s. */
const base = () => ({
  canvas: { width: 64, height: 64, fps: FPS, frames: 270 },
  safe: { top: 0, bottom: 0, left: 0, right: 0 },
  fonts: [{ id: "f", lang: "en", weight: 400, file: "f.woff2" }],
  sources: [{ id: "scene", kind: "footage",
    path: "../assets/standin/scene.webm" }],
  tracks: [
    { id: "bg", clips: [{ id: "bg", component: "picture", from: 0,
      to: 269, props: pic }] },
    { id: "scenes", clips: [
      { id: "s1", component: "picture", from: 0, to: 95, props: pic },
      { id: "s2", component: "picture", from: 90, to: 179, props: pic },
      { id: "s3", component: "picture", from: 180, to: 269, props: pic }] },
    { id: "words", clips: [
      { id: "c1", component: "caption", from: 0, to: 89, props: { words: [
        word("one", 0, 29), word("two", 30, 59), word("three", 60, 89)] } },
      { id: "c2", component: "caption", from: 90, to: 179, props: {
        words: [word("four", 0, 44), word("five", 45, 89)] } }] }],
  anchors: { s1: "l1", c1: "l1", s2: "l2", c2: "l2", s3: "l3" },
  joins: [{ id: "j1", kind: "dissolve", out: "s1", in: "s2", at: 90,
    frames: 6, props: {} }],
  soundEvents: [
    { event: "bed", at: 0 },
    { event: "whoosh", at: 3, line: "l2" },
    { event: "hit", at: 7.5, line: "l3" }],
});

const english: LineTiming[] = [
  { line: "l1", start: 0.4, end: 3.1 }, { line: "l2", start: 3.5, end: 6.2 },
  { line: "l3", start: 6.6, end: 9.4 }];
const arabic: LineTiming[] = [
  { line: "l1", start: 0.5, end: 4.4 }, { line: "l2", start: 4.9, end: 8.8 },
  { line: "l3", start: 9.4, end: 13.2 }];

const must = (r: ReturnType<typeof retime>) => {
  if (!r.ok) throw new Error(r.refusals.join("; "));
  return r;
};
type Clip = { id: string; from: number; to: number;
  props: { words?: { from: number; to: number }[] } };
const clips = (c: Record<string, unknown>) => (c.tracks as
  { clips: Clip[] }[]).flatMap((t) => t.clips);
const clip = (c: Record<string, unknown>, id: string) =>
  clips(c).find((k) => k.id === id) as Clip;
const near = (frames: number, seconds: number) =>
  expect(Math.abs(frames - seconds * FPS)).toBeLessThanOrEqual(1);

describe("a film re-timed to the voice", () => {
  it("lands scenes on the lines of both voices", () => {
    for (const [timing, last] of [[english, 9.4 + 0.6],
      [arabic, 13.2 + 0.6]] as const) {
      const c = must(retime(base(), timing)).composition;
      timing.slice(1).forEach((t, i) => near(
        clip(c, `s${i + 2}`).from, t.start));
      expect(clip(c, "s1").from).toBe(0);
      near(clip(c, "s3").to + 1, last);
      expect((c.canvas as { frames: number }).frames)
        .toBe(clip(c, "s3").to + 1);
      expect(clip(c, "bg").to + 1).toBe(
        (c.canvas as { frames: number }).frames);
    }
  });

  it("moves captions and their words with the scene", () => {
    const c = must(retime(base(), arabic)).composition;
    const cap = clip(c, "c2");
    expect(cap.from).toBe(clip(c, "s2").from);
    expect(cap.to).toBe(clip(c, "s2").to);
    const words = cap.props.words ?? [];
    expect(words[0]?.from).toBe(0);
    expect(words[1]?.to).toBe(cap.to - cap.from);
    expect(words[1]?.from).toBeGreaterThan(words[0]?.to ?? 0);
  });

  it("moves sound events and joins with their scene", () => {
    for (const timing of [english, arabic]) {
      const c = must(retime(base(), timing)).composition;
      const ev = c.soundEvents as { at: number }[];
      expect(ev[0]?.at).toBe(0);
      near((ev[1]?.at ?? 0) * FPS, (timing[1]?.start ?? 0));
      const l3 = timing[2] as LineTiming;
      const window = l3.end + 0.6 - l3.start;
      near((ev[2]?.at ?? 0) * FPS, l3.start + 1.5 * window / 3);
      expect((c.joins as { at: number }[])[0]?.at)
        .toBe(clip(c, "s2").from);
    }
  });

  it("reports every change and does not touch its input", () => {
    const input = base();
    const before = JSON.stringify(input);
    const r = must(retime(input, arabic));
    expect(JSON.stringify(input)).toBe(before);
    const kinds = r.report.map((c) => c.kind);
    for (const k of ["film", "scene", "caption", "sound", "join"]) {
      expect(kinds).toContain(k);
    }
    expect(r.report.find((c) => c.id === "s2")).toMatchObject({
      line: "l2", before: "90-179" });
  });

  it("gives the studio a composition it accepts", () => {
    const c = must(retime(base(), arabic)).composition;
    const { soundEvents: _s, ...rest } = c;
    const clean = JSON.parse(withoutAnchors(JSON.stringify(rest)));
    expect(clean.anchors).toBeUndefined();
    expect(clip(clean, "s1").to).toBeGreaterThanOrEqual(
      clip(clean, "s2").from + 5);
    const v = marketingStudioValidate(clean);
    expect(v.ok ? "" : JSON.stringify(v.refusals)).toBe("");
  });
});

describe("a voice the film cannot follow is refused by name", () => {
  const refused = (c: Record<string, unknown>, t: LineTiming[]) => {
    const r = retime(c, t);
    if (r.ok) throw new Error("expected a refusal");
    return r.refusals.join("; ");
  };

  it("a line with no timing", () => {
    expect(refused(base(), english.slice(0, 2))).toMatch(/line "l3" has no /);
    const bad = [...english.slice(0, 2), { line: "l3", start: 7, end: 7 }];
    expect(refused(base(), bad)).toMatch(/line "l3" has no usable timing/);
  });

  it("a voice line no scene follows, and a line given twice", () => {
    const more = [...english, { line: "l9", start: 10, end: 11 }];
    expect(refused(base(), more)).toMatch(/voice line "l9" has no scene/);
    expect(refused(base(), [...english, english[0] as LineTiming]))
      .toMatch(/"l1" is given twice/);
  });

  it("a scene held too short or too long", () => {
    const quick = [{ line: "l1", start: 0, end: 0.5 },
      { line: "l2", start: 0.6, end: 3 }, { line: "l3", start: 3.2, end: 6 }];
    expect(refused(base(), quick)).toMatch(
      new RegExp(`line "l1" gives its scene .* ${MIN_HOLD_SECONDS} to`));
    const slow = [...english.slice(0, 2),
      { line: "l3", start: 6.6, end: 6.6 + MAX_HOLD_SECONDS + 3 }];
    expect(refused(base(), slow)).toMatch(/line "l3" gives its scene/);
  });

  it("lines that overlap", () => {
    const t = [{ line: "l1", start: 0.4, end: 4 },
      { line: "l2", start: 3.5, end: 6.2 }, english[2] as LineTiming];
    expect(refused(base(), t)).toMatch(
      /line "l2" starts before line "l1" ends/);
  });

  it("no anchors, a bad anchor, composed cues, a sound off the film", () => {
    const none = { ...base(), anchors: {} };
    expect(refused(none, english)).toMatch(/no scene is anchored/);
    const lost = { ...base(), anchors: { zz: "l1" } };
    expect(refused(lost, english)).toMatch(/"zz" is not a clip/);
    const cued = { ...base(), cues: [{ id: "q" }] };
    expect(refused(cued, english)).toMatch(/composed cues/);
    const late = base();
    late.soundEvents.push({ event: "tick", at: 20 } as never);
    expect(refused(late, english)).toMatch(
      /soundEvents\[3\] \(tick\) would land at 20\.00 s/);
  });
});
