// LEDGER 5dp: the till itself asks for the content and search forms, not
// only the page that shows the button.
import { describe, expect, it } from "vitest";
import { checkoutHolds } from "../src/checkout-holds";
import { searchFormRecords, writeSearchForm } from "../src/search-form";
import { socialFormRecords, writeSocialForm } from "../src/social-form";
import { CLIENT, freshDb, host } from "./kit";
import { haveLogo } from "./logo-in-hand-kit";

const order = (service: string) => ({ id: "o-1", service,
  createdAt: "2026-12-24T09:00:00.000Z" });
const WAIT = { code: "form-not-filled" };

describe("an order whose form is not filled", () => {
  it("holds a content order until its form is filed", async () => {
    const h = await host(await freshDb());
    await haveLogo(h);
    const hooks = checkoutHolds(h.ports.store, h);
    const o = order("organic-social");
    expect(await hooks.readyToPay(CLIENT, o)).toMatchObject(WAIT);
    const w = await writeSocialForm(socialFormRecords(h)!, CLIENT, o.id,
      { platforms: [{ platform: "instagram", handle: "example.shop" }],
        goal: "enquiries", package: 1, languages: ["en"] } as never);
    expect(w).toMatchObject({ ok: true });
    expect(await hooks.readyToPay(CLIENT, o)).toBeUndefined();
    await h.close();
  });

  it("holds a search order until its form is filed", async () => {
    const h = await host(await freshDb());
    const hooks = checkoutHolds(h.ports.store, h);
    const o = order("search-optimisation");
    expect(await hooks.readyToPay(CLIENT, o)).toMatchObject(WAIT);
    const w = await writeSearchForm(searchFormRecords(h)!, CLIENT, o.id,
      { site: "https://example.com", sector: "food",
        areas: ["dubai"], goals: ["calls"], languages: ["en"] });
    expect(w).toMatchObject({ ok: true });
    expect(await hooks.readyToPay(CLIENT, o)).toBeUndefined();
    await h.close();
  });
});
