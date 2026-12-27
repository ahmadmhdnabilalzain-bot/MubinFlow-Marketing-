// Asks that cannot be read are never "none": what was seen is kept, one
// row says it, and it goes when they are read again.
import { describe, expect, it } from "vitest";
import { changeWorld, CHANGE_CLIENT } from "./change-kit";

type List = (...a: unknown[]) => Promise<unknown>;

describe("the asks unreadable", () => {
  it("hold one row over ten ticks, closed by a good read", async () => {
    const w = await changeWorld({}, undefined, false);
    await w.ask("Make the headline larger.");
    await w.tick();
    const seen = () => w.order().changeSeen;
    expect(seen()).toEqual([1]);
    const store = w.h.ports.store as never as { list: List };
    const real = store.list.bind(store);
    store.list = async (...a) => (a[1] === "job-adjustment"
      ? { ok: false, code: "read-failed", message: "down" } : real(...a));
    for (let i = 0; i < 10; i += 1) await w.tick();
    expect(seen()).toEqual([1]);
    const open = async () => {
      const l = await w.s.list(CHANGE_CLIENT, "alarm", (a) => !a.closedAt
        && a.figures.includes("job-adjustment records could not be read"));
      return l.ok ? l.records.length : -1;
    };
    expect(await open()).toBe(1);
    store.list = real;
    for (let i = 0; i < 2; i += 1) await w.tick();
    expect(await open()).toBe(0);
  }, 90_000);
});
