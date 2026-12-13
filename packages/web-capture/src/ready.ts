// Waits for a page to hold real content, and says when all it holds
// is a loader. It reads only what a visitor sees; nothing is typed.
import type { Page } from "playwright-core";

export type Pulse = { text: number; links: number; imgs: number;
  height: number; spinner: boolean; top: number };
export type Ready = { ready: boolean; loaderOnly: boolean;
  waitedMs: number; text: number };

/** What the page holds right now, counted in the page itself. */
export function pulse(): Pulse {
  const vis = (e: Element) => { const s = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    return s.display !== "none" && s.visibility !== "hidden"
      && Number(s.opacity) > 0.05 && r.width > 0 && r.height > 0; };
  const name = new RegExp("(^|[\\s_-])(loader|loading|spinner|preloader"
    + "|splash|skeleton|shimmer)", "i");
  let spinner = false;
  for (const e of Array.from(document.querySelectorAll("[class],[id],"
    + "[role=progressbar],[aria-busy=true]")).slice(0, 4000)) {
    const tag = `${e.className && typeof e.className === "string"
      ? e.className : ""} ${e.id}`;
    if (!(name.test(tag) || e.getAttribute("role") === "progressbar"
      || e.getAttribute("aria-busy") === "true")) continue;
    if (!vis(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.width * r.height > innerWidth * innerHeight * 0.05) {
      spinner = true; break; }
  }
  const text = (document.body?.innerText ?? "").replace(/\s+/g, " ")
    .trim().length;
  // Text and pictures that sit in the first screen.
  let top = 0;
  const walk = document.createTreeWalker(document.body, NodeFilter
    .SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const e = n.parentElement;
    if (!e || /^(script|style|noscript)$/i.test(e.tagName) || !vis(e))
      continue;
    const r = e.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) top += (n.textContent ?? "")
      .trim().length;
  }
  for (const i of Array.from(document.images)) {
    const r = i.getBoundingClientRect();
    if (vis(i) && i.naturalWidth > 1 && r.width > 80 && r.height > 80
      && r.top < innerHeight && r.bottom > 0) top += 100;
  }
  return { text, spinner, top,
    links: document.querySelectorAll("a[href]").length,
    imgs: Array.from(document.images).filter((i) => i.complete
      && i.naturalWidth > 1).length,
    height: Math.max(document.documentElement.scrollHeight,
      document.body?.scrollHeight ?? 0) };
}

/** True if a pulse is a page that shows real content. */
export const solid = (p: Pulse, vh: number): boolean =>
  !p.spinner && p.top >= 40 && p.text >= 120
  && (p.links >= 3 || p.height > vh * 1.3);

/** True if the pulse is only a loader: little text, no way onward. */
export const onlyLoader = (p: Pulse, vh: number): boolean =>
  !solid(p, vh) && (p.links < 3 && p.text < 120
    && (p.spinner || p.height <= vh * 1.3)
  || p.top < 40 && p.height <= vh * 2.5);

/** Polls until the page is solid and has stopped changing, or `maxMs`
 * has passed. Never a fixed delay: a quick page returns at once. */
export async function waitReady(page: Page, maxMs = 12000): Promise<Ready> {
  const vh = page.viewportSize()?.height ?? 800;
  const t0 = Date.now();
  let last = "", still = 0, p = await page.evaluate(pulse);
  while (Date.now() - t0 < maxMs) {
    const key = `${p.text}/${p.links}/${p.imgs}/${p.height}`;
    still = key === last ? still + 1 : 0;
    last = key;
    if (solid(p, vh) && still >= 2) break;
    await page.waitForTimeout(300);
    p = await page.evaluate(pulse).catch(() => p);
  }
  return { ready: solid(p, vh), loaderOnly: onlyLoader(p, vh),
    waitedMs: Date.now() - t0, text: p.text };
}
