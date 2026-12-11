import { describe, expect, it } from "vitest";
import { CLIENT, data, rig } from "./kit";

const store = (o: { currency?: string; langs?: string[];
  enabled?: string[]; country?: string } = {}) => () => data({
  shop: { name: "Demo Bakery", primaryDomain: { host: "shop.demo.example",
    url: "https://shop.demo.example" }, paymentSettings: { currencyCode:
    "AED", countryCode: "AE", enabledPresentmentCurrencies:
    o.enabled ?? ["AED", "USD"] } },
  localization: { country: { isoCode: "AE", currency: { isoCode: "AED" } },
    language: { isoCode: "AR" }, availableCountries: [{
      isoCode: o.country ?? "AE", currency: { isoCode:
        o.currency ?? "AED" }, availableLanguages: (o.langs ?? ["EN",
        "AR"]).map((isoCode) => ({ isoCode })) }] } });

describe("the free set-up check", () => {
  const ar = { market: { country: "AE", language: "AR" } };
  it("says ready, and names the primary host to allow", async () => {
    const { shop } = await rig(store());
    expect(await shop.setupCheck(CLIENT, ar)).toMatchObject({ ok: true,
      ready: true, todo: [], shop: "Demo Bakery",
      checkoutHosts: ["shop.demo.example"] });
  });
  it("lists each thing still to do, in the client's terms", async () => {
    const a = await rig(store({ currency: "USD" }));
    const r: any = await a.shop.setupCheck(CLIENT, ar);
    expect(r.ready).toBe(false);
    expect(r.todo[0]).toContain("AED");
    const b = await rig(store({ langs: ["EN"] }));
    expect((await b.shop.setupCheck(CLIENT, ar) as any).todo[0])
      .toContain("AR is not offered");
    const c = await rig(store({ enabled: ["USD"] }));
    expect((await c.shop.setupCheck(CLIENT, ar) as any).todo[0])
      .toContain("presentment");
    const d = await rig(store({ country: "SA" }));
    expect((await d.shop.setupCheck(CLIENT, ar) as any).todo[0])
      .toContain("market is not available");
  });
  it("refuses with no token, naming what to ask for", async () => {
    const { shop } = await rig(store(), { tokenless: true });
    expect(await shop.setupCheck(CLIENT)).toMatchObject({
      code: "not-connected" });
  });
});
