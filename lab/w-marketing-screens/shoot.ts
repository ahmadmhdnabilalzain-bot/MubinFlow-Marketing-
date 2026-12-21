// One browser page at 1440x900 (x2), and one screenshot of one address.
import path from "node:path";
import { readFileSync } from "node:fs";
import { LOOKS, page as sitePage } from "./concept-pages";

type Page = import("playwright").Page;
type Browser = import("playwright").Browser;
export type Shot = { name: string; url: string; ar?: boolean;
  /** Scrolls so that this text is near the top. */
  from?: string };

/** Our own sample photograph n. */
export const artOf = (n: number) => readFileSync(path.resolve(
  import.meta.dirname, "../w-app-visual-2/art", `0${n}.jpg`));

export async function openPage(browser: Browser): Promise<Page> {
  const c = await browser.newContext({ viewport: { width: 1440,
    height: 900 }, deviceScaleFactor: 2, colorScheme: "light",
  bypassCSP: true });
  c.setDefaultTimeout(180_000);
  // the made-up bakery's "private link": answered here, never sent
  const body = sitePage(LOOKS[0]!, 0, "data:image/jpeg;base64,"
    + artOf(1).toString("base64"));
  await c.route("https://preview.kestrel.example/**", (r) => r.fulfill(
    { contentType: "text/html; charset=utf-8", body }));
  return c.newPage();
}

async function settle(p: Page, from?: string) {
  await p.waitForFunction(() => !/Loading your page/.test(
    document.body.innerText), null, { timeout: 120_000 });
  // the dev server's own badge is not part of the product
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) =>
      i.decode().catch(() => undefined)));
  });
  if (from) await p.getByText(from, { exact: true }).first()
    .evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top
      + window.scrollY - 80));
  await p.waitForTimeout(1500);
}

export async function shoot(p: Page, base: string, out: string, s: Shot) {
  const join = s.url.includes("?") ? "&" : "?";
  await p.goto(`${base}${s.url}${join}lang=${s.ar ? "ar" : "en"}`,
    { waitUntil: "networkidle" });
  await settle(p, s.from);
  const file = path.join(out, `marketing-${s.name}${s.ar ? "-ar" : ""}.png`);
  await p.screenshot({ path: file });
  console.log(`shot ${file} ${new URL(p.url()).pathname}`);
}
