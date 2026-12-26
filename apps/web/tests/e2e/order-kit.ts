// A real service ordered at the checkout, as a client does it: the
// days, the service, and the order; social content files its form too.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { mainText } from "./kit";

type Page = import("playwright").Page;
type Shot = (p: Page, name: string) => Promise<void>;
const none: Shot = async () => undefined;

/** The social content form, filed from its chat: package 1, 12 posts. */
export async function fileSocialForm(p: Page, shot: Shot = none) {
  await p.waitForURL(/\/start\/social\?order=/, { timeout: 90_000 });
  const here = p.url();
  await p.goto(here.replace("/start/social", "/client/chat")
    .replace(/\?order=.*/, "?service=social-content"));
  await p.waitForSelector('[data-testid="chat-form"]',
    { timeout: 90_000 });
  await shot(p, "social-content-1b-form-first");
  await p.click('[data-testid="form-link"]');
  await p.waitForSelector('[data-testid="social-form"]',
    { timeout: 90_000 });
  await p.check("input[name=on-instagram]");
  await p.fill("input[name=handle-instagram]", "walkcafe");
  await p.check("input[name=goal][value=enquiries]");
  await p.check("input[name=package][value='1']");
  // 5bf: the client chooses the language of the posts
  await p.check("input[name=languages][value=both]");
  // 4wm: the client picks the first publishing day, no sooner than the
  // earliest day the page offers
  const earliest = await p.getAttribute("input[name=firstDay]", "min");
  await p.fill("input[name=firstDay]", earliest ?? "");
  await shot(p, "social-content-1c-form");
  await p.click('[data-testid="social-form"] button[type=submit]');
  await p.waitForSelector('[data-testid="done"]', { timeout: 60_000 });
  await shot(p, "social-content-1d-form-saved");
  await p.click('[data-testid="chat-link"]');
}

/** Orders one service from the checkout and returns to the checkout.
 * With an unpaid order already there, this one is kept beside it; an
 * order is one per set of dates, so it needs days of its own. */
export async function orderService(p: Page, url: string, client: string,
  service: "website" | "logo-identity" | "organic-social",
  days = "30") {
  await p.goto(`${url}/checkout/${client}`);
  await p.fill("input[name=days]", days);
  await p.check(`input[name=service][value=${service}]`);
  const more = p.locator("input[name=changes][value=new]");
  if (await more.count()) await more.check();
  await p.locator("button[name=tier]").first().click();
  if (service === "organic-social") await fileSocialForm(p);
  await p.waitForURL(/\/client\/chat/, { timeout: 90_000 });
  await mainText(p);
  await p.goto(`${url}/checkout/${client}`);
  await p.waitForSelector("[data-testid=pay-step]");
}

/** The test world's price table (the real one holds none, LEDGER 4qq):
 * the frozen content packages and a price for each job ordered here. */
export function testPrices(folder: string): string {
  const packages = JSON.parse(readFileSync(path.resolve(
    import.meta.dirname, "../../../../packages/signup/tests/fixtures",
    "prices.json"), "utf8"));
  const file = path.join(folder, "test-prices.json");
  writeFileSync(file, JSON.stringify({ ...packages, website: "2500.00",
    "logo-identity": "1500.00" }));
  return file;
}
