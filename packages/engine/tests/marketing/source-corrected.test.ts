import { describe, expect, it } from "vitest";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import { clientOwned, envelope, facts } from "./helpers";

const fix = (): MarketingMove => ({ kind: "source-corrected",
  by: "account-manager", date: "2026-12-03",
  reason: "source corrected before the client's approval" });
const run = (status: string, patch: object = {}) => {
  const e = clientOwned();
  return marketingApplyMove(envelope(e, { status, ...patch }), fix(),
    facts(e, {}));
};

describe("we remake a document before the client approves it", () => {
  it("moves it to changes-requested and drops the sign-off", () => {
    const r = run("signed-off", { signOff: { by: "x", date: "2026-12-02" } });
    expect(r.ok && r.envelope.status).toBe("changes-requested");
    expect(r.ok && r.envelope.signOff).toBeUndefined();
  });
  it("refuses a document that is not signed off", () => {
    for (const s of ["draft", "in-review", "changes-requested"]) {
      const r = run(s);
      expect(r.ok ? "ok" : r.code).toBe("wrong-status");
    }
  });
  it("never touches one the client already approved", () => {
    const r = run("signed-off", { clientApproval: { name: "Noor",
      role: "client-owner", date: "2026-12-02", proof: "yes" } });
    expect(r.ok ? "ok" : r.code).toBe("already-client-approved");
  });
});
