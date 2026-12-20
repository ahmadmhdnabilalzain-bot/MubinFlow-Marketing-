import { describe, expect, it } from "vitest";
import type { MarketingSigner } from "@payroll/contract";
import { ownerEmails, ownerUserId } from "../src/server/directory";
import { isOwnerSeat } from "../src/server/owner/access";

const env = { MARKETING_OWNER_EMAILS: "Boss@Example.test, two@x.test" };
const seat = (userId: string, role: string, client: string | null) => ({
  signer: { userId, name: "n", role } as MarketingSigner, client });

describe("who is the owner", () => {
  it("is named by the environment, never by the code", () => {
    expect(ownerEmails({})).toEqual([]);
    expect(ownerEmails(env)).toEqual(["boss@example.test", "two@x.test"]);
    expect(isOwnerSeat(seat(ownerUserId("boss@example.test"), "operator",
      null), {})).toBe(false);
  });
  it("opens for the owner's address only", () => {
    const mine = seat(ownerUserId("BOSS@example.test"), "operator", null);
    expect(isOwnerSeat(mine, env)).toBe(true);
    expect(isOwnerSeat(seat("operator-ops@example.test", "operator",
      null), env)).toBe(false);
    expect(isOwnerSeat(seat("owner-boss@example.test", "client-owner",
      "c-1"), env)).toBe(false);
    expect(isOwnerSeat(seat(ownerUserId("boss@example.test"),
      "client-owner", "c-1"), env)).toBe(false);
    expect(isOwnerSeat(null, env)).toBe(false);
  });
  it("closes when the address leaves the list", () => {
    const mine = seat(ownerUserId("boss@example.test"), "operator", null);
    expect(isOwnerSeat(mine, { MARKETING_OWNER_EMAILS: "" })).toBe(false);
  });
});
