// The mount, in headless Chromium: it animates, follows the pointer,
// and under reduced motion draws one settled still and never moves.
import { afterAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { bundle, chromiumFound, openPage } from "../live/bundle";

const has = chromiumFound();
const opts = { cloth: { cols: 13, rows: 9, width: 240, height: 160,
  pins: "top" as const, wind: { x: 80, z: 240, gust: 0.6 } }, warm: 1 };
type L = { open: (o: unknown, l: string) => { mode: string };
  frames: () => number; sum: () => number; wait: (m: number) =>
  Promise<void>; setLook: (l: string) => void; mid: () => number };
const call = <T,>(p: Page, fn: keyof L, ...a: unknown[]) =>
  p.evaluate(([f, x]) => (globalThis as unknown as { LIVE: Record<string,
    (...y: unknown[]) => unknown> }).LIVE[f as string]!(...(x as unknown[])),
  [fn, a] as const) as Promise<T>;
const closers: Browser[] = [];
afterAll(async () => { for (const b of closers) await b.close(); });

describe.skipIf(!has)("cloth in a browser", () => {
  it("runs: frames keep coming and the picture changes", async () => {
    const { browser, page } = await openPage(await bundle());
    closers.push(browser);
    expect((await call<{ mode: string }>(page, "open", opts,
      "solid")).mode).toBe("live");
    const a = await call<number>(page, "sum");
    const f0 = await call<number>(page, "frames");
    await call(page, "wait", 400);
    expect(await call<number>(page, "frames")).toBeGreaterThan(f0 + 3);
    expect(await call<number>(page, "sum")).not.toBe(a);
  });
  it("follows real pointer events: a push moves the sheet", async () => {
    const { browser, page } = await openPage(await bundle());
    closers.push(browser);
    await call(page, "open", { ...opts, cloth: { ...opts.cloth,
      wind: { x: 0, z: 0 } } }, "solid");
    await call(page, "wait", 300);
    const rest = await call<number>(page, "mid");
    await page.mouse.move(60, 60);
    for (let k = 0; k < 20; k++) {
      await page.mouse.move(60 + k * 6, 70); await call(page, "wait", 16);
    }
    expect(Math.abs((await call<number>(page, "mid")) - rest))
      .toBeGreaterThan(1.5);
  });
  it("switches look and redraws", async () => {
    const { browser, page } = await openPage(await bundle());
    closers.push(browser);
    await call(page, "open", opts, "solid");
    const s = await call<number>(page, "sum");
    await call(page, "setLook", "glass");
    expect(await call<number>(page, "sum")).not.toBe(s);
  });
  it("under reduced motion draws one still and never moves", async () => {
    const { browser, page } = await openPage(await bundle(), true);
    closers.push(browser);
    const r = await call<{ mode: string }>(page, "open", opts, "solid");
    expect(r.mode).toBe("still");
    const a = await call<number>(page, "sum");
    const f = await call<number>(page, "frames");
    await page.mouse.move(60, 60); await page.mouse.move(150, 90);
    await call(page, "wait", 400);
    expect(await call<number>(page, "frames")).toBe(f);
    expect(await call<number>(page, "sum")).toBe(a);
  });
});
