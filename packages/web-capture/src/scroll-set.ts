// The phone as a person scrolls it (floor judge, LEDGER 4nt): the
// pictures a viewport shows one after another down the page, one
// picture per horizontal strip moved along, one per fold opened. The
// full-page picture is kept beside them (view.ts). Same rules for our
// screens and for every reference, so the comparison stays fair.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ElementHandle, Page } from "playwright-core";
import { findMoving, partElement, type Found } from "./inpage-set";
import type { SetPart, ScrollSet } from "./types";

/** Pictures in a set, strips and folds included. */
export const SET_CAP = 12;
/** Room kept for strips and for folds before the viewports take the rest. */
const RESERVE = 3;
/** Positions of one strip stacked in its picture. */
const STEPS = 5;

/** How many of each kind fit under the cap: strips and folds first (up
 * to RESERVE each), the viewports take what is left, at least two. */
export function budget(cap: number, strips: number, folds: number) {
  const s = Math.min(strips, RESERVE), f = Math.min(folds, RESERVE);
  return { strips: s, folds: f, viewports: Math.max(2, cap - s - f) };
}

/** The tops of the viewports down a page; when more are needed than the
 * budget holds, evenly spaced ones, always the first and the last. */
export function viewportTops(height: number, vh: number, n: number) {
  const last = Math.max(0, height - vh);
  const all: number[] = [];
  for (let y = 0; y < last; y += vh) all.push(y);
  all.push(last);
  if (all.length <= n) return { tops: all, left: 0 };
  const pick = Array.from({ length: n }, (_, k) => all[Math.round(
    k * (all.length - 1) / (n - 1))]!);
  return { tops: [...new Set(pick)], left: all.length - n };
}

const settle = (page: Page) => page.waitForTimeout(160);

async function viewportPart(page: Page, y: number): Promise<Buffer> {
  await page.evaluate((to) => window.scrollTo(
    { top: to, left: 0, behavior: "instant" }), y);
  await settle(page);
  return page.screenshot({ type: "png" });
}

/** Stacks the pictures top to bottom into one, in the page itself. */
async function stack(page: Page, pngs: Buffer[]): Promise<Buffer> {
  if (pngs.length === 1) return pngs[0]!;
  const b64 = await page.evaluate(async (list) => {
    const maps = await Promise.all(list.map(async (s) => {
      const raw = atob(s);
      const u = Uint8Array.from(raw, (c) => c.charCodeAt(0));
      return createImageBitmap(new Blob([u], { type: "image/png" })); }));
    const c = document.createElement("canvas");
    c.width = Math.max(...maps.map((m) => m.width));
    c.height = maps.reduce((n, m) => n + m.height, 0);
    const g = c.getContext("2d")!;
    let at = 0;
    for (const m of maps) { g.drawImage(m, 0, at); at += m.height; }
    return c.toDataURL("image/png").split(",")[1]!;
  }, pngs.map((p) => p.toString("base64")));
  return Buffer.from(b64, "base64");
}

async function handleOf(page: Page, kind: "strips" | "folds", i: number):
  Promise<ElementHandle<HTMLElement> | null> {
  const h = await page.evaluateHandle(partElement, { kind, i });
  return h.asElement() as ElementHandle<HTMLElement> | null;
}

/** One strip: the same strip at each snap, stacked in one picture. */
async function stripPart(page: Page, i: number, pages: number):
  Promise<Buffer | null> {
  const el = await handleOf(page, "strips", i);
  if (!el) return null;
  await el.evaluate((e) => e.scrollIntoView({ block: "center",
    behavior: "instant" }));
  const shots: Buffer[] = [];
  const n = Math.min(pages, STEPS);
  for (let k = 0; k < n; k++) {
    const at = n === 1 ? 0 : Math.round(k * (pages - 1) / (n - 1));
    await el.evaluate((e, p) => e.scrollTo({ left: p * e.clientWidth,
      behavior: "instant" }), at);
    await settle(page);
    const box = await el.boundingBox();
    if (!box) return null;
    const vp = page.viewportSize()!;
    const y = Math.max(0, box.y), h = Math.min(box.height, vp.height - y);
    if (h < 1) return null;
    shots.push(await page.screenshot({ type: "png",
      clip: { x: 0, y, width: vp.width, height: h } }));
  }
  await el.evaluate((e) => e.scrollTo({ left: 0, behavior: "instant" }));
  return stack(page, shots);
}

/** One fold: opened, the screen at it, then closed again. */
async function foldPart(page: Page, i: number, how: "details" | "aria"):
  Promise<Buffer | null> {
  const el = await handleOf(page, "folds", i);
  if (!el) return null;
  await el.evaluate((e) => e.scrollIntoView({ block: "start",
    behavior: "instant" }));
  await page.evaluate(() => window.scrollBy(0, -70));
  if (how === "details") await el.evaluate((e) => {
    (e as HTMLDetailsElement).open = true; });
  else {
    const before = page.url();
    await el.click({ timeout: 3000 }).catch(() => undefined);
    if (page.url() !== before) { await page.goBack().catch(() => null);
      return null; }
  }
  await page.waitForTimeout(450);
  const png = await page.screenshot({ type: "png" });
  if (how === "details") await el.evaluate((e) => {
    (e as HTMLDetailsElement).open = false; });
  else if (await el.getAttribute("aria-expanded") === "true") {
    await el.click({ timeout: 3000 }).catch(() => undefined);
  }
  return png;
}

const NAMES = { viewport: "viewport", strip: "strip", fold: "fold" } as const;

/** Takes the set for the phone: files go to `out/scroll/`. */
export async function captureScrollSet(page: Page, out: string,
  size: string, height: number, cap = SET_CAP): Promise<ScrollSet> {
  const vp = page.viewportSize()!;
  const found: Found = await page.evaluate(findMoving);
  const b = budget(cap, found.strips.length, found.folds.length);
  const v = viewportTops(height, vp.height, b.viewports);
  mkdirSync(join(out, "scroll"), { recursive: true });
  const parts: SetPart[] = [];
  const add = (kind: SetPart["kind"], at: number, label: string,
    png: Buffer | null) => {
    if (!png) return;
    const file = `scroll/${size}-${String(parts.length + 1)
      .padStart(2, "0")}-${NAMES[kind]}.png`;
    writeFileSync(join(out, file), png);
    parts.push({ kind, file, at, label });
  };
  for (const y of v.tops) add("viewport", y,
    `${y}px of ${height}px`, await viewportPart(page, y));
  for (const s of found.strips.slice(0, b.strips)) add("strip", s.y,
    s.label, await stripPart(page, s.i, s.pages));
  for (const f of found.folds.slice(0, b.folds)) add("fold", f.y,
    f.label, await foldPart(page, f.i, f.how));
  await page.evaluate(() => window.scrollTo(
    { top: 0, left: 0, behavior: "instant" }));
  return { viewport: { w: vp.width, h: vp.height }, cap, parts,
    found: { strips: found.strips.length, folds: found.folds.length },
    left: { viewports: v.left, strips: found.strips.length - b.strips,
      folds: found.folds.length - b.folds } };
}
