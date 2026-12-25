// Threads' figures: one day's account totals and each post's own.
import { describe, expect, it } from "vitest";
import { marketingShapeOf } from "../../engine/src/marketing/figures-shapes";
import { threadsReads } from "../src/read";

const seen: string[] = [];
const ctx = (answer: (path: string) => object) => ({ blocked: new Map(),
  known: new Set(), o: { clock: { now: async () => ({ ok: true,
    instant: "2026-12-09T05:00:00Z" }) }, adapter: {},
  store: { get: async () => ({ ok: true, version: 1, record: {
    state: "linked", secretRef: "r" } }) },
  secrets: { open: async () => ({ ok: true, value: JSON.stringify({ v: 1,
    user: "TH-token-0001", id: "77", name: "demo" }) }) } },
  http: async (r: { url: string }) => { seen.push(r.url);
    return { status: 200, headers: {}, body: new TextEncoder().encode(
      JSON.stringify(answer(new URL(r.url).pathname))) }; } }) as never;

const answers = (path: string) => path.endsWith("/threads_insights")
  ? { data: [{ name: "views", values: [{ value: 40 }] },
    { name: "likes", total_value: { value: 5 } },
    { name: "replies", total_value: { value: 2 } }] }
  : path.endsWith("/threads") ? { data: [{ id: "900" }] }
    : { data: [{ name: "views", values: [{ value: 30 }] },
      { name: "reposts", values: [{ value: 1 }] }] };

describe("reading Threads", () => {
  it("gives the day and the posts in the shape the figures take",
    async () => {
      const r: any = await threadsReads(ctx(answers)).read("demo-bakery",
        { platform: "threads", question: "results", from: "2026-12-08",
          to: "2026-12-08" } as never);
      expect(r.ok, JSON.stringify(r)).toBe(true);
      const shape = marketingShapeOf("threads", r.answer.data);
      expect(shape.days).toEqual([{ day: "2026-12-08",
        figures: { views: 40, likes: 5, comments: 2 } }]);
      expect(shape.posts).toEqual([{ id: "900",
        figures: { views: 30, shares: 1 } }]);
    });
  it("refuses a question it does not answer", async () => {
    expect(await threadsReads(ctx(answers)).read("demo-bakery",
      { platform: "threads", question: "rival-ads" } as never))
      .toMatchObject({ ok: false, code: "operation-not-offered" });
  });
});
