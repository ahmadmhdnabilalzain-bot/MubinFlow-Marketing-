// LEDGER 4nq: the states of a UGC request and what each holds.
import { describe, expect, it } from "vitest";
import { MarketingUgcRequest, MarketingUgcStrike } from "../src";

const OWNER = { userId: "u-owner-1", name: "Sam Owner",
  role: "client-owner" };
const ID = "00000000-0000-4000-8000-000000000040";
const base = (more: object = {}) => ({ id: ID, client: "sample-cafe",
  by: OWNER, criteria: "A reel", amount: "300.00", state: "open",
  postedAt: "2026-12-14T09:00:00Z", deadlineDays: 3,
  deadline: "2026-12-17T09:00:00Z",
  hold: { providerRef: "ch_1", idempotencyKey: "ugc-hold-key-1",
    heldAt: "2026-12-14T09:00:00Z", holdEnds: "2026-12-21T09:00:00Z",
    state: "held" }, ...more });
const ok = (x: object) => MarketingUgcRequest.safeParse(x).success;

describe("a UGC request", () => {
  it("is open with its payment held, untaken", () => {
    expect(ok(base())).toBe(true);
    expect(ok(base({ hold: { ...base().hold, state: "captured" } })))
      .toBe(false);
  });
  it("is accepted with a creator, a time and the payment taken", () => {
    const taken = { ...base().hold, state: "captured" };
    expect(ok(base({ state: "accepted", hold: taken,
      creator: "creator-noor", acceptedAt: "2026-12-15T09:00:00Z" })))
      .toBe(true);
    expect(ok(base({ state: "accepted", hold: taken }))).toBe(false);
    expect(ok(base({ state: "accepted", creator: "creator-noor",
      acceptedAt: "2026-12-15T09:00:00Z" }))).toBe(false);
  });
  it("lapses only with its hold let go, never taken", () => {
    expect(ok(base({ state: "lapsed",
      hold: { ...base().hold, state: "released" } }))).toBe(true);
    expect(ok(base({ state: "lapsed" }))).toBe(false);
    expect(ok(base({ state: "lapsed",
      hold: { ...base().hold, state: "captured" } }))).toBe(false);
  });
  it("is posted by the client owner alone", () => {
    expect(ok(base({ by: { ...OWNER, role: "operator" } }))).toBe(false);
  });
  it("has no refund state and no refund field", () => {
    expect(ok(base({ state: "refunded" }))).toBe(false);
    expect(ok(base({ refunded: "300.00" }))).toBe(false);
  });
});

describe("a strike", () => {
  it("is a warning or a ban", () => {
    const s = { creator: "creator-noor", request: ID, client: "sample-cafe",
      kind: "warning", at: "2026-12-17T09:00:00Z" };
    expect(MarketingUgcStrike.safeParse(s).success).toBe(true);
    expect(MarketingUgcStrike.safeParse({ ...s, kind: "fine" }).success)
      .toBe(false);
  });
});
