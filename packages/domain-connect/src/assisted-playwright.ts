// The real browser behind `AssistedPage` (LEDGER 4np), on Playwright.
// Two guards sit here besides the runner's own: a top-level navigation
// to an address off the allowed list is aborted before it leaves, and
// every screenshot covers every field first (Playwright's `mask`), so
// a typed login is never in a picture. The labels and cell order were
// written from the guides' screens and the local mocks; the real
// provider pages are to be confirmed in a first supervised run.
import type { Locator, Page } from "playwright-core";
import type { AssistedPage, PageRow } from "./assisted-page";

const CODE = /verification code|sign-in code|authenticator|one-time/i;

/** A read that a page reload can cut short is tried again: the page
 * settles, then the read is repeated (at most three times). */
async function settled<T>(page: Page, read: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i += 1) {
    await page.waitForLoadState("networkidle").catch(() => undefined);
    try { return await read(); } catch (e) {
      if (i >= 2) throw e;
      await page.waitForTimeout(300);
    }
  }
}

/** Wraps a Playwright page; `allow` is the provider's page rule. */
export async function marketingBrowserPage(
  page: Page, allow: (url: string) => boolean,
): Promise<AssistedPage> {
  await page.route("**/*", (r) => {
    const q = r.request();
    const nav = q.isNavigationRequest() && q.frame() === page.mainFrame();
    return nav && !allow(q.url()) ? r.abort("blockedbyclient")
      : r.continue();
  });
  const by = (label: string): Locator => page.getByLabel(label,
    { exact: true }).first();
  const named = (label: string): Locator => {
    const l = label.replace(/^\+\s*/, "");
    return page.getByRole("button", { name: l }).or(page.getByRole("tab",
      { name: l })).or(page.getByRole("link", { name: l })).first();
  };
  return {
    goto: async (u) => { await page.goto(u); },
    url: () => page.url(),
    signIn: async (user, pass) => {
      await page.locator("input[name=username], input[type=email], "
        + "input[name=email]").first().fill(user);
      await page.locator("input[type=password]").first().fill(pass);
      await page.getByRole("button", { name: /sign in|log in/i }).first()
        .click();
    },
    wantsCode: async () => (await page.locator("body").innerText())
      .match(CODE) !== null,
    enterCode: async (code) => {
      await page.locator("input[autocomplete=one-time-code], "
        + "input[name=code]").first().fill(code);
      await page.getByRole("button", { name: /verify|continue|submit/i })
        .first().click();
    },
    click: async (label) => {
      await named(label).click();
      await page.waitForLoadState("networkidle").catch(() => undefined);
    },
    openDomain: async (d) => {
      await page.getByRole("link", { name: d }).first().click();
    },
    choose: async (label, value) => {
      await by(label).selectOption(value);
    },
    fill: async (label, value) => { await by(label).fill(value); },
    dnsOnly: async () => {
      const t = page.getByLabel(/proxy status/i).first();
      if (await t.count() > 0 && await t.isChecked()) await t.click();
    },
    rows: async (): Promise<PageRow[]> => (await settled(page, () =>
      page.locator("table tr").evaluateAll((trs) => trs.map((tr) =>
        Array.from(tr.querySelectorAll("td")).map((td) =>
          (td.textContent ?? "").trim())))))
      .filter((c) => c.length >= 3)
      .map(([type, name, value]) => ({ type: type as string,
        name: name as string, value: value as string })),
    screenshot: async () => settled(page, async () =>
      new Uint8Array(await page.screenshot({ timeout: 5000,
        mask: [page.locator("input, textarea, select")],
        maskColor: "#555555" }))),
    close: async () => { await page.close(); },
  };
}
