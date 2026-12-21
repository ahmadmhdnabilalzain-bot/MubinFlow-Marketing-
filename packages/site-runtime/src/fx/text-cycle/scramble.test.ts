import { describe, expect, it } from "vitest";
import { fakeClock } from "./fake-clock";
import {
  frameAt, planScramble, runScramble, type Frame, type ScrambleSink,
} from "./scramble";
import { seeded } from "./units";

const EN = "Book your dental check-up in Dubai Marina";
const AR = "احجز موعد فحص الأسنان في مرسى دبي";
const FAMILY = "👨‍👩‍👧 Dubai 🇦🇪 e\u0301";

function record() {
  const frames: Frame[] = [];
  const done: string[] = [];
  const sink: ScrambleSink = {
    frame: (f) => { frames.push(f); },
    finish: (t) => { done.push(t); },
  };
  return { frames, done, sink };
}
function play(text: string, step = 16) {
  const r = record();
  const clock = fakeClock();
  runScramble(text, r.sink, { reducedMotion: false },
    { duration: 800 }, clock);
  for (let i = 0; i < 100 && r.done.length === 0; i++) clock.advance(step);
  return r;
}

describe("scramble settles", () => {
  it("ends on the exact final string, once", () => {
    for (const text of [EN, AR, FAMILY, "A", ""]) {
      const r = play(text);
      expect(r.done).toEqual([text]);
    }
  });
  it("shows scrambled glyphs on the way, same length of cells", () => {
    const r = play(EN);
    expect(r.frames.length).toBeGreaterThan(5);
    expect(r.frames.some((f) => f.text !== EN)).toBe(true);
    expect(r.frames.every((f) => f.text.length === EN.length)).toBe(true);
  });
  it("frame at progress 1 equals the text, whatever the seed", () => {
    for (const seed of [1, 2, 99]) {
      const p = planScramble(EN, { seed, order: "random" });
      expect(frameAt(p, 1, seeded(seed)).text).toBe(EN);
    }
  });
  it("keeps spaces fixed during the run", () => {
    const r = play(EN);
    r.frames.forEach((f) => f.cells.forEach((c) => {
      if (c.final === " ") expect(c.text).toBe(" ");
    }));
  });
  it("settles left to right by default", () => {
    const p = planScramble("abcd");
    expect(p.settle).toEqual([0.25, 0.5, 0.75, 1]);
  });
});

describe("scramble is grapheme-safe", () => {
  it("never splits a family emoji, flag or combining mark", () => {
    const p = planScramble(FAMILY);
    const finals = p.cut.units.map((u) => u.text);
    expect(finals).toContain("👨‍👩‍👧");
    expect(finals).toContain("🇦🇪");
    expect(finals).toContain("e\u0301");
    const f = frameAt(p, 0.1, seeded(3));
    f.cells.forEach((c) => {
      const n = [...new Intl.Segmenter(undefined, {
        granularity: "grapheme" }).segment(c.text)].length;
      expect(n).toBe(1);
    });
  });
});

describe("scramble keeps Arabic words whole", () => {
  it("cuts Arabic by word and never alters a letter", () => {
    const p = planScramble(AR);
    expect(p.cut.grain).toBe("word");
    const words = AR.split(" ");
    const r = play(AR);
    r.frames.forEach((f) => f.cells.forEach((c) => {
      expect(words.includes(c.text) || c.text === " ").toBe(true);
      expect(c.text).toBe(c.final);
    }));
  });
  it("hides an unsettled word whole and shows a settled one", () => {
    const p = planScramble(AR);
    const f = frameAt(p, 0.4, seeded(1));
    const words = f.cells.filter((c) => c.final !== " ");
    expect(words.some((c) => c.settled)).toBe(true);
    expect(words.some((c) => !c.settled)).toBe(true);
    const visible = f.text.split(" ").filter(Boolean);
    visible.forEach((w) => expect(AR.split(" ")).toContain(w));
  });
  it("cuts mixed Arabic and Latin text by word too", () => {
    const p = planScramble("عيادة Smile في دبي");
    expect(p.cut.grain).toBe("word");
  });
});

describe("scramble and reduced motion", () => {
  it("writes the final text at once and draws no frame", () => {
    const r = record();
    const clock = fakeClock();
    runScramble(EN, r.sink, { reducedMotion: true }, {}, clock);
    expect(r.done).toEqual([EN]);
    expect(r.frames).toEqual([]);
    clock.advance(5000);
    expect(r.frames).toEqual([]);
  });
  it("cancel leaves the final text, never a scrambled one", () => {
    const r = record();
    const clock = fakeClock();
    const job = runScramble(EN, r.sink, { reducedMotion: false },
      { duration: 800 }, clock);
    clock.advance(100);
    job.cancel();
    expect(r.done).toEqual([EN]);
    clock.advance(2000);
    expect(r.done).toEqual([EN]);
  });
});

describe("review: bad duration never hangs a run", () => {
  it("NaN or Infinity duration still ends on the text", () => {
    for (const duration of [Number.NaN, Infinity]) {
      const r = record();
      const clock = fakeClock();
      runScramble(EN, r.sink, { reducedMotion: false }, { duration }, clock);
      for (let i = 0; i < 400 && r.done.length === 0; i++) clock.advance(16);
      expect(r.done).toEqual([EN]);
    }
  });
});
