// The client's timeline on the home page in a browser (LEDGER 4yn, 4kg),
// drawn from a copy of our own site's real order store (read only, never
// the live folder). TIMELINE_SHOTS names a folder for screenshots.
import { cpSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, mainText, signInAs, startApp, type Server }
  from "./kit";

const CLIENT = "mubinflow-ae-site";
const STORE = path.resolve(import.meta.dirname, "../../../..",
  "jobs", CLIENT, "order.json.store");
const SHOTS = process.env["TIMELINE_SHOTS"];
const TALL = 2600;
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  const folder = mkdtempSync(path.join(tmpdir(), "web-timeline-"));
  cpSync(STORE, path.join(folder, "host"), { recursive: true });
  writeFileSync(path.join(folder, "decisions.json"), JSON.stringify({
    client: CLIENT, people: { owner: { userId: "u-owner-fixture",
      name: "Fixture Owner", role: "client-owner" } } }));
  app = await startApp(folder, 3184);
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

type Step = { step: string | null; at: string };

async function home(lang: "en" | "ar", width: number) {
  const ctx = await browser.newContext({ deviceScaleFactor: 2,
    viewport: { width, height: 900 } });
  await ctx.addCookies([{ name: "mf_locale", value: lang, url: app.url }]);
  const p = await ctx.newPage();
  await signInAs(p, app.url, "owner");
  await p.goto(`${app.url}/client`);
  await mainText(p);
  const box = p.locator('[data-testid="order-timeline"]');
  await box.waitFor({ timeout: 90_000 });
  if (SHOTS) {
    // tall for the crop, so no fixed bar lies across the card
    await p.setViewportSize({ width, height: TALL });
    await box.screenshot({ path: path.join(SHOTS,
      `timeline-${lang}-${width}.png`) });
    await p.setViewportSize({ width, height: 900 });
    await box.evaluate((el: Element) => {
      el.scrollIntoView();
      scrollBy(0, -88);
    });
    await p.screenshot({ path: path.join(SHOTS,
      `screen-${lang}-${width}.png`) });
  }
  const steps: Step[] = await p.locator('[data-testid="timeline-entry"]')
    .evaluateAll((rows: Element[]) => rows.map((r) => ({
      step: r.getAttribute("data-step"),
      at: r.closest("li")?.querySelector("time")
        ?.getAttribute("dateTime") ?? "" })));
  const text = await box.innerText();
  const next = await p.locator('[data-testid="timeline-next"]').first()
    .getAttribute("data-step");
  await ctx.close();
  return { steps, text, next };
}

describe("the real order's timeline on the client's home", () => {
  it("shows its recorded steps, newest first, with nothing internal",
    async () => {
      const { steps, text, next } = await home("en", 1100);
      // this order has no sign-up, so no payment is asked of it; which
      // step is next moves as our own order does
      expect(next).toMatch(/^[a-z-]+$/);
      expect(next).not.toBe("payment");
      if (SHOTS) {
        writeFileSync(path.join(SHOTS, "render.txt"), `${text}\n`);
      }
      const times = steps.map((s: Step) => s.at);
      expect(times.every(Boolean)).toBe(true);
      expect(times).toEqual([...times].sort().reverse());
      const names = steps.map((s: Step) => s.step);
      expect(names).toContain("brief-amended");
      // 4yg: changes in a row are one row; one signed in between is not
      expect(names.filter((n, i) => n === "brief-amended"
        && names[i - 1] === n)).toEqual([]);
      expect(text).toMatch(/\d+ changes, last on/);
      expect(text).not.toMatch(/USD|AED|agent|council|claude|refus/i);
    }, 180_000);
  it.each([["en", 1440], ["en", 390], ["ar", 1440], ["ar", 1100],
    ["ar", 390]] as const)("reads in %s at %i px", async (lang, width) => {
    const { steps } = await home(lang, width);
    expect(steps.length).toBeGreaterThan(2);
  }, 180_000);
});
