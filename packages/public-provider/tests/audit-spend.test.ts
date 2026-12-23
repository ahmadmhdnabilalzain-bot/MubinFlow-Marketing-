// A later page that fails must not take back money already spent.
import { describe, expect, it } from "vitest";
import { json } from "./kit";
import { trendRig } from "./trend-kit";

const TAG = "/v1/tiktok/search/hashtag";
const vid = { aweme_id: "1", create_time: Date.parse("2026-12-09") / 1000,
  author: { unique_id: "ann" }, statistics: { play_count: 5 } };

describe("the running spend", () => {
  it("counts the pages that were read when a later one fails", async () => {
    let n = 0;
    const r = await trendRig({ routes: [(q) =>
      new URL(q.url).pathname !== TAG ? undefined
        : ++n === 1 ? json(200, { aweme_list: [vid], has_more: true,
          cursor: 10, credits_charged: 1 }) : json(500, {})] });
    const a: any = await r.reader.read(
      { kind: "tag", term: "bread", pages: 3 });
    expect(a.ok).toBe(true);
    const one = await trendRig({ routes: [(q) =>
      new URL(q.url).pathname !== TAG ? undefined : json(200,
        { aweme_list: [vid], has_more: false, credits_charged: 1 })] });
    await one.reader.read({ kind: "tag", term: "bread" });
    expect(r.reader.spentMicros()).toBeGreaterThanOrEqual(
      one.reader.spentMicros());
  });
});
