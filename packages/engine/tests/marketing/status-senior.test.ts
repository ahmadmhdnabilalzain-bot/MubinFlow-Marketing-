import { describe, expect, it } from "vitest";
import {
  marketingApplyMove,
  marketingSeatsAbove,
} from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import { envelope, facts, find, signer } from "./helpers";
import type { Entry } from "./helpers";
import { marks } from "./marks";

const D1 = "2026-12-02";
const e: Entry = find((x) => x.signOff === "creative-director"
  && x.reviewers.length === 0 && x.approval === null);
const sign = (by: string): MarketingMove =>
  ({ kind: "sign-off", by: by as never, date: D1,
    scores: marks(e.id) });
const at = (returns: number) => envelope(e, { status: "in-review", returns });
const run = (returns: number, by: string) =>
  marketingApplyMove(at(returns), sign(by), facts(e, {}));

describe("4rd: the seat above the signer decides after two returns", () => {
  it("lists the seats above, lowest first", () => {
    expect(marketingSeatsAbove("creative-director"))
      .toEqual(["managing-director"]);
    expect(marketingSeatsAbove("managing-director")).toEqual([]);
  });
  it("the signer signs at any time", () => {
    expect(run(0, signer(e)).ok).toBe(true);
  });
  it("the seat above may not decide before two returns", () => {
    const r = run(1, "managing-director");
    expect(r.ok ? "ok" : r.code).toBe("wrong-actor");
  });
  it("the seat above decides after two returns", () => {
    const r = run(2, "managing-director");
    expect(r.ok && r.envelope.signOff?.by).toBe("managing-director");
  });
  it("a seat that is neither the signer nor above is refused", () => {
    const r = run(2, "web-developer");
    expect(r.ok ? "ok" : r.code).toBe("wrong-actor");
  });
});
