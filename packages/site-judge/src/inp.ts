import type { Page } from "playwright-core";
import { percentile, round } from "./stats";

export interface Inp { worst: number | null; p75: number | null;
  count: number }

/** Interaction durations (ms) from the in-page event observer. */
export function inpFrom(durations: number[], driven: number): Inp {
  if (driven === 0) return { worst: null, p75: null, count: 0 };
  if (durations.length === 0) return { worst: 0, p75: 0, count: driven };
  return { worst: round(Math.max(...durations)),
    p75: round(percentile(durations, 75)), count: driven };
}

const SAFE = "button, summary, [role=button], input, select, textarea";

/** Drive a click, a key press and, on a phone, a tap. */
export async function drive(p: Page, mobile: boolean): Promise<number> {
  let n = 0;
  await p.evaluate(() => scrollTo(0, 0));
  const targets = await p.locator(SAFE).all();
  for (const t of targets.slice(0, 4)) {
    try {
      await t.scrollIntoViewIfNeeded({ timeout: 1000 });
      const box = await t.boundingBox();
      if (!box) continue;
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      if (mobile) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
      n++;
      await p.waitForTimeout(150);
    } catch { /* element moved or detached: skip it */ }
  }
  if (!mobile || n === 0) {
    await p.mouse.click(20, 20); n++;
    await p.waitForTimeout(150);
  }
  for (const k of ["Tab", "Tab", "ArrowDown"]) {
    await p.keyboard.press(k); n++;
    await p.waitForTimeout(150);
  }
  if (mobile) { await p.touchscreen.tap(12, 12); n++; }
  await p.waitForTimeout(300);
  return n;
}

export async function readInp(p: Page, driven: number): Promise<Inp> {
  const ev = await p.evaluate(() => Object.values(
    (window as never as { __judge: { ev: Record<string, number> } })
      .__judge.ev));
  return inpFrom(ev, driven);
}
