import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, startApp, type Server } from "./kit";

const WEB = path.resolve(import.meta.dirname, "../..");
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  const folder = mkdtempSync(path.join(tmpdir(), "web-signup-fee-"));
  const r = spawnSync("npx", ["tsx", "scripts/set-study-fee.ts", folder,
    "250.00"], { cwd: WEB, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  app = await startApp(folder, 3133, { MARKETING_SIGNUP: "scripted" });
  browser = await chromium.launch();
}, 300_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

type Page = import("playwright").Page;

async function signUp(p: Page, email: string, business: string) {
  await p.goto(`${app.url}/sign-up`);
  await p.fill("#email", email);
  await p.click("form:has(#email) button[type=submit]");
  const note = await p.locator("[data-testid=scripted-note]").innerText();
  await p.fill("#code", /\d{6}/.exec(note)![0]);
  await p.click("form:has(#code) button[type=submit]");
  await p.fill("#business", business);
  await p.fill("#mobile", "050 000 0001");
  await p.check("input[name=accept]");
  await p.click("form:has(#business) button[type=submit]");
  await p.waitForURL(/\/checkout\/[^/?]+$/);
}

describe("the study fee", () => {
  it("holds the study until it is paid, then shows its progress",
    async () => {
      const ctx = await browser.newContext({ viewport: { width: 390,
        height: 844 } });
      const p = await ctx.newPage();
      await signUp(p, "fee@example.test", "Fee Cafe");
      expect(await p.locator("[data-testid=study-fee-card]").innerText())
        .toContain("AED 250.00");
      expect(await p.locator("[data-testid=progress]").count()).toBe(0);
      expect(await p.locator("main").innerText())
        .toContain("tiers are being prepared");
      await p.screenshot({ path: path.join(tmpdir(), "fee.png"),
        fullPage: true });
      await p.click("[data-testid=study-fee-card] button");
      await p.waitForURL(/\/checkout\/hosted\//);
      await p.click("button[value=paid]");
      await p.waitForURL(/\/invoices\//);
      const client = p.url().split("/invoices/")[1]!;
      await p.goto(`${app.url}/checkout/${client}`);
      const body = await p.locator("main").innerText();
      expect(body).toContain("Study fee paid");
      expect(await p.locator("[data-testid=progress]").count()).toBe(1);
      expect(body).toContain("tiers are being prepared");
      await ctx.close();
    }, 180_000);
});
