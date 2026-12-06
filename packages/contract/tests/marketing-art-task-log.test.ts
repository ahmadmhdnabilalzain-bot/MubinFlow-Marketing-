import { describe, expect, it } from "vitest";
import { MarketingTaskLog } from "../src/marketing-art-task-log";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("task-log");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingTaskLog, withPath(good, p, v));

describe("task-log", () => {
  it("accepts the pack's example", () => {
    const r = MarketingTaskLog.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing rows date", "body.rowsTo", undefined],
    ["a timestamp without a time", "body.rows.times.0.timestamp",
      "2027-01-11"],
    ["an owner that is an abbreviation", "body.rows.moves.0.owner", "am"],
    ["a state outside the machine", "body.rows.moves.0.to", "done"],
    ["a block without a reason", "body.rows.times.4.reason", null],
    ["a backward move without a reason", "body.rows.times.11.reason", null],
    ["a row out of time order", "body.rows.times.1.timestamp",
      "2027-01-10 09:00"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
