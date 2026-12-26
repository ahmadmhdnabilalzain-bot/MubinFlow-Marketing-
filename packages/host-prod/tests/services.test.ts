import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { getUnit, workRound } from "@payroll/marketing-queue";
import { hostServices } from "../src";
import { giveList } from "../../signup/tests/list-kit";
import { CLIENT, freshDb, FULL, host } from "./kit";

const ORDER = `${CLIENT}-order`;
const awaiting = (at: string) => ({ id: ORDER, client: CLIENT,
  tier: "standard", service: "website" as const,
  lines: [{ kind: "service" as const, description: "Work", quantity: 1,
    unitFils: 5000, netFils: 5000 }],
  netFils: 5000, grossFils: 5000, creditFils: 0,
  state: "awaiting-payment" as const, session: "cs_1", notices: [],
  createdAt: at, period: { start: "2026-12-08", end: "2026-12-08",
    days: 1 } });

/** The provider's "paid" call-back, signed with the host's hook. */
function signedPaid(ms: number) {
  const body = JSON.stringify({ id: "evt_1",
    type: "checkout.session.completed", data: { object: { id: "cs_1",
      payment_status: "paid", amount_total: 5000, currency: "aed",
      metadata: { client: CLIENT, order: ORDER } } } });
  const at = Math.floor(ms / 1000);
  const v1 = createHmac("sha256", "whsec_0001").update(`${at}.${body}`)
    .digest("hex");
  return { body, signature: `t=${at},v1=${v1}` };
}

describe("the product's services over the built host", () => {
  it("are one composition: every service, sign-up and the tools",
    async () => {
      const h = await host(await freshDb());
      const s = hostServices(h);
      for (const k of ["queue", "plan", "billing", "setup", "intake",
        "changes", "switches", "meter", "orchestrator", "figures",
        "signup", "tools", "openClient"] as const) {
        expect(s[k], k).toBeDefined();
      }
      const world = await s.signup();
      expect(world.provider).toBe("scripted"); // key only, no webhook secret
      expect(await world.studyFee()).toBeNull();
      expect(await s.signup()).toBe(world);
      await h.close();
    });
  it("applies a payment call-back as a unit, once the service is up",
    async () => {
      const db = await freshDb();
      const h = await host(db, {}, { secrets: { ...FULL.secrets,
        "stripe-hook": "HOOK" }, vendors: { stripe: { on: true,
        keySecret: "stripe-key", webhookSecret: "stripe-hook" } } });
      const call = signedPaid(h.time.ms());
      const run = async (signature = call.signature) => {
        const u = await h.queue.enqueue({ client: CLIENT,
          kind: "payment-callback", key: `cb:${Math.random()}`,
          payload: { body: call.body, signature } });
        await workRound({ db, now: h.time.ms, handlers:
          h.queue.handlers, id: "w", slots: 1, settings:
          h.queue.settings });
        return (await getUnit(db, u.unit.id))!;
      };
      const before = await run();
      expect(before.lastCause).toContain("no sign-up service");
      const w = await hostServices(h).signup();
      // the order's questions are answered, else the money is held
      await giveList(h.ports.store, CLIENT, ORDER, "website");
      await w.book.saveOrder(awaiting(h.time.iso()));
      await giveList(h.ports.store, CLIENT, ORDER, "website");
      // a signature that is not the provider's pays for nothing
      const forged = `t=${call.signature.slice(2).split(",")[0]},v1=`
        + "0".repeat(64);
      expect((await run(forged)).state).toBe("failed");
      expect((await w.book.order(CLIENT, ORDER))!.state)
        .toBe("awaiting-payment");
      expect((await run()).state).toBe("done");
      expect((await w.book.order(CLIENT, ORDER))!.state).toBe("paid");
      expect(await w.book.invoices(CLIENT)).toHaveLength(1);
      await h.close();
    });

});
