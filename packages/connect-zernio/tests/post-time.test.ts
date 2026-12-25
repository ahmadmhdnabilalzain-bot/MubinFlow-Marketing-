// The post door refuses a time that would send a client's post by
// mistake: gone by, with no time zone, or off the calendar's time.
import { describe, expect, it } from "vitest";
import { createZernio, fakeZernio, postTimeFault } from "../src";

const NOW = "2027-01-05T10:00:00Z";
const post = { content: "Fresh bread", idempotencyKey: "k-time-1",
  platforms: [{ platform: "instagram", accountId: "ig1" }],
  mediaItems: [{ type: "image" as const, url: "https://cdn.fake/m1" }],
  scheduledFor: "2027-01-05T19:30:00+04:00",
  approval: { at: "2027-01-04T09:00:00Z" } };
const door = () => {
  const f = fakeZernio([]);
  return { f, z: createZernio({ apiKey: "k", http: f.http,
    now: () => NOW }) };
};

describe("the post door and the time of a post", () => {
  for (const [name, over, why] of [
    ["a date gone by", { scheduledFor: "2026-12-05T19:30:00+04:00" },
      /gone by/],
    ["this very moment", { scheduledFor: NOW }, /gone by/],
    ["no time zone", { scheduledFor: "2027-01-05T19:30:00" },
      /time zone/],
    ["a day with no time", { scheduledFor: "2027-01-06" }, /time zone/],
    ["16 minutes off the calendar",
      { calendarAt: "2027-01-05T15:14:00Z" }, /calendar/],
    ["an unreadable calendar time", { calendarAt: "soon" }, /calendar/],
  ] as const) {
    it(`refuses ${name} and sends nothing`, async () => {
      const { f, z } = door();
      await expect(z.post({ ...post, ...over })).rejects.toThrow(why);
      expect(f.calls).toHaveLength(0);
    });
  }
  it("sends a row 15 minutes off; the calendar time stays here", async () => {
    const { f, z } = door();
    await z.post({ ...post, calendarAt: "2027-01-05T15:15:00Z" });
    expect(f.calls).toHaveLength(1);
    expect(JSON.stringify(f.calls[0])).not.toContain("calendarAt");
  });
  it("says why, and passes a post with no scheduled time", () => {
    expect(postTimeFault({ ...post, scheduledFor: "2027-01-01T09:00:00Z" },
      NOW)).toMatch(/gone by/);
    const { scheduledFor: _s, ...now } = post;
    expect(postTimeFault({ ...now, publishNow: true }, NOW)).toBeNull();
  });
});
