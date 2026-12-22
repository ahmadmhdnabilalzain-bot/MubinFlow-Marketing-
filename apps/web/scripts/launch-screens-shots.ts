// Photographs the two launch cards in both languages at both widths,
// and keeps what the page sent, to be searched for the token.
import path from "node:path";
import { chromium } from "../tests/e2e/kit";

const WIDTHS = [["390", 390, 844], ["1440", 1440, 900]] as const;

export async function browse(url: string, job: string, out: string) {
  const browser = await chromium.launch();
  const seen: string[] = [], shots: string[] = [];
  const open = async (session: string, width = 1440, height = 900) => {
    const ctx = await browser.newContext({ deviceScaleFactor: 2,
      viewport: { width, height } });
    await ctx.addCookies([{ name: "mf_session", value: session, url }]);
    const page = await ctx.newPage();
    page.on("response", async (r: { url(): string;
      text(): Promise<string> }) => {
      if (r.url().startsWith(url)) {
        seen.push(await r.text().catch(() => ""));
      }
    });
    return { ctx, page };
  };
  const go = async (page: import("playwright").Page, lang: string,
    query = "") => {
    await page.goto(`${url}/client/job/${job}?lang=${lang}${query}`,
      { waitUntil: "networkidle", timeout: 120_000 });
    await page.waitForSelector("[data-testid=hosting]");
  };
  /** The two cards, from the top of the first to the foot of the last. */
  const shoot = async (session: string, name: string, query = "") => {
    for (const lang of ["en", "ar"]) {
      for (const [w, width, height] of WIDTHS) {
        const { ctx, page } = await open(session, width, height);
        await go(page, lang, query);
        const a = (await page.locator("[data-testid=host-access]")
          .boundingBox())!;
        const b = (await page.locator("[data-testid=domain]")
          .boundingBox())!;
        const file = `${name}-${lang}-${w}.jpg`;
        await page.screenshot({ path: path.join(out, file),
          fullPage: true, type: "jpeg", quality: 60, clip: { x: a.x,
            y: a.y, width: a.width, height: b.y + b.height - a.y } });
        const over = await page.evaluate(() =>
          document.documentElement.scrollWidth - window.innerWidth);
        shots.push(`${file}: sideways scroll ${over}px`);
        await ctx.close();
      }
    }
  };
  return { open, go, shoot, seen, shots, close: () => browser.close() };
}
