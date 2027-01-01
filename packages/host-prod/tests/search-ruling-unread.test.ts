// LEDGER 5dp: the search doors put no case to a ruler while the client's
// words cannot be read.
import { expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { searchDoors } from "../src";

it("the search doors' ruler is shown nothing", async () => {
  const asked: unknown[] = [];
  const real = marketingMemoryStore();
  const store = { ...real, list: async (c: string, kind: string) =>
    kind === "intake-chat" ? { ok: false, message: "down" }
      : real.list(c, kind as never) };
  const doors = searchDoors({ out: "unused", store: store as never,
    ask: async (a) => { asked.push(a); return "{}"; } });
  await expect(doors.seen!({ client: "c1", id: "o1",
    brief: { goal: "walk-ins" } } as never, "SET")).rejects.toThrow(/down/);
  expect(asked).toEqual([]);
});
