// The post record of a send names the calendar version of its order.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { postedOf } from "../src/schedule-posts";

const A = "demo-bakery";

const calendar = (jobNumber: string, version: number) => ({
  record: { jobNumber, period: "2026-12-01-31d",
    envelope: { artifact: "content-calendar", version,
      status: "released" } }, version: 1 });

describe("a send's post record", () => {
  it.each([["s1", 1], ["s2", 101]])(
    "names the calendar of order %s", async (order, version) => {
      const store = marketingMemoryStore();
      const list = async (_c: string, shelf: string, f?: any) => ({
        ok: true as const, records: (shelf === "job" ? [
          { record: { number: "C-0001-J001", order: "s1" }, version: 1 },
          { record: { number: "C-0001-J002", order: "s2" }, version: 1 }]
          : [calendar("C-0001-J001", 1), calendar("C-0001-J002", 101)])
          .filter((x) => !f || f(x.record)) });
      await postedOf({ ports: { store: { ...store, list } } } as never)({
        client: A, order, piece: "a", platform: "instagram",
        accountId: "ig1", postId: "p-1",
        publishAt: "2026-12-20T08:00:00Z", caption: "Fresh", files: [],
        at: "2026-12-20T08:00:00Z" });
      const kept: any = await store.list(A, "post");
      expect(kept.records[0].record.builtFrom)
        .toEqual([{ artifact: "content-calendar", version }]);
    });
});
