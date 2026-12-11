import { describe, expect, it } from "vitest";
import {
  detectSpikes, spikeBaseline, type SpikeComment,
} from "../../src/marketing/spike-detect";
import { spikeWordHits, SPIKE_WORDS } from "../../src/marketing/spike-words";
import {
  spikeAlarmKey, spikeRelease, spikeGateAutoReply, spikeOverdue, spikeRaise,
  spikeReplyHold,
} from "../../src/marketing/spike-alarm";

const NOW = "2026-12-01T12:30:00.000Z";
const base = spikeBaseline([4, 5, 6, 5, 4, 6, 5, 5, 4, 6, 5, 5], 0.1);
const ago = (min: number) => new Date(Date.parse(NOW) - min * 60_000)
  .toISOString();
const mk = (n: number, o: Partial<SpikeComment> = {}, at = 10):
  SpikeComment[] => Array.from({ length: n }, (_, i) => ({ id: `c${i}`
    + at, platform: "instagram", subject: "post-1", at: ago(at + i % 5),
  text: "nice", ...o }));

describe("baseline", () => {
  it("holds mean and the 95th percentile", () => {
    expect(base.hourlyMean).toBeCloseTo(5, 0);
    expect(base.hourlyP95).toBe(6);
  });
  it("refuses an empty baseline", () => {
    expect(() => spikeBaseline([])).toThrow(/8 weeks/);
  });
});

describe("signals and levels", () => {
  it("is quiet at normal volume", () => {
    expect(detectSpikes(mk(5), { now: NOW, baseline: base })).toEqual([]);
  });
  it("volume alone is a watch, level 1 when a cause is known", () => {
    const [f] = detectSpikes(mk(20), { now: NOW, baseline: base });
    expect(f!.signals).toEqual(["volume"]);
    expect(f!.level).toBe(0);
    const [g] = detectSpikes(mk(20), { now: NOW, baseline: base,
      causeKnown: new Set(["post-1"]) });
    expect(g!.level).toBe(1);
  });
  it("negativity needs 30 negatives and 15 points over baseline", () => {
    const few = mk(29, { negative: true }).concat(mk(1, {}, 20));
    expect(detectSpikes(few, { now: NOW, baseline: base })
      .flatMap((f) => f.signals)).not.toContain("negativity");
    const enough = mk(30, { negative: true });
    const [f] = detectSpikes(enough, { now: NOW, baseline: base });
    expect(f!.signals).toContain("negativity");
    expect(f!.level).toBe(2);
  });
  it("skips negativity when sentiment was not tested", () => {
    const b = spikeBaseline([5, 5, 5], null);
    const r = detectSpikes(mk(30, { negative: true }), { now: NOW,
      baseline: b });
    expect(r[0]!.signals).not.toContain("negativity");
  });
  it("a media voice is level 2 at any volume", () => {
    const [f] = detectSpikes(mk(1, { voice: "media" }), { now: NOW,
      baseline: base });
    expect(f!.level).toBe(2);
  });
  it("volume for 6 hours or press is level 3", () => {
    const sixHours = [0, 1, 2, 3, 4, 5].flatMap((h) =>
      mk(8, { subject: "post-1" }, 5 + h * 60));
    const [f] = detectSpikes(sixHours, { now: NOW, baseline: base });
    expect(f!.level).toBe(3);
    const [p] = detectSpikes(mk(20), { now: NOW, baseline: base,
      pressCoverage: new Set(["post-1"]) });
    expect(p!.level).toBe(3);
  });
  it("one finding per subject, worst first", () => {
    const cs = [...mk(1, { subject: "a", text: "food poisoning" }),
      ...mk(1, { subject: "b", text: "lovely" })];
    const r = detectSpikes(cs, { now: NOW, baseline: base });
    expect(r.map((f) => f.subject)).toEqual(["a"]);
  });
});

describe("trigger words", () => {
  it("find English and Arabic, on whole words", () => {
    expect(spikeWordHits("I got food poisoning here")
      .map((h) => h.topic)).toContain("safety-health");
    expect(spikeWordHits("تسمم بعد الأكل").length).toBeGreaterThan(0);
    expect(spikeWordHits("هذا نصب واحتيال").map((h) => h.topic))
      .toContain("finance");
    expect(spikeWordHits("scampi is lovely")).toEqual([]);
    expect(spikeWordHits("the fireplace")).toEqual([]);
  });
  it("meets spelling variants of alef", () => {
    expect(spikeWordHits("اساءة للدين").length).toBeGreaterThan(0);
    expect(spikeWordHits("إساءة للدين").length).toBeGreaterThan(0);
  });
  it("every entry names its source", () => {
    expect(SPIKE_WORDS.every((w) => w.source.length > 0)).toBe(true);
    expect(new Set(SPIKE_WORDS.map((w) => w.lang))).toEqual(
      new Set(["en", "ar"]));
  });
  it("a safety word is level 2 whatever the volume", () => {
    const [f] = detectSpikes(mk(1, { text: "سبب لي تسمم" }),
      { now: NOW, baseline: base });
    expect(f!.level).toBe(2);
    expect(f!.topics).toContain("safety-health");
  });
  it("a government word routes to the account manager", () => {
    const [f] = detectSpikes(mk(1, { text: "report to the ministry" }),
      { now: NOW, baseline: base });
    expect(f!.routeToAccountManager).toBe(true);
  });
});

describe("alarms: one per cause, and the safe stop", () => {
  const f = (level: 0 | 1 | 2 | 3) => ({ subject: "post-1", level,
    signals: ["volume" as const], topics: [], voices: [],
    routeToAccountManager: false, evidence: "20 comments" });
  const T = "2026-12-01T12:30:00.000Z";
  it("raises nothing at watch level", () => {
    const r = spikeRaise([], [f(0)], T);
    expect(r.alarms).toEqual([]);
    expect(spikeReplyHold(r.alarms).held).toBe(false);
  });
  it("raises once, then only raises the level", () => {
    const a = spikeRaise([], [f(1)], T);
    expect(a.raised).toHaveLength(1);
    const same = spikeRaise(a.alarms, [f(1)], T);
    expect(same.alarms).toHaveLength(1);
    expect(same.raised).toHaveLength(0);
    const up = spikeRaise(a.alarms, [f(2)], T);
    expect(up.alarms).toHaveLength(1);
    expect(up.raisedLevel[0]!.level).toBe(2);
    expect(up.alarms[0]!.answerBy).toBe(T);
  });
  it("level 1 is due in 30 minutes and goes overdue", () => {
    const a = spikeRaise([], [f(1)], T).alarms;
    expect(a[0]!.answerBy).toBe("2026-12-01T13:00:00.000Z");
    expect(spikeOverdue(a, "2026-12-01T12:59:00.000Z")).toEqual([]);
    expect(spikeOverdue(a, "2026-12-01T13:01:00.000Z")).toHaveLength(1);
  });
  const quiet = (level: 0 | 1 | 2 | 3 = 0) => ({ ...f(level),
    level, signals: [], topics: [], voices: [] });
  const LATER = "2026-12-01T15:00:00.000Z";
  it("holds automatic replies until a quiet reading releases it", () => {
    const a = spikeRaise([], [f(2)], T).alarms;
    expect(spikeGateAutoReply(a).ok).toBe(false);
    expect(spikeReplyHold(a).alarms).toEqual([spikeAlarmKey("post-1")]);
    expect(() => spikeRelease(a, a[0]!.key, quiet(2), LATER))
      .toThrow(/still at level 2/);
    expect(() => spikeRelease(a, a[0]!.key, quiet(), T))
      .toThrow(/120 minutes/);
    const done = spikeRelease(a, a[0]!.key, quiet(), LATER);
    expect(spikeGateAutoReply(done).ok).toBe(true);
    expect(done[0]!.clearedBy).toMatch(/detector/);
  });
  it("a major alarm needs six quiet hours", () => {
    const a = spikeRaise([], [f(3)], T).alarms;
    expect(() => spikeRelease(a, a[0]!.key, quiet(), LATER))
      .toThrow(/360 minutes/);
  });
  it("refuses a reading of another cause or a closed alarm", () => {
    const a = spikeRaise([], [f(1)], T).alarms;
    expect(() => spikeRelease(a, a[0]!.key,
      { ...quiet(), subject: "other" }, LATER)).toThrow(/not comment-spike/);
    expect(() => spikeRelease([], "comment-spike/x", quiet(), LATER))
      .toThrow(/No open/);
  });
  it("a cleared cause that trips again is a new alarm", () => {
    const a = spikeRaise([], [f(2)], T).alarms;
    const c = spikeRelease(a, a[0]!.key, quiet(), LATER);
    const again = spikeRaise(c, [f(2)], T);
    expect(again.raised).toHaveLength(1);
    expect(spikeReplyHold(again.alarms).held).toBe(true);
  });
});
