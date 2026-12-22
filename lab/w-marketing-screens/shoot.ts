// One browser page at 1440x900 (x2), and one screenshot of one address.
import path from "node:path";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { LOOKS, page as sitePage } from "./concept-pages";

type Page = import("playwright").Page;
type Browser = import("playwright").Browser;
export type Shot = { name: string; url: string; ar?: boolean;
  /** Scrolls so that this text is near the top. */
  from?: string;
  /** Clips from the `from` heading to under the `cards` first cards that
   * hold `to`, so the picture ends on whole cards. */
  clip?: { to: string; cards: number };
  /** A phone's window, filed as "<name>-phone". */
  phone?: boolean };

/** Our own sample photograph n. */
export const artOf = (n: number) => readFileSync(path.resolve(
  import.meta.dirname, "../w-app-visual-2/art", `0${n}.jpg`));

export async function openPage(browser: Browser,
  phone = false): Promise<Page> {
  const size = phone ? { viewport: { width: 430, height: 1400 },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
  const c = await browser.newContext({ ...size, colorScheme: "light",
    bypassCSP: true });
  c.setDefaultTimeout(180_000);
  // tsx marks named functions; the page has no such helper
  await c.addInitScript("window.__name = (f) => f");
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

type Box = { x: number; y: number; width: number; height: number };

/** The box of the `from` heading and the cards it heads. */
function clipBox([from, to, cards]: [string, string, number]): Box {
  const holding = (text: string) => [...document.querySelectorAll(
    "main *")].filter((e) => [...e.childNodes].some((n) =>
    n.nodeType === 3 && n.textContent!.trim() === text));
  const carded = (e: Element | null) => {
    const edged = (x: Element) => {
      const s = getComputedStyle(x);
      return parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== "none";
    };
    while (e && !edged(e)) e = e.parentElement;
    return e!;
  };
  const boxes = [holding(from)[0]!, ...holding(to).slice(0, cards)
    .map(carded)].map((e) => e.getBoundingClientRect());
  const x = Math.min(...boxes.map((b) => b.left)) - 16;
  const y = boxes[0]!.top + scrollY - 9;
  return { x, y, width: Math.max(...boxes.map((b) => b.right)) + 16 - x,
    height: Math.max(...boxes.map((b) => b.bottom)) + scrollY + 14 - y };
}

/** The smallest type inside `box`, in the product's own px. */
function smallest(box: Box): number {
  let min = Infinity;
  for (const e of document.querySelectorAll("body *")) {
    const own = [...e.childNodes].some((n) => n.nodeType === 3
      && n.textContent!.trim());
    const b = e.getBoundingClientRect();
    if (!own || b.width < 2 || b.height < 2) continue;
    if (b.bottom + scrollY <= box.y || b.top + scrollY >= box.y
      + box.height) continue;
    const s = getComputedStyle(e);
    if (s.visibility === "visible") {
      min = Math.min(min, parseFloat(s.fontSize));
    }
  }
  return min;
}

/** Files what the site build needs to measure a drawn screen. */
function note(out: string, key: string, text: number, scale: number) {
  const file = path.join(out, "text.json");
  const all = existsSync(file) ? JSON.parse(readFileSync(file, "utf8"))
    : {};
  all[key] = { text, scale };
  writeFileSync(file, `${JSON.stringify(all, null, 1)}\n`);
}

export async function shoot(p: Page, base: string, out: string, s: Shot) {
  const join = s.url.includes("?") ? "&" : "?";
  await p.goto(`${base}${s.url}${join}lang=${s.ar ? "ar" : "en"}`,
    { waitUntil: "networkidle" });
  await settle(p, s.from);
  const key = `marketing-${s.name}${s.ar ? "-ar" : ""}${s.phone
    ? "-phone" : ""}`;
  const file = path.join(out, `${key}.png`);
  const size = p.viewportSize()!;
  const clip = s.clip ? await p.evaluate(clipBox,
    [s.from!, s.clip.to, s.clip.cards] as [string, string, number])
    : undefined;
  if (clip) await p.evaluate(() => window.scrollTo(0, 0));
  note(out, key, await p.evaluate(smallest, clip
    ?? { x: 0, y: 0, ...size }), s.phone ? 3 : 2);
  await p.screenshot({ path: file, ...(clip ? { clip, fullPage: true }
    : {}) });
  console.log(`shot ${file} ${new URL(p.url()).pathname}`);
}
