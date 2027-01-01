// The expected range of a post comes from the latest period's calendar,
// whatever the version numbers of earlier periods.
import { describe, expect, it } from "vitest";
import {
  marketingExpectedForPost,
} from "../../../src/marketing/services/toolhost-calendar";

const calendar = (period: string, version: number, low: number) => ({
  record: { period, envelope: { artifact: "content-calendar", version,
    status: "released" }, body: {
    postSlots: [{ id: "s1", platform: "instagram" }],
    postContent: [{ id: "s1", contentType: "carousel",
      expected: { low, high: low + 1, basis: "b" } }] } } });

describe("marketingExpectedForPost", () => {
  it("reads the latest period first", async () => {
    const records = [calendar("2026-11-01-30d", 3, 10),
      calendar("2026-12-01-31d", 1, 500)];
    // a client with no orders: only its documents
    const store = { list: async (_c: string, n: string,
      f: (d: unknown) => boolean) => ({ ok: true, records:
      n === "document" ? records.filter((r) => f(r.record)) : [] }) };
    const got = await marketingExpectedForPost(store as never, "c",
      { platform: "instagram", kind: "carousel" });
    expect(got?.low).toBe(500);
  });
});
