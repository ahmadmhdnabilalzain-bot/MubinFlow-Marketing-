import { join } from "node:path";
import type { Browser } from "playwright-core";
import { isPhoneWidth, pageHeight, SITE_WIDTHS }
  from "../../contract/src/site-widths.mjs";
import { sideways } from "../../contract/src/site-overflow.mjs";
import { open } from "./browser";
import { pageUrl, slug } from "./run";
import type { Locale } from "./types";

export const WIDTHS = SITE_WIDTHS;

export interface WidthRun { page: string; locale: Locale; width: number;
  overflowX: boolean; scrollWidth: number;
  /** Elements that stick out past the right or left edge. */
  wide: string[];
  /** Text cut off by a box that hides its overflow. */
  clipped: string[]; shot: string }

// Runs in the page. A string so no build step can rewrite it.
/** Read in the page; `W` is the width asked for, not `innerWidth`,
 *  which a phone widens to fit whatever overflows. */
export const widthScript = (W: number): string => String.raw`((W) => {
  const nm = (e) => e.tagName.toLowerCase()
    + (typeof e.className === 'string' && e.className.trim()
      ? '.' + e.className.trim().split(/\s+/)[0] : '');
  const box = (e) => e.getBoundingClientRect();
  const hid = (s) => /hidden|clip/.test(s.overflowX + s.overflowY);
  const clipper = (e) => { for (let a = e.parentElement; a
    && a !== document.documentElement; a = a.parentElement)
      if (/hidden|clip|auto|scroll/.test(getComputedStyle(a).overflowX))
        return a; return null; };
  const els = [...document.body.querySelectorAll('*')].filter((e) => {
    const r = box(e), s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'
      && s.opacity !== '0' && s.display !== 'none';
  });
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3
    && (n.textContent || '').trim());
  const wide = els.filter((e) => {
    const r = box(e);
    return (r.right + scrollX > W + 1 || r.left + scrollX < -1)
      && !clipper(e)
      && getComputedStyle(e).position !== 'fixed';
  }).map((e) => nm(e) + ' (' + Math.round(box(e).left) + ' to '
    + Math.round(box(e).right) + ')');
  const clipped = els.filter((e) => {
    if (!own(e)) return false;
    const s = getComputedStyle(e);
    if (s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none')
      return false;
    if (hid(s) && (e.scrollWidth > e.clientWidth + 1
      || e.scrollHeight > e.clientHeight + 1)) return true;
    const a = clipper(e), r = box(e);
    if (!a || !hid(getComputedStyle(a))) return false;
    if (a.scrollWidth > a.clientWidth * 2) return false;
    const c = box(a);
    const cut = r.right > c.right + 1 || r.left < c.left - 1
      || r.bottom > c.bottom + 1;
    const seen = r.right > c.left && r.left < c.right;
    return cut && seen;
  }).map((e) => nm(e) + ': "' + (e.textContent || '').trim().slice(0, 40)
    + '"');
  return { wide: wide.slice(0, 6), clipped: clipped.slice(0, 6) };
})(`.concat(`${W})`);

/** Render one page at each settled width; flag sideways scroll
 *  and clipped text; save a screenshot of each. */
export async function widthSweep(b: Browser, base: string, page: string,
  l: Locale, o: { out: string; param: string; arPath?: string }):
  Promise<WidthRun[]> {
  const runs: WidthRun[] = [];
  for (const width of WIDTHS) {
    const phone = isPhoneWidth(width);
    const v = { name: phone ? "phone" as const : "desktop" as const,
      width, height: pageHeight(width, phone ? 800 : 900), mobile: phone };
    const op = await open(b, v, l, {});
    await op.page.goto(pageUrl(base, page, l, o));
    await op.page.waitForLoadState("load");
    await op.page.waitForTimeout(500);
    const across = await op.page.evaluate(sideways, width);
    const r = { ...await op.page.evaluate(widthScript(width)) as Pick<
      WidthRun, "wide" | "clipped">, scrollWidth: across.width,
    overflowX: across.over };
    const s = slug(page);
    const shot = join(o.out, `width-${width}-${l}${s ? `-${s}` : ""}.png`);
    await op.page.screenshot({ path: shot });
    await op.ctx.close();
    runs.push({ page, locale: l, width, shot, ...r });
  }
  return runs;
}

export function formatWidths(rs: WidthRun[]): string {
  return rs.map((r) => `${r.page} ${r.locale} ${r.width}px: `
    + (r.overflowX || r.clipped.length ? [
      r.overflowX ? `sideways scroll (${r.scrollWidth}px wide)` : "",
      ...r.wide.slice(0, 3).map((w) => `sticks out: ${w}`),
      ...r.clipped.slice(0, 3).map((c) => `clipped: ${c}`),
    ].filter(Boolean).join("; ") : "fits")).join("\n");
}
