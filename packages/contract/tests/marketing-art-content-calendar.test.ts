import { describe, expect, it } from "vitest";
import {
  MarketingContentCalendar,
} from "../src/marketing-art-content-calendar";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("content-calendar");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingContentCalendar, withPath(good, p, v));

describe("content-calendar", () => {
  it("accepts the pack's example", () => {
    const r = MarketingContentCalendar.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing month", "body.calendarHeader.month", undefined],
    ["a platform outside the list", "body.postSlots.0.platform", "myspace"],
    ["a slot without a time", "body.postSlots.0.slot", "2027-02-01"],
    ["a slot time that is text",
      "body.calendarHeader.platformsAndCadence.0.slotTimes.0", "noon"],
    ["no shoot days list", "body.calendarHeader.capacity.shootDays", undefined],
    ["a status outside the list",
      "body.postAssetsAndApprovals.0.publishStatus", "done"],
    ["one reserve post", "body.reservePosts.reservePosts",
      [(good as any).body.reservePosts.reservePosts[0]]],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a pillar mix that does not sum to 100", () => {
    const p = "body.calendarHeader.pillarMixTarget";
    const mix = [{ pillar: "a", percent: 50 }, { pillar: "b", percent: 40 }];
    expect(path(p, mix)).toBe(p);
  });
  it("rejects a content row whose id has no slot", () => {
    expect(path("body.postContent.0.id", "rim_202702_099"))
      .toBe("body.postContent.0.id");
  });
  it("rejects two slots with one id, and a table with a row twice", () => {
    const b = (good as any).body;
    const twin = [{ ...b.postSlots[0] }, ...b.postSlots.slice(1)];
    twin[1] = { ...twin[1], id: twin[0].id };
    expect(firstIssuePath(MarketingContentCalendar,
      withPath(good, "body.postSlots", twin))).toBe("body.postSlots");
    const rows = [...b.postContent];
    rows[1] = { ...rows[1], id: rows[0].id };
    expect(firstIssuePath(MarketingContentCalendar,
      withPath(good, "body.postContent", rows)))
      .toBe("body.postContent");
  });
  it("rejects a post id of another month than the calendar's", () => {
    const b = (good as any).body;
    const slots = b.postSlots.map((r: any, i: number) => i === 0
      ? { ...r, id: r.id.replace("202702", "202703") } : r);
    expect(firstIssuePath(MarketingContentCalendar,
      withPath(good, "body.postSlots", slots)))
      .toBe("body.postSlots.0.id");
  });
  it("rejects a table with a post missing", () => {
    const rows = (good as any).body.postMessage.slice(1);
    expect(path("body.postMessage", rows)).toBe("body.postMessage");
  });
});
