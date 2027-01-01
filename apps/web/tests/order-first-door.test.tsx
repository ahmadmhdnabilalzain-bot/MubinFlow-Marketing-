// The five services, sold with no tier: a brand-new client with no
// document on file orders each one through the web's own action and,
// with a price set and its one checklist answered, reaches the payment
// page.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { marketingChatKey } from "@payroll/contract";
import { marketingBriefHash } from "@payroll/marketing/marketing";
import { marketingYesOnOrder } from
  "../../../packages/marketing/src/marketing/services/intake-chat-yes";
import { giveList } from "../../../packages/signup/tests/list-kit";
import { readWhole } from
  "../../../packages/marketing/tests/marketing/services/list-kit";
import {
  socialFormRecords, writeSocialForm,
} from "../../../packages/host-prod/src/social-form";
import {
  SEARCH_FORM, searchFormRecords,
} from "../../../packages/host-prod/src/search-form";
import { uaeDayAt } from "../src/lib/uae-day";
import { html } from "./home-orders-kit";

vi.mock("next-intl/server", async () =>
  (await import("./home-orders-kit")).nextIntl());
vi.mock("next/navigation", async (real) => ({
  ...await real<object>(),
  redirect: (to: string) => { throw new Error(`to ${to}`); } }));
vi.mock("../src/server/signup-seat", () => ({
  seatForClient: async () => ({}) }));
vi.mock("../src/server/data/waiting", () => ({
  waitingFor: async () => [] }));
import Checkout from "../src/app/checkout/[client]/page";
import { orderService } from "../src/app/checkout/[client]/actions";
import { clientWorld } from "../src/server/signup";
import { jobWorld } from "./job-world";

const PRICES = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "fd-")),
  "prices.json");
fs.writeFileSync(PRICES, JSON.stringify({ website: "2500.00",
  "logo-identity": "600.00", "search-optimisation": "1200.00",
  "paid-social": "900.00", "organic-social-1": "5000.00" }));
const SERVICES = ["website", "logo-identity", "organic-social",
  "search-optimisation", "paid-social"];

let w: Awaited<ReturnType<typeof jobWorld>>;
let app: Awaited<ReturnType<typeof clientWorld>>;
beforeAll(async () => {
  w = await jobWorld({ brief: false });
  // as a real host: these prices, and no demonstration tiers
  process.env["MARKETING_PRICES_FILE"] = PRICES;
  delete process.env["MARKETING_SIGNUP_DEMO_TIERS"];
  delete (globalThis as { __signup?: unknown }).__signup;
  app = await clientWorld();
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

async function newClient(n: number) {
  const flow = app.flow;
  const email = `new${n}@example.test`;
  const s = await flow.start(email);
  if (!s.ok) throw new Error(s.message);
  await flow.confirm(s.proof, app.proof.sent.at(-1)!.code);
  const c = await flow.complete({ mobile: "0500000001", email,
    proof: s.proof, business: `New Shop ${n}`,
    terms: app.texts.terms.version, privacy: app.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  return c.client;
}

const press = async (client: string, service: string) => {
  const f = new FormData();
  Object.entries({ client, service, start: uaeDayAt(), days: "30" })
    .forEach(([k, v]) => f.set(k, v));
  return orderService(f).then(() => "", (e: Error) => e.message);
};

describe("a brand-new client orders", () => {
  it.each(SERVICES.map((s, i) => [s, i] as const))("%s", async (service,
    i) => {
    const client = await newClient(i);
    const page = await html(await Checkout({
      params: Promise.resolve({ client }),
      searchParams: Promise.resolve({}) }));
    expect(page).toContain('data-testid="order-service"');
    expect(await press(client, service)).not.toContain("error=");
    const [o] = await app.book.orders(client);
    expect(o).toMatchObject({ service, state: "awaiting-payment" });
    // the order's own form, where it has one, and its one checklist
    if (service === "organic-social") {
      await writeSocialForm(socialFormRecords(undefined)!, client, o!.id,
        { platforms: [{ platform: "instagram", handle: "new.shop" }],
          goal: "enquiries", package: 1 } as never);
      await app.flow.stampPackage(client, o!.id, 1);
    }
    if (service === "search-optimisation") {
      await searchFormRecords(undefined)!.put(SEARCH_FORM,
        `${client}/${o!.id}`, { languages: ["en"], answers: {} });
    }
    const store = w.kit.ports.store;
    await giveList(store, client, o!.id, service);
    // their logo and site are theirs, so no order waits for one (4lu)
    const key = marketingChatKey(client, service as "website");
    const chat = await store.get(client, "intake-chat", key);
    if (!chat.ok) throw new Error(chat.message);
    const at = new Date().toISOString();
    const st: any = { ...chat.record, floor: { ...chat.record.floor,
      website: { value: "example.com", at, said: "0" },
      cardWebsite: { value: "example.com", at, said: "0" } } };
    readWhole(st);
    // their one yes, to the whole brief as it now stands
    const hash = marketingBriefHash(st);
    st.briefYes = { ...st.briefYes, hash };
    await store.replace(client, "intake-chat", st, chat.version);
    expect(await marketingYesOnOrder(store, client, o!.id,
      { at, by: client, hash }, undefined,
      service === "paid-social" ? 3000 : undefined)).toBe(true);
    const paid = await app.flow.pay(client, o!.id,
      { success: "/ok", cancel: "/no" });
    expect(paid, JSON.stringify(paid)).toMatchObject({ ok: true });
  }, 60_000);
});
