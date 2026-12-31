// The new way (5dw): the client says yes once, to the brief. Nobody
// approves or releases the agency recommendation, so no row of the
// lifecycle may wait for that.
import { MARKETING_LIFECYCLE } from "@payroll/contract";
import { describe, expect, it } from "vitest";

type Need = { artifact: string; clientApproved?: boolean };
type Row = { needs?: readonly Need[]; needsWhen?: readonly Need[];
  needsV2?: readonly Need[]; clientApproval: string; release: boolean };
const rows = Object.entries(MARKETING_LIFECYCLE) as unknown as
  [string, Row][];
const RECOMMENDATION = "agency-recommendation";

describe("the agency recommendation asks nothing of the client", () => {
  it("is neither approved nor released", () => {
    const row = rows.find(([id]) => id === RECOMMENDATION)![1];
    expect(row).toMatchObject({ clientApproval: "none", release: false });
  });
  it("is waited for by no row as the client's approval", () => {
    const waiting = rows.filter(([, r]) => [...(r.needs ?? []),
      ...(r.needsWhen ?? []), ...(r.needsV2 ?? [])].some((n) =>
      n.artifact === RECOMMENDATION && n.clientApproved))
      .map(([id]) => id);
    expect(waiting).toEqual([]);
  });
});
