import { describe, expect, it } from "vitest";
import {
  MarketingAttemptDecision,
  MarketingPiece,
  MarketingPieceSettlement,
  MarketingPieceReservation,
} from "../src/marketing-product-piece";
import {
  MarketingCostEntry,
  MarketingSpendEntry,
} from "../src/marketing-product-cost";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

const PIECE = "00000000-0000-4000-8000-000000000003";
const REL = {
  release: "00000000-0000-4000-8000-000000000013",
  signedBy: { userId: "u-op-1", name: "Olu", role: "operator" },
  piece: PIECE,
  step: "shot-1-gen",
  at: "2026-12-06T09:00:00Z",
};

describe("piece", () => {
  checkRecord("piece", MarketingPiece, [
    ["a state that is unknown", "state", "lost"],
    ["no declared steps with a job", "steps", []],
    ["a step with an unknown kind", "steps.0.kind", "magic"],
    ["a step with no provider", "steps.0.provider", undefined],
    ["a step with an empty provider", "steps.0.provider", ""],
    ["a step with a provider that is a number", "steps.0.provider", 7],
    ["a step with a float estimate", "steps.0.estimate", 1.5],
    ["a step declared twice", "steps.1.id", "shot-1-gen", "steps"],
    ["an actual cost past twice the estimate", "actualCost", 3600001],
    ["a bare id as the operator release", "operatorRelease", "x"],
    ["a price that is a number", "price", 19.84],
  ]);
  it("accepts a planned piece with no steps, jobs or cost", () => {
    const p = { ...product("piece"), state: "planned", steps: [],
      jobs: [], actualCost: 0 };
    expect(issuePath(MarketingPiece, p)).toBe(null);
  });
  it("rejects a cost with no declared steps", () => {
    const p = { ...product("piece"), steps: [], jobs: [] };
    expect(issuePath(MarketingPiece, p)).toBe("steps");
  });
  it("accepts a cost past twice the estimate with a release", () => {
    const p = { ...product("piece"), actualCost: 3600001,
      operatorRelease: REL };
    expect(issuePath(MarketingPiece, p)).toBe(null);
  });
  it("rejects a release signed by a client owner", () => {
    const p = withPath({ ...product("piece"), actualCost: 3600001,
      operatorRelease: REL }, "operatorRelease.signedBy.role",
      "client-owner");
    expect(issuePath(MarketingPiece, p))
      .toBe("operatorRelease.signedBy.role");
  });
});
describe("piece reservation (rule 2)", () => {
  checkRecord("piece-reservation", MarketingPieceReservation, [
    ["an actual cost past twice the estimate", "actualCost", 3600001],
    ["an estimate that is a float", "estimate", 1.5],
    ["a price that is a number", "reservedPrice", 19.84],
    ["no plan approval", "planApproval", undefined],
    ["a bare id as the operator release", "operatorRelease",
      REL.release],
  ]);
  it("accepts a cost past twice the estimate with a release", () => {
    const r = { ...product("piece-reservation"), actualCost: 3600001,
      operatorRelease: REL };
    expect(issuePath(MarketingPieceReservation, r)).toBe(null);
  });
  it("rejects a release that names another piece", () => {
    const r = { ...product("piece-reservation"), actualCost: 3600001,
      operatorRelease: { ...REL, piece: REL.release } };
    expect(issuePath(MarketingPieceReservation, r))
      .toBe("operatorRelease.piece");
  });
});
describe("attempt decision", () => {
  checkRecord("attempt-decision", MarketingAttemptDecision, [
    ["a choice that is not offered", "choice", "ignore"],
    ["a decision by the client owner", "by.role", "client-owner"],
    ["a refusal that is unknown", "refused", "boredom"],
    ["no step", "step", undefined],
    ["no reason", "why", undefined],
  ]);
});
describe("cost entry", () => {
  checkRecord("cost-entry", MarketingCostEntry, [
    ["a cost in dollars as a float", "cost", 0.25],
    ["no AED amount", "costAed", undefined],
    ["an AED amount that does not follow the rate", "costAed", "9.00"],
    ["a rate that is a float", "rate.aedPerUsd", 3.67],
    ["a rate with no source", "rate.source", undefined],
    ["a source that is unknown", "source.type", "guess"],
    ["a job with no id", "source.id", undefined, "source.id"],
  ]);
  it.each(["viewer", "platform-fee", "scheduler-fee", "other"])(
    "accepts a %s cost", (type) => {
      const c = withPath(product("cost-entry"), "source",
        { type, id: PIECE });
      expect(issuePath(MarketingCostEntry, c)).toBe(null);
    });
  it("accepts a fee with no id and no piece", () => {
    const c = withPath(withPath(product("cost-entry"), "piece", undefined),
      "source", { type: "scheduler-fee" });
    expect(issuePath(MarketingCostEntry, c)).toBe(null);
  });
});
describe("spend entry", () => {
  checkRecord("spend-entry", MarketingSpendEntry, [
    ["a platform that is not for adverts", "platform", "instagram"],
    ["an amount that is a number", "reported.value", 10],
    ["a currency that is not a code", "reported.currency", "dollars"],
    ["an AED amount that does not follow", "aed", "50.00"],
    ["a day that is words", "day", "Tuesday"],
    ["a day outside the period", "day", "2027-01-02", "day"],
    ["no campaign", "campaign", undefined],
    ["no rate", "rate", undefined],
    ["no time of the read", "readAt", undefined],
  ]);
  it("accepts spend reported in dirhams", () => {
    const s = { ...product("spend-entry"),
      reported: { value: "36.73", currency: "AED" } };
    expect(issuePath(MarketingSpendEntry, s)).toBe(null);
  });
});
describe("piece settlement", () => {
  checkRecord("piece-settlement", MarketingPieceSettlement, [
    ["a margin that is not price less cost", "margin", "10.00"],
    ["a margin that is a number", "margin", 13.84],
    ["a margin with a plus sign", "margin", "+13.84"],
    ["a margin of minus zero", "margin", "-0.00"],
    ["a negative actual cost", "actualCost", "-6.00"],
    ["a negative price", "price", "-19.84"],
    ["no margin", "margin", undefined],
  ]);
  it("accepts a negative margin when the cost passes the price", () => {
    const s = { ...product("piece-settlement"), actualCost: "25.00",
      margin: "-5.16" };
    expect(issuePath(MarketingPieceSettlement, s)).toBe(null);
  });
  it("accepts a margin of zero", () => {
    const s = { ...product("piece-settlement"), actualCost: "19.84",
      margin: "0.00" };
    expect(issuePath(MarketingPieceSettlement, s)).toBe(null);
  });
});
