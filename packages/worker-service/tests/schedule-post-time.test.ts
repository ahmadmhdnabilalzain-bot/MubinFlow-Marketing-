// A queued post whose time has left the month's calendar is refused
// with its reason and never sent; a missed slot still gets a new time.
import { describe, expect, it } from "vitest";
import { POSTS, type PostResult } from "../src/schedule-core";
import { piece, rig } from "./schedule-kit";

const signed = { how: "client-signed-in" as const,
  at: "2026-12-20T09:00:00Z", fingerprint: "f1" };
const SLOT = "2026-12-23T15:30:00.000Z";
const queued = async (publishAt: string) => {
  const r = rig({ pieces: [piece({ approval: signed, publishAt })] });
  await r.tick("2026-12-21T06:00:00.000Z");
  await r.tick("2026-12-21T06:10:00.000Z");
  return r;
};

describe("a post and the month's calendar", () => {
  it("refuses a time the calendar has since moved", async () => {
    const r = await queued(SLOT);
    r.state.pieces = [piece({ approval: signed,
      publishAt: "2026-12-24T15:30:00.000Z" })];
    await expect(r.drain("2026-12-21T06:20:00.000Z"))
      .rejects.toThrow(/calendar/);
    expect(r.fake.posts.size).toBe(0);
    const got = await r.records.get<PostResult>(POSTS,
      "demo-bakery/o1/s1");
    expect(got?.state).toBe("failed");
    expect(got?.reasons?.join()).toMatch(/calendar/);
  });
  it("sends at the calendar's own time", async () => {
    const r = await queued(SLOT);
    expect(await r.drain("2026-12-21T06:20:00.000Z")).toEqual(["posted"]);
  });
  it("sends a missed slot at its new time", async () => {
    const r = await queued("2026-12-20T15:30:00.000Z");
    expect(await r.drain("2026-12-21T06:20:00.000Z")).toEqual(["posted"]);
  });
});
