// A client who reads that the posts are with our team is promised no
// time for them.
import { expect, it } from "vitest";
import { delayed, delayMatter } from "../src/delay-lines";
import { MIX1, monthRig } from "./social-month-kit";

it("says no making time once the order is with our team", async () => {
  const run = async (held: boolean) => {
    const k = monthRig({ mix: MIX1, plan: true });
    if (held) {
      await delayed({ records: k.rec, host: { ports: { store: {
        get: async () => ({ ok: false }) } } } } as never, "demo-bakery",
      { matter: delayMatter("social-order:o1", "paid"),
        at: "2026-12-01T00:00:00.000Z", team: true });
    }
    await k.tick();
    return (await k.msgs()).filter((m) => /making your/i.test(m.en)).length;
  };
  expect(await run(false)).toBeGreaterThan(0);
  expect(await run(true)).toBe(0);
});
