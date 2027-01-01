// A calendar's live slots, by the newest version of the slot's own order
// and month: a pulled slot is as a dropped row.
import { describe, expect, it } from "vitest";
import { marketingSlotGone } from
  "../../../src/marketing/services/slot-live";

const cal = (version: number, status: string, jobNumber = "J1",
  period = "2027-02") => ({ jobNumber, period,
  envelope: { artifact: "content-calendar", version },
  body: { postSlots: [{ id: "rim_202702_001" }],
    postAssetsAndApprovals: [{ id: "rim_202702_001",
      publishStatus: status }] } });
const OF = { jobNumber: "J1", period: "2027-02" };

describe("a pulled slot", () => {
  it("is what the newest version says, by either spelling", () => {
    const docs = [cal(1, "planned"), cal(2, "pulled")];
    expect(marketingSlotGone(docs, "rim-202702-001", OF)).toBe(true);
    expect(marketingSlotGone(docs, "rim_202702_002", OF)).toBe(false);
  });
  it("is live again where a later version sets it back", () => {
    expect(marketingSlotGone([cal(2, "pulled"), cal(3, "planned")],
      "rim-202702-001", OF)).toBe(false);
  });
  it("is not what another order or month says", () => {
    expect(marketingSlotGone([cal(1, "planned"), cal(2, "pulled", "J2"),
      cal(3, "pulled", "J1", "2027-03")], "rim-202702-001", OF))
      .toBe(false);
  });
  it("is also a row the newest version dropped, never a strange key", () => {
    const dropped = { ...cal(2, "planned"), body: { postSlots: [] } };
    const docs = [cal(1, "planned"), dropped];
    expect(marketingSlotGone(docs, "rim-202702-001", OF)).toBe(true);
    expect(marketingSlotGone(docs, "slot-1", OF)).toBe(false);
  });
});
