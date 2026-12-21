import { describe, expect, it } from "vitest";
import { fakeClock } from "./fake-clock";
import { runType, schedule, shown, type TypeSink } from "./typewriter";

const EN = "Same-day dental care, Dubai.";
const AR = "رعاية الأسنان في نفس اليوم، دبي.";

function record() {
  const frames: [string, string][] = [];
  const done: [string, boolean][] = [];
  const sink: TypeSink = {
    frame: (t, r) => { frames.push([t, r]); },
    finish: (t, c) => { done.push([t, c]); },
  };
  return { frames, done, sink };
}
function play(text: string, o = {}, step = 10) {
  const r = record();
  const clock = fakeClock();
  runType(text, r.sink, { reducedMotion: false }, o, clock);
  for (let i = 0; i < 2000 && r.done.length === 0; i++) clock.advance(step);
  return r;
}

describe("typewriter cadence", () => {
  it("is faster at a higher rate and ends on the exact text", () => {
    const slow = schedule([...EN], { cps: 10, jitter: 0, pause: 0 });
    const fast = schedule([...EN], { cps: 40, jitter: 0, pause: 0 });
    expect(slow.at(-1)!).toBeGreaterThan(fast.at(-1)! * 3);
    expect(play(EN).done[0]![0]).toBe(EN);
  });
  it("pauses after punctuation", () => {
    const a = schedule(["a", ",", "b"], { cps: 10, jitter: 0, pause: 0 });
    const b = schedule(["a", ",", "b"], { cps: 10, jitter: 0, pause: 300 });
    expect(b[1]! - a[1]!).toBe(300);
    expect(b[2]! - b[1]!).toBe(a[2]! - a[1]!);
  });
  it("repeats exactly for the same seed", () => {
    const u = [...EN];
    expect(schedule(u, { seed: 5 })).toEqual(schedule(u, { seed: 5 }));
    expect(schedule(u, { seed: 5 })).not.toEqual(schedule(u, { seed: 6 }));
  });
  it("waits for the start delay", () => {
    expect(shown(schedule(["a", "b"], { delay: 500, jitter: 0 }), 400))
      .toBe(0);
  });
});

describe("typewriter frames", () => {
  it("types a growing prefix; typed plus rest is always the text", () => {
    const r = play(EN);
    expect(r.frames.length).toBeGreaterThan(10);
    let prev = 0;
    r.frames.forEach(([t, rest]) => {
      expect(t + rest).toBe(EN);
      expect(t.length).toBeGreaterThanOrEqual(prev);
      prev = t.length;
    });
  });
  it("types Arabic a word at a time, never a partial word", () => {
    const words = AR.split(/(\s+)/);
    const r = play(AR);
    r.frames.forEach(([t, rest]) => {
      expect(t + rest).toBe(AR);
      const lastWord = t.split(/\s+/).filter(Boolean).at(-1);
      if (lastWord) expect(words).toContain(lastWord);
    });
  });
  it("keeps a caret after the end only when asked to", () => {
    expect(play(EN, { caret: "hold" }).done[0]).toEqual([EN, true]);
    expect(play(EN).done[0]).toEqual([EN, false]);
  });
  it("never splits an emoji", () => {
    const r = play("Hi 👨‍👩‍👧 ok");
    r.frames.forEach(([t]) => expect(t).not.toMatch(/\u200d$/));
  });
});

describe("typewriter and reduced motion", () => {
  it("shows the final text at once with no typing frames", () => {
    const r = record();
    const clock = fakeClock();
    runType(EN, r.sink, { reducedMotion: true }, { caret: "hold" }, clock);
    expect(r.done).toEqual([[EN, true]]);
    expect(r.frames).toEqual([]);
    clock.advance(9000);
    expect(r.frames).toEqual([]);
  });
});

describe("review: bad numbers never hang a run", () => {
  it("cps 0, NaN or negative still ends on the text", () => {
    for (const cps of [0, Number.NaN, -5, Infinity]) {
      const r = play(EN, { cps });
      expect(r.done.map((d) => d[0])).toEqual([EN]);
    }
  });
  it("a jitter above 1 keeps the schedule rising", () => {
    const ends = schedule([...EN], { jitter: 3 });
    ends.forEach((e, i) => expect(e).toBeGreaterThanOrEqual(ends[i - 1] ?? 0));
  });
});
