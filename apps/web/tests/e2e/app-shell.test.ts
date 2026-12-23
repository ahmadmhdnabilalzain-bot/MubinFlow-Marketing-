// Screenshots of /start and the client shell (docs/screens/app-shell).
// Set SHELL_SHOTS=1 to write them; the checks always run.
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, makeRun, signInAs, startApp, type Server } from "./kit";

// a normal run writes to a temp folder, never into the repository
const OUT = process.env.SHELL_SHOTS === "1"
  ? path.resolve(import.meta.dirname, "../../../../docs/screens/app-shell")
  : mkdtempSync(path.join(tmpdir(), "app-shell-"));
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  app = await startApp(makeRun(), 3151, { MARKETING_SIGNUP: "scripted" });
  browser = await chromium.launch();
  mkdirSync(OUT, { recursive: true });
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

const SIZES = { phone: [360, 740], desktop: [1280, 800] } as const;

describe("/start and the client shell", () => {
  for (const [name, [width, height]] of Object.entries(SIZES)) {
    for (const lang of ["en", "ar"] as const) {
      it(`/start signed out, ${name} ${lang}`, async () => {
        const ctx = await browser.newContext({ viewport: { width,
          height }, deviceScaleFactor: 1 });
        const p = await ctx.newPage();
        await p.goto(`${app.url}/start?lang=${lang}`, { timeout: 90_000 });
        expect(p.url()).toContain("/sign-up");
        expect(p.url()).toContain("next=%2Fclient");
        expect(p.url()).toContain(`lang=${lang}`);
        expect(await p.locator("html").getAttribute("lang")).toBe(lang);
        await p.screenshot({ path: `${OUT}/start-${name}-${lang}.png` });
        await ctx.close();
      }, 120_000);
      it(`client home, ${name} ${lang}`, async () => {
        const ctx = await browser.newContext({ viewport: { width,
          height }, deviceScaleFactor: 1 });
        const p = await ctx.newPage();
        await signInAs(p, app.url, "owner");
        await p.goto(`${app.url}/start?lang=${lang}`, { timeout: 90_000 });
        await p.waitForLoadState("networkidle");
        expect(new URL(p.url()).pathname).toBe("/client");
        const over = await p.evaluate(() =>
          document.documentElement.scrollWidth > innerWidth);
        expect(over).toBe(false);
        if (width < 768) expect(await p.locator(
          "nav.fixed a").count()).toBe(5);
        await p.screenshot({ path: `${OUT}/home-${name}-${lang}.png` });
        await ctx.close();
      }, 120_000);
    }
  }
});
