// One browser page at 1440x900 (x2), and one screenshot of one address.
import path from "node:path";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { picture } from "./pictures";
import { LOOKS, page as sitePage } from "./concept-pages";

type Page = import("playwright").Page;
type Browser = import("playwright").Browser;
export type Shot = { name: string; url: string; ar?: boolean;
  /** Clips to the outermost cards first..last of the page, with the
   * heading over the first where `head` is set. */
  cards: [number, number]; head?: boolean;
  /** A phone's window, filed as "<name>-phone". */
  phone?: boolean };

export async function openPage(browser: Browser,
  phone = false): Promise<Page> {
  const size = phone ? { viewport: { width: 390, height: 2000 },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
  const c = await browser.newContext({ ...size, colorScheme: "light",
    bypassCSP: true });
  c.setDefaultTimeout(180_000);
  // tsx marks named functions; the page has no such helper
  await c.addInitScript("window.__name = (f) => f");
  // the made-up tea house's "private link": answered here, never sent
  const body = sitePage(LOOKS[0]!, 0, "data:image/jpeg;base64,"
    + readFileSync(picture(1)).toString("base64"));
  await c.route("https://preview.majlis.example/**", (r) => r.fulfill(
    { contentType: "text/html; charset=utf-8", body }));
  const p = await c.newPage();
  p.on("console", (m) => { if (/^0 /.test(m.text())) {
    console.log(m.text()); } });
  return p;
}

async function settle(p: Page) {
  await p.waitForFunction(() => !/Loading your page/.test(
    document.body.innerText), null, { timeout: 120_000 });
  // the dev server's own badge is not part of the product
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) =>
      i.decode().catch(() => undefined)));
  });
  await p.waitForTimeout(1500);
}

type Box = { x: number; y: number; width: number; height: number };

/** The box of the outermost cards first..last: a crop of whole cards. */
function clipBox([first, last, head]: [number, number, boolean]): Box {
  const edged = (e: Element) => {
    const s = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    return r.width > 200 && r.height > 60 && (parseFloat(s.borderTopWidth) > 0
      && parseFloat(s.borderBottomWidth) > 0 || s.boxShadow !== "none")
      && parseFloat(s.borderTopLeftRadius) > 4;
  };
  const cards = [...document.querySelectorAll("main *")].filter(edged)
    .filter((e, _i, all) => !all.some((o) => o !== e && o.contains(e)));
  console.log(cards.map((c, i) => `${i} ${(c as HTMLElement).innerText
    .slice(0, 40).replace(/\n/g, " | ")}`).join(" || "));
  const boxes = cards.slice(first, last + 1)
    .map((e) => e.getBoundingClientRect());
  const h = head && [...document.querySelectorAll("main :is(h1,h2)")]
    .filter((e) => !cards.some((c) => c.contains(e)) && e
      .getBoundingClientRect().bottom <= boxes[0]!.top + 2).pop();
  if (h) boxes.unshift(h.getBoundingClientRect());
  const x = Math.min(...boxes.map((b) => b.left)) - 16;
  // with no heading the text above stands close: a thinner margin
  const y = Math.min(...boxes.map((b) => b.top)) + scrollY - (h ? 16 : 8);
  return { x, y, width: Math.max(...boxes.map((b) => b.right)) + 16 - x,
    height: Math.max(...boxes.map((b) => b.bottom)) + scrollY + 8 - y };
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
  await settle(p);
  const key = `marketing-${s.name}${s.ar ? "-ar" : ""}${s.phone
    ? "-phone" : ""}`;
  const file = path.join(out, `${key}.png`);
  const clip = await p.evaluate(clipBox,
    [...s.cards, !!s.head] as [number, number, boolean]);
  await p.evaluate(() => window.scrollTo(0, 0));
  note(out, key, await p.evaluate(smallest, clip), s.phone ? 3 : 2);
  await p.screenshot({ path: file, clip, fullPage: true });
  console.log(`shot ${file} ${new URL(p.url()).pathname}`);
}
