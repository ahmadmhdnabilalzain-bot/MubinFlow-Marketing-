// A paid order the launch lock (4cg) holds is queued again, so it opens
// by itself once the owner lifts the lock.
import { describe, expect, it } from "vitest";
import { machinesOf, orderStarter } from "../src/order-machines";
import { CLIENT } from "./kit";
import { unpaid } from "./unpaid-doors-kit";

describe("the launch lock on a paid order", () => {
  it.each(["organic-social", "logo-identity"])(
    "%s: a later start is queued", async (service) => {
      const w = await unpaid(service);
      delete w.h.launch;
      await w.s.callback(w.ev.body, w.ev.signature);
      const machines = await machinesOf(w.h, w.wiring, "w");
      await orderStarter(w.h, machines)(CLIENT, w.order);
      const q = await w.h.db.query("select 1 from queue_units where "
        + "unique_key = $1", [`order:${w.order}:try:1`]);
      expect(q.rows.length).toBe(1);
      await w.h.close();
    }, 120_000);
});
