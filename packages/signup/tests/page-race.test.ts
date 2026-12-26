// The order changes while its payment page is being made.
import { describe, expect, it } from "vitest";
import { ordered, URLS } from "./page-kit";

async function during(change: (t: Awaited<ReturnType<typeof ordered>>)
  => Promise<unknown>) {
  const t = await ordered();
  const real = t.w.pay.port.create;
  let made = "", once = true;
  t.w.pay.port.create = async (i) => {
    const r = await real(i);
    if (r.ok && once) {
      once = false;
      made = r.session;
      await change(t);
    }
    return r;
  };
  const r = await t.w.flow.pay(t.client, t.id, URLS);
  return { t, r, made };
}

describe("an order that changed while its page was made", () => {
  it.each([["another service at the same sum", "logo-identity", 250_000],
    ["another service at another sum", "logo-identity", 500_000],
    ["another sum", "website", 500_000]])(
    "%s: the page is not offered and starts nothing",
    async (_, service, fils) => {
      const { t, r, made } = await during((x) => {
        x.prices[service] = fils;
        return x.choose(service);
      });
      expect(r).toMatchObject({ ok: false, code: "payment-page-open" });
      expect(t.w.pay.pending.has(made)).toBe(false);
      const after = await t.read();
      expect([after.session, after.grossFils]).toEqual([undefined, fils]);
      await t.paid(made, 250_000);
      expect([t.started, (await t.read()).grossFils]).toEqual([[], fils]);
    });
});
