import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, startApp, type Server } from "./kit";

let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  const folder = mkdtempSync(path.join(tmpdir(), "web-signup-"));
  app = await startApp(folder, 3130, { MARKETING_DEV_SIGNIN: "0",
    MARKETING_SIGNUP: "scripted" });
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

type Page = import("playwright").Page;

/** Signs a made-up business up and lands on its checkout page. */
async function signUp(p: Page, email: string, business: string) {
  await p.goto(`${app.url}/sign-up`);
  await p.fill("#email", email);
  await p.click("button[type=submit]");
  const code = await p.locator("[data-testid=scripted-code]").innerText();
  await p.fill("#code", code);
  await p.click("button[type=submit]");
  await p.fill("#business", business);
  await p.check("input[name=accept]");
  await p.click("button[type=submit]");
  await p.waitForURL(/\/checkout\/[^/]+$/);
}

describe("sign-up, tier, payment, invoice", () => {
  it("opens work after a paid order, and shows the invoice",
    async () => {
      const ctx = await browser.newContext({ viewport: { width: 390,
        height: 844 } });
      const p = await ctx.newPage();
      await signUp(p, "owner@example.test", "Rimal Cafe");
      await p.click("button[name=tier][value=standard]");
      await p.waitForSelector("[data-testid=order]");
      expect(await p.locator("[data-testid=gate]").innerText())
        .toContain("not paid");
      await p.click("text=Pay on the payment page");
      await p.waitForURL(/\/checkout\/hosted\//);
      await p.click("button[value=paid]");
      await p.waitForURL(/\/invoices\//);
      const body = await p.locator("main").innerText();
      expect(body).toContain("INV-operator-own-");
      expect(body).toContain("your work is open");
      await p.screenshot({ path: path.join(tmpdir(), "invoices.png") });
      const href = await p.locator("a:has-text('PDF')")
        .getAttribute("href");
      const pdf = await fetch(`${app.url}${href}`);
      expect(pdf.headers.get("content-type")).toBe("application/pdf");
      expect(new TextDecoder().decode((await pdf.arrayBuffer())
        .slice(0, 5))).toBe("%PDF-");
      await ctx.close();
    }, 180_000);

  it("a failed payment holds work and says so", async () => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await signUp(p, "other@example.test", "Dune Studio");
    await p.click("button[name=tier][value=lean]");
    await p.click("text=Pay on the payment page");
    await p.click("button[value=failed]");
    await p.waitForURL(/\/checkout\/[^/]+$/);
    const body = await p.locator("main").innerText();
    expect(body).toContain("did not go through");
    expect(body).toContain("on hold");
    await ctx.close();
  }, 180_000);

  it("refuses a forged call-back", async () => {
    const r = await fetch(`${app.url}/api/pay/callback`, { method: "POST",
      body: JSON.stringify({ id: "x", session: "s" }),
      headers: { "x-signature": "00" } });
    expect(r.status).toBe(400);
    expect((await r.json()).code).toBe("bad-signature");
  });
});
