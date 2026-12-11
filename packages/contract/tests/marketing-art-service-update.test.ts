import { describe, expect, it } from "vitest";
import { MarketingServiceUpdate } from "../src/marketing-art-service-update";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("service-update");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingServiceUpdate, withPath(good, p, v));

describe("service-update", () => {
  it("accepts the pack's example", () => {
    const r = MarketingServiceUpdate.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a week that is words", "body.week", "February"],
    ["two rounds used", "body.rounds.used", 2],
    ["a due date that is words", "body.neededFromClient.0.due", "soon"],
    ["no done step", "body.done", []],
    ["a negative change order count", "body.changeOrdersOpen", -1],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("one round: used and left make one", () => {
    expect(path("body.rounds.left", 0)).toBe("body.rounds.left");
  });
});
