// A paid website order that cannot be opened stays open: tried again
// after a longer wait each time, and told to our team once.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { machinesOf, orderStarter } from "../src/order-machines";
import { CLIENT, freshDb, hand, host } from "./kit";

describe("a website order that fails to open", () => {
  it("is tried again, later each time, and told once", async () => {
    const clock = hand();
    const h = await host(await freshDb(), { now: clock });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "or-"));
    const wiring = { env: { MARKETING_ORDERS_DIR: dir }, order: {
      files: () => ({}), tools: {} as never,
      flow: { main: async () => {} } } };
    const at = h.time.iso();
    await h.ports.store.create(CLIENT, "signup-order", { id: "o1",
      client: CLIENT, tier: "standard", service: "website",
      lines: [{ kind: "service", description: "Site", quantity: 1,
        unitFils: 100, netFils: 100 }], netFils: 100, grossFils: 100,
      creditFils: 0, state: "paid", paidAt: at, notices: [],
      period: { start: "2026-12-08", end: "2026-12-08", days: 1 },
      createdAt: at });
    await h.ports.store.create(CLIENT, "signup-payment", { id: "evt-1",
      client: CLIENT, order: "o1", kind: "paid", amountFils: 100, at });
    const start = orderStarter(h, await machinesOf(h, wiring, "w"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const waits: number[] = [];
    for (let n = 1; n <= 7; n++) {
      expect(await start(CLIENT, "o1")).toMatchObject({ ok: true,
        message: expect.stringContaining("tried again") });
      const r = await h.db.query("select not_before_ms, created_ms from "
        + "queue_units where unique_key = $1", [`order:o1:try:${n}`]);
      waits.push((Number(r.rows[0]!.not_before_ms)
        - Number(r.rows[0]!.created_ms)) / 60_000);
    }
    warn.mockRestore();
    expect(waits).toEqual([5, 15, 60, 240, 1440, 1440, 1440]);
    const told = await h.db.query("select key from host_kv where area = "
      + "'runner-held' and key like 'open:%'");
    expect(told.rows).toHaveLength(1);
  });
});
