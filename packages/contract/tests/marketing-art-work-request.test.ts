import { describe, expect, it } from "vitest";
import {
  MarketingWorkRequest,
} from "../src/marketing-art-work-request";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("work-request");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWorkRequest, withPath(good, p, v));

describe("work-request", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWorkRequest.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing request channel", "body.request.channel", undefined],
    ["a request date in words", "body.request.date", "Wednesday"],
    ["a scope value outside the three", "body.scopeCheck.value", "maybe"],
    ["a budget that is a number", "body.constraints.budget", 35000],
    ["an assumption state outside the two",
      "body.assumptions.0.state", "unknown"],
    ["a status the author cannot give", "envelope.status", "released"],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "envelope.status" ? "envelope.release" : p;
    expect(path(p, value)).toBe(want);
  });
  it("rejects out of scope without a change-order id, at its path", () => {
    expect(path("body.scopeCheck.value", "out-of-scope"))
      .toBe("body.scopeCheck.changeOrderId");
  });
});
