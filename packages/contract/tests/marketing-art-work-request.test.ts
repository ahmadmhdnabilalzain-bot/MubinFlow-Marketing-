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
    ["a scope value outside the three", "body.scopeCheck.result", "maybe"],
    ["a budget that is a number", "body.constraints.mediaBudget", 35000],
    ["an assumption state outside the two",
      "body.assumptions.0.state", "unknown"],
    ["a status the author cannot give", "envelope.status", "released"],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want = p === "envelope.status" ? "envelope.release" : p;
    expect(path(p, value)).toBe(want);
  });
  it("rejects out of scope with request-routing none, at its path", () => {
    expect(path("body.scopeCheck.result", "out-of-scope"))
      .toBe("body.scopeCheck.requestRouting");
  });
  it("rejects in scope that names a request-routing, at its path", () => {
    expect(path("body.scopeCheck.requestRouting", "CO-4"))
      .toBe("body.scopeCheck.requestRouting");
  });
  it("rejects a quantity that is not a count, at its path", () => {
    const q = { value: 2, unit: "days" };
    expect(path("body.ask.deliverables.1.quantity", q))
      .toBe("body.ask.deliverables.1.quantity.unit");
  });
});
