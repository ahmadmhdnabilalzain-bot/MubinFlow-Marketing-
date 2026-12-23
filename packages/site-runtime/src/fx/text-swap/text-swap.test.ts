import { describe, expect, it } from "vitest";
import {
  boardText, cellsOf, cycleBeats, flapPlan, flapSteps, flipSign,
  manualClock, nextIndex, settleTime, turn,
} from "./index";

describe("rotator timeline", () => {
  it("visits phrases in order and wraps", () => {
    const seq = cycleBeats(3, 2000, 600, 7).map((b) => b.index);
    expect(seq).toEqual([1, 2, 0, 1, 2, 0, 1]);
    expect(nextIndex(2, 3)).toBe(0);
    expect(nextIndex(0, 0)).toBe(0);
  });
  it("times each flip: dwell, then flip, then dwell again", () => {
    const [a, b] = cycleBeats(3, 2000, 600, 2);
    expect(a).toEqual({ index: 1, startAt: 2000, swapAt: 2300,
      endAt: 2600 });
    expect(b!.startAt).toBe(a!.endAt + 2000);
  });
  it("never flips a single phrase", () => {
    expect(cycleBeats(1, 2000, 600, 5)).toEqual([]);
  });
  it("mirrors the flip in a right-to-left page", () => {
    expect(flipSign(true)).toBe(-flipSign(false));
    expect(turn(flipSign(true) * 90)).toBe("rotateY(-90deg)");
    expect(turn(flipSign(false) * 90)).toBe("rotateY(90deg)");
  });
});

describe("flap drum", () => {
  it("clacks forward through the drum to the target", () => {
    expect(flapSteps("A", "D")).toEqual(["B", "C", "D"]);
    expect(flapSteps("D", "D")).toEqual([]);
  });
  it("goes the long way round forward, never backward", () => {
    const s = flapSteps("D", "B", " ABCDEFGHIJ", 50);
    expect(s[s.length - 1]).toBe("B");
    expect(s[0]).toBe("E");
    expect(s.length).toBe(9);
  });
  it("caps the flaps and still lands on the target", () => {
    const s = flapSteps("A", "9", undefined, 5);
    expect(s).toHaveLength(5);
    expect(s[4]).toBe("9");
  });
  it("flips straight to a character that is off the drum", () => {
    expect(flapSteps("A", "\u00c9")).toEqual(["\u00c9"]);
  });
});

describe("board cells", () => {
  it("pads and cuts to exactly the column count", () => {
    expect(cellsOf("dxb", 6)).toEqual(["D", "X", "B", " ", " ", " "]);
    expect(cellsOf("abudhabi", 4)).toEqual(["A", "B", "U", "D"]);
  });
  it("keeps Arabic words whole, one cell a word", () => {
    const cells = cellsOf("\u0645\u0631\u062d\u0628\u0627 \u062f\u0628\u064a",
      6);
    expect(cells[0]).toBe("\u0645\u0631\u062d\u0628\u0627");
    expect(cells[1]).toBe("\u062f\u0628\u064a");
    expect(cells).toHaveLength(6);
  });
  it("plans a staggered settle", () => {
    const plan = flapPlan(cellsOf("dxb", 3), cellsOf("auh", 3), 40);
    expect(plan.map((p) => p.delay)).toEqual([0, 40, 80]);
    expect(settleTime(plan, 60)).toBe(
      Math.max(...plan.map((p) => p.delay + p.steps.length * 60)));
    expect(boardText("Dubai")).toBe("DUBAI");
  });
});

describe("manual clock", () => {
  it("runs jobs in time order and can cancel", () => {
    const c = manualClock(), log: string[] = [];
    c.after(() => log.push("b"), 20);
    c.after(() => log.push("a"), 10);
    const off = c.after(() => log.push("x"), 15);
    off();
    c.tick(25);
    expect(log).toEqual(["a", "b"]);
    expect(c.now()).toBe(25);
    expect(c.pending()).toBe(0);
  });
});
