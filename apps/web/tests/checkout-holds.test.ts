// LEDGER 4un, 5bf: the app's checkout holds what the host's holds. With
// a production host, an ads order waits for its form; each hold has its
// own line for the client.
import { giveList } from
  "../../../packages/marketing/tests/marketing/services/list-kit";
import { marketingAdsFormFields } from "@payroll/contract";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { adsFormStore } from "../../../packages/host-prod/src/ads-form";
import { giveAdFiles } from
  "../../../packages/host-prod/tests/ads-files-kit";
import { freshDb, host } from "../../../packages/host-prod/tests/kit";
import en from "../src/messages/en.json";
import { world } from "../src/server/signup-world";
import { CLIENT, jobWorld } from "./job-world";

vi.mock("next-intl/server", () => ({ getLocale: async () => "en" }));

let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const ticked = () => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ platform: "meta",
    "meta-page": "yes",
    goal: "awareness", emirate: "dubai", language: "english",
    budget: "5000", tier: "start" })) f.append(k, v);
  return f;
};

describe("an ads order on the app", () => {
  it("cannot be paid until its form is filled", async () => {
    const h = await host(await freshDb());
    // the till sells only what is connected: the connectors are on
    Object.assign(h.config.vendors.zernio, { on: true, live: true,
      keySecret: "k" });
    vi.spyOn(h.vault, "open").mockResolvedValue("test-key" as never);
    delete (globalThis as { __signup?: unknown }).__signup;
    await giveAdFiles(h, CLIENT);
    const app = await world({ ...w.kit, prod: h });
    const c = await app.flow.choose(CLIENT, "lean",
      { start: "2027-05-01", days: 30 }, "paid-social");
    if (!c.ok) throw new Error(c.message);
    // the logo is on their list, so only the form is owed (4lu)
    await giveList(w.kit.ports.store, CLIENT, c.order.id, "paid-social");
    expect(await app.flow.payState(CLIENT, c.order.id))
      .toMatchObject({ ok: false, code: "form-not-filled" });
    const saved = await adsFormStore(h.db, h.time.iso).save(CLIENT,
      c.order.id, marketingAdsFormFields(ticked()));
    expect(saved).toMatchObject({ ok: true });
    expect(await app.flow.payState(CLIENT, c.order.id))
      .not.toMatchObject({ code: "form-not-filled" });
    await h.close();
  }, 120_000);
  it("tells the client each hold in its own words", () => {
    expect(en.signup.checkoutHeld.listNotComplete).toMatch(/questions/);
    expect(en.payFirst["arabic-logo-not-ready"]).toMatch(/Arabic only/);
  });
});
