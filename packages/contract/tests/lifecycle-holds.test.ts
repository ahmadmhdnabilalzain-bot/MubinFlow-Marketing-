// Every weekly or monthly kind says what it holds: a plan of its own
// period, or a record that a later period still reads.
import { describe, expect, it } from "vitest";
import { MARKETING_LIFECYCLE } from "../src";

describe("plan or record", () => {
  it("is declared for every weekly and monthly kind, and no other", () => {
    const rows = Object.entries(MARKETING_LIFECYCLE as unknown as
      Record<string, { cadence?: string; holds?: string }>);
    const short = (c?: string) => c === "weekly" || c === "monthly";
    expect(rows.filter(([, r]) => short(r.cadence)
      !== (r.holds === "plan" || r.holds === "record")).map(([id]) => id))
      .toEqual([]);
  });
});
