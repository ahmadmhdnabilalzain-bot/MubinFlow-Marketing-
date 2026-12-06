import { describe, expect, it } from "vitest";
import { MarketingAuditEntry } from "../src/marketing-product-audit";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";
import { withPath } from "./marketing-fixture";

describe("audit entry", () => {
  checkRecord("audit-entry", MarketingAuditEntry, [
    ["an unknown kind", "kind", "delete"],
    ["no reference", "refersTo", []],
    ["a bad hash", "hash", "abc"],
    ["a bad previous hash", "previousHash", "XYZ"],
    ["a sequence of zero", "seq", 0],
    ["an extra field", "extra", true, ""],
    ["a bad client", "client", "Bad Client"],
  ]);
  it.each(["arabic-confirmation", "arabic-check"])(
    "accepts the kind %s, not as a move", (kind) => {
      const v = withPath(product("audit-entry"), "kind", kind);
      expect(issuePath(MarketingAuditEntry, v)).toBeNull();
      expect(kind).not.toBe("move");
    });
  it("accepts an agent as who", () => {
    const v = withPath(product("audit-entry"), "who",
      { kind: "agent", agent: "account-manager" });
    expect(issuePath(MarketingAuditEntry, v)).toBeNull();
  });
  it("refuses an agent id that is not an agent", () => {
    const v = withPath(product("audit-entry"), "who",
      { kind: "agent", agent: "somebody" });
    expect(issuePath(MarketingAuditEntry, v)).toBe("who.agent");
  });
  it("refuses a signer with an agent role", () => {
    const v = withPath(product("audit-entry"), "who.signer.role",
      "account-manager");
    expect(issuePath(MarketingAuditEntry, v)).toBe("who.signer.role");
  });
  it("starts the chain at the zero hash only for entry one", () => {
    const v = withPath(product("audit-entry"), "seq", 2);
    expect(issuePath(MarketingAuditEntry, v)).toBe("previousHash");
  });
});
