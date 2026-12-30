// LEDGER 5dp: a client who still owes answers is told, and led to where
// they are given: nothing filed, and one line short, for all five
// services through the real door, and on the checkout page itself.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  FORM_COLLECTION,
} from "../../../packages/host-prod/src/social-form";
import {
  SEARCH_FORM, searchFormRecords,
} from "../../../packages/host-prod/src/search-form";
import { giveList } from "../../../packages/signup/tests/list-kit";
import { payMend } from "../src/lib/pay-mend";
import { uaeDayAt } from "../src/lib/uae-day";
import { serviceChat } from "../src/lib/service-chats";
import en from "../src/messages/en.json";
import { html, words } from "./home-orders-kit";

vi.mock("next-intl/server", async () =>
  (await import("./home-orders-kit")).nextIntl());
vi.mock("../src/server/signup-seat", () => ({
  seatForClient: async () => ({}) }));
vi.mock("../src/server/data/waiting", () => ({
  waitingFor: async () => [] }));
import Checkout from "../src/app/checkout/[client]/page";
import { JobPay } from "../src/components/client/job-cards";
import { jobOf } from "../src/server/data/mine-job";
import { payNeed } from "../src/server/data/order-truth";
import { CLIENT, jobWorld } from "./job-world";

let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => {
  w = await jobWorld({ brief: false });
  // the client has a logo and a site: no order here waits for one (4lu)
  const store = w.kit.ports.store, key = `${CLIENT}/paid-search`;
  await giveList(store, CLIENT, "earlier", "paid-search");
  const r = await store.get(CLIENT, "intake-chat", key);
  if (!r.ok) throw new Error(r.message);
  const at = new Date().toISOString();
  const put = await store.replace(CLIENT, "intake-chat", { ...r.record,
    floor: { ...r.record.floor, logoFiles: { value: "logo.svg", at },
      website: { value: "example.com", at } } }, r.version);
  if (!put.ok) throw new Error(put.message);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const FORMS: Record<string, [string, string]> = {
  "organic-social": [FORM_COLLECTION, "/start/social"],
  "search-optimisation": [SEARCH_FORM, "/start/seo"] };

/** The line and the link, on the job page and on the checkout page. */
async function told(order: string, job: string) {
  const need = (await payNeed(CLIENT, order))!;
  const view = await jobOf(w.owner, CLIENT, job);
  if (!view.ok) throw new Error(view.message);
  const card = await html(await JobPay(
    { v: view.value, job, client: CLIENT }));
  const page = await html(await Checkout({
    params: Promise.resolve({ client: CLIENT }),
    searchParams: Promise.resolve({ order }) }));
  expect(words(card)).toContain(en.payFirst[
    need.code as "list-not-complete"]);
  for (const at of [card, page]) {
    expect(at).toContain(`href="${need.href!.replace(/&/g, "&amp;")}"`);
  }
  expect(page).toContain('data-testid="pay-mend"');
  return need;
}
const chatFor = (href: string) => serviceChat(
  new URL(href, "https://x.test").searchParams.get("service")!)?.intake;

// the ads form gate needs the production database, so its page is
// checked here and its hold in host-prod
it("an unfiled ads form is mended on the ads form", () => {
  expect(payMend("form-not-filled", "paid-social", "o 1"))
    .toBe("/start/ads?order=o%201");
});

it("with no service named the link is the chat that asks which", () => {
  expect(payMend("list-not-complete", "", "o")).toBe("/client/chat");
});

describe("answers still owed show the line and a working link", () => {
  it.each(["website", "logo-identity", "organic-social",
    "search-optimisation", "paid-social"])("%s", async (service) => {
    const chosen = await w.w.flow.choose(CLIENT, "lean",
      { start: uaeDayAt(), days: 45 }, service);
    if (!chosen.ok || !chosen.job) throw new Error("no order or job");
    const id = chosen.order.id;
    // nothing filed
    const none = await told(id, chosen.job);
    const form = FORMS[service];
    if (form) {
      expect(none.code).toBe("form-not-filled");
      expect(none.href).toBe(`${form[1]}?order=${encodeURIComponent(id)}`);
      await searchFormRecords(undefined)!.put(form[0], `${CLIENT}/${id}`,
        { languages: ["en"], answers: {} });
    } else {
      expect(chatFor(none.href!)).toBe(service);
    }
    // one line short
    await giveList(w.kit.ports.store, CLIENT, id, service, ["approver"]);
    const short = await told(id, chosen.job);
    expect(short.code).toBe("list-not-complete");
    expect(chatFor(short.href!)).toBe(service);
  }, 60_000);
});
