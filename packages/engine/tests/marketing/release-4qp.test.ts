import { describe, expect, it } from "vitest";
import { marketingLifecycleRow } from "../../src/marketing/common";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import {
  clientOwned, DAY0, envelope, facts, plain, signer,
} from "./helpers";
import type { Entry } from "./helpers";

const state = (e: Entry) => envelope(e, { status: "signed-off", date: DAY0,
  reviews: [], signOff: { by: signer(e), date: DAY0 },
  clientApproval: { name: "F", role: "R", date: DAY0, proof: "P" } });
const rel = (by: string): MarketingMove => ({ kind: "release", by,
  date: "2026-12-05", level: 1 }) as MarketingMove;
const run = (e: Entry, by: string) =>
  marketingApplyMove(state(e), rel(by), facts(e, {}));

describe("4qp: who may release", () => {
  it("an agent row is released by its named seat, and by no one else", () => {
    const e = plain();
    const seat = marketingLifecycleRow(e.id)!.releaseSeat!;
    expect(run(e, seat).ok).toBe(true);
    const bad = run(e, "web-developer");
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.code).toBe("wrong-actor");
  });
  it("a client row is released by the client's person, never an agent", () => {
    const e = clientOwned();
    expect(marketingLifecycleRow(e.id)!.releasedBy).toBe("client");
    expect(run(e, "Layla").ok).toBe(true);
    const bad = run(e, "account-manager");
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.code).toBe("not-a-person");
  });
});
