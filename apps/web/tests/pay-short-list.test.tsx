// LEDGER 5dp: a client whose list is short is told, and led to the chat
// of the very service they ordered. All five services, the real door.
import {
  FORM_COLLECTION,
} from "../../../packages/host-prod/src/social-form";
import {
  SEARCH_FORM, searchFormRecords,
} from "../../../packages/host-prod/src/search-form";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { uaeDayAt } from "../src/lib/uae-day";
import { serviceChat } from "../src/lib/service-chats";
import en from "../src/messages/en.json";
import { html, words } from "./home-orders-kit";

vi.mock("next-intl/server", async () =>
  (await import("./home-orders-kit")).nextIntl());
import { JobPay } from "../src/components/client/job-cards";
import { PayStep } from "../src/components/signup/pay-step";
import { jobOf } from "../src/server/data/mine-job";
import { payNeed } from "../src/server/data/order-truth";
import { CLIENT, jobWorld } from "./job-world";

let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => { w = await jobWorld({ brief: false }); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

const FORMS: Record<string, string> = {
  "organic-social": FORM_COLLECTION, "search-optimisation": SEARCH_FORM };
const LINE = en.signup.checkoutHeld.listNotComplete;

describe("a short list shows the line and a working link", () => {
  it.each(["website", "logo-identity", "organic-social",
    "search-optimisation", "paid-social"])("%s", async (service) => {
    const chosen = await w.w.flow.choose(CLIENT, "lean",
      { start: uaeDayAt(), days: 45 }, service);
    if (!chosen.ok || !chosen.job) throw new Error("no order or job");
    // these two ask their form first (5dp); the list speaks next
    const form = FORMS[service];
    if (form) {
      await searchFormRecords(undefined)!.put(form,
        `${CLIENT}/${chosen.order.id}`, { languages: ["en"], answers: {} });
    }
    const need = await payNeed(w.owner, CLIENT, chosen.order.id);
    expect(need?.code).toBe("list-not-complete");
    const to = new URL(need!.href!, "https://x.test");
    expect(to.pathname).toBe("/client/chat");
    expect(serviceChat(to.searchParams.get("service")!)?.intake)
      .toBe(service);
    const job = await jobOf(w.owner, CLIENT, chosen.job);
    if (!job.ok) throw new Error(job.message);
    const card = await html(await JobPay(
      { v: job.value, job: chosen.job, client: CLIENT }));
    expect(words(card)).toContain(LINE);
    expect(card).toContain(`href="${need!.href}"`);
    const step = await html(await PayStep({ client: CLIENT,
      order: chosen.order.id, waiting: "list-not-complete",
      mend: need!.href, action: async () => {} }));
    expect(step).toContain(`href="${need!.href}"`);
  });
});
