import { describe, expect, it } from "vitest";
import {
  gateNarration, judgeTake, lineStatus, speechSeconds,
} from "../src";
import type { NarrationLine } from "../src";

const line: NarrationLine = { id: "l1", pace: "standard",
  text: "one two three four five six seven eight nine ten" };
const exp = speechSeconds(line.text, "standard"); // 4 s
const take = (attempt: number, f: number) => ({ line: "l1", attempt,
  measuredSeconds: exp * f });

describe("judging a take", () => {
  it("sorts good, soft and bad by drift", () => {
    expect(judgeTake(line, take(1, 1.05)).verdict).toBe("good");
    expect(judgeTake(line, take(1, 1.2)).verdict).toBe("soft");
    expect(judgeTake(line, take(1, 1.5)).verdict).toBe("bad");
  });
});

describe("a line's status", () => {
  it("accepts a good first take", () => {
    expect(lineStatus(line, [take(1, 1)]).state).toBe("accepted");
  });
  it("retries a soft first take, accepts a soft retry as soft", () => {
    expect(lineStatus(line, [take(1, 1.2)]).state).toBe("retry");
    const s = lineStatus(line, [take(1, 1.2), take(2, 0.8)]);
    expect(s.state === "accepted" && s.soft).toBe(true);
  });
  it("after two paid takes gives both to the manager to decide", () => {
    const s = lineStatus(line, [take(1, 2), take(2, 1.6)]);
    expect(s.state).toBe("decide");
    expect(s.state === "decide" && s.takes.map((t) => t.attempt))
      .toEqual([1, 2]);
  });
  it("refuses skipped attempt numbers and no takes", () => {
    expect(lineStatus(line, [take(2, 1)]).state).toBe("stop");
    expect(lineStatus(line, []).state).toBe("retry");
  });
});

const shotFor = (seconds: number) => [{ id: "s1", line: "l1", seconds },
  { id: "s2", seconds: 2.5, silent: true }];

describe("the gate", () => {
  const takes = [take(1, 1)];
  it("passes a fitting plan and writes a receipt", () => {
    const r = gateNarration([line], takes, shotFor(5));
    expect(r.ok).toBe(true);
    expect(r.receipt.lines[0]).toMatchObject({ accepted: true,
      soft: false, attempts: 1 });
  });
  it("names a soft-window line in the receipt", () => {
    const r = gateNarration([line], [take(1, 1.2), take(2, 1.2)],
      shotFor(5.5));
    expect(r.receipt.lines[0]!.soft).toBe(true);
  });
  it("goes on with the take the manager chose, and names it", () => {
    const two = [take(1, 2), take(2, 1.5)];
    const open = gateNarration([line], two, shotFor(6.5));
    expect(open.ok).toBe(false);
    const r = gateNarration([line], two, shotFor(6.5),
      { chosen: { l1: 2 } });
    expect(r.ok).toBe(true);
    expect(r.receipt.lines[0]).toMatchObject({ accepted: true,
      soft: true, attempts: 2, chosenByManager: 2 });
    expect(gateNarration([line], two, shotFor(6.5),
      { chosen: { l1: 3 } }).ok).toBe(false);
  });
  it("refuses a shot shorter than its voice or with dead air", () => {
    expect(gateNarration([line], takes, shotFor(3)).ok).toBe(false);
    expect(gateNarration([line], takes, shotFor(9)).ok).toBe(false);
  });
  it("refuses changed speed", () => {
    const shots = [{ id: "s1", line: "l1", seconds: 5, speed: 1.1 },
      { id: "s2", seconds: 5 }];
    const r = gateNarration([line], takes, shots);
    expect(r.ok).toBe(false);
  });
  it("refuses a short tail that is not silent or carries a line", () => {
    const loud = [{ id: "s1", line: "l1", seconds: 5 },
      { id: "s2", seconds: 2 }];
    expect(gateNarration([line], takes, loud).ok).toBe(false);
    expect(gateNarration([line], takes, [{ id: "s1", line: "l1",
      seconds: 3 }]).ok).toBe(false);
  });
  it("refuses a line with no accepted voice, and bad input", () => {
    expect(gateNarration([line], [], shotFor(5)).ok).toBe(false);
    expect(gateNarration([{ id: "" }], [], []).ok).toBe(false);
  });
});
