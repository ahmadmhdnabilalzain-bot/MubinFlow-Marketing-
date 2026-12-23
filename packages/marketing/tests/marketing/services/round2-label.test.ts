// An AI-made post with no recorded label is held at the schedule gate
// on every platform that asks for one, set in the app or by a field.
import { describe, expect, it } from "vitest";
import {
  marketingSchedulePrepublish, type SchedulePiece,
} from "../../../src/marketing/services/prepublish-schedule";

const ctx = { now: "2026-12-21T06:00:00Z", profileId: "p1",
  linked: [{ accountId: "ig1", platform: "instagram", profileId: "p1" }],
  agencyAccountIds: [], silenceHours: 48, taken: [], clashMinutes: 30 };
const piece = (aiLabelSet: boolean): SchedulePiece => ({ id: "s1",
  platform: "instagram", accountId: "ig1", fingerprint: "f1",
  publishAt: "2026-12-22T15:30:00Z", shownAt: "2026-12-19T08:00:00Z",
  regulated: false, aiMade: true, aiLabelSet,
  approval: { how: "client-signed-in", at: "2026-12-19T09:00:00Z",
    fingerprint: "f1" } });

describe("the AI label on a platform where it is set by hand", () => {
  it("holds a post with none recorded, and clears it once recorded", () => {
    const held = marketingSchedulePrepublish([piece(false)], ctx)[0]!;
    expect(held.findings.map((f) => f.code)).toEqual(["label"]);
    expect(marketingSchedulePrepublish([piece(true)], ctx)[0]!.clear)
      .toBe(true);
  });
});
