// A signed-in client with a paid order writes in its chat on a 390 px
// phone, and reads their words in the thread (LEDGER 4qp).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, signInAs, startApp, type Server } from "./kit";
import { jobWorld, markPaid } from "../job-world";

let browser: Awaited<ReturnType<typeof chromium.launch>>;
let app: Server;

beforeAll(async () => {
  const w = await jobWorld();
  await markPaid(w.kit, w.orderId);
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  await w.kit.close();
  app = await startApp(folder, 3176);
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

describe("a paid order's chat", () => {
  it.each(["en", "ar"])("takes a message and shows it (%s)",
    async (lang) => {
      const ctx = await browser.newContext({ viewport: { width: 390,
        height: 844 } });
      const p = await ctx.newPage();
      await signInAs(p, app.url, "owner");
      await p.goto(`${app.url}/client/chat?service=website&lang=${lang}`);
      const box = p.locator('[data-testid="reply"] textarea');
      await box.waitFor({ timeout: 90_000 });
      const words = `How far is the work? (${lang})`;
      await box.fill(words);
      await p.locator('[data-testid="reply"] button[type="submit"]')
        .first().click();
      await p.getByText(words).first().waitFor({ timeout: 60_000 });
      expect(await p.locator('[data-testid="no-reply"]').count()).toBe(0);
      await ctx.close();
    }, 180_000);
});
