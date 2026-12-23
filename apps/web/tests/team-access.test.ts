import { describe, expect, it } from "vitest";
import type { MarketingSigner } from "@payroll/contract";
import { ago } from "../src/lib/team-words";
import { isTeamSeat } from "../src/server/team/access";
import { teamMove, teamQueue } from "../src/server/team/queue";
import type { Seat } from "../src/server/seat";

const seat = (role: string, client: string | null) => ({ client,
  signer: { userId: "u", name: "n", role } as MarketingSigner }) as Seat;

describe("who works the team's queue", () => {
  it("is our own people, never a client's", () => {
    expect(isTeamSeat(seat("operator", null))).toBe(true);
    expect(isTeamSeat(seat("client-owner", "c-1"))).toBe(false);
    expect(isTeamSeat(seat("client-member", "c-1"))).toBe(false);
    expect(isTeamSeat(seat("operator", "c-1"))).toBe(false);
    expect(isTeamSeat(null)).toBe(false);
  });
  it("answers a client's person nothing, whatever they ask", async () => {
    const client = seat("client-owner", "c-1");
    expect(await teamQueue(client)).toBeNull();
    expect(await teamMove(client, "c-1/x", "take", ""))
      .toEqual({ ok: false, code: "failed" });
  });
  it("says how long a matter has waited", () => {
    const now = Date.parse("2026-12-23T10:00:00Z");
    expect(ago("2026-12-20T09:00:00Z", now, "en")).toBe("3 days ago");
    expect(ago("2026-12-23T07:00:00Z", now, "en")).toBe("3 hours ago");
    expect(ago("2026-12-20T09:00:00Z", now, "ar")).toContain("3");
  });
});
