// Runs one action in the page, as a visitor's hands would.
import type { Page } from "playwright-core";
import { look, pick } from "./observe";
import type { Action } from "./types";

export type Done = { ok: boolean; note: string };

async function settle(page: Page): Promise<void> {
  await page.waitForLoadState("domcontentloaded", { timeout: 5000 })
    .catch(() => undefined);
  await page.waitForTimeout(150);
}

async function click(page: Page, name: string): Promise<Done> {
  const r = pick((await look(page)).controls, name, false);
  if ("error" in r) return { ok: false, note: r.error };
  if (r.control.disabled) {
    return { ok: false, note: `"${r.control.name}" is disabled` };
  }
  await page.locator(`[data-tv="${r.control.index}"]`)
    .click({ timeout: 5000 });
  await settle(page);
  return { ok: true, note: `clicked "${r.control.name}"` };
}

async function type(page: Page, a: Extract<Action, { do: "type" }>):
  Promise<Done> {
  const r = pick((await look(page)).controls, a.field, true);
  if ("error" in r) return { ok: false, note: r.error };
  const at = page.locator(`[data-tv="${r.control.index}"]`);
  if (r.control.role === "combobox") {
    await at.selectOption({ label: a.text }, { timeout: 5000 });
  } else {
    await at.fill(a.text, { timeout: 5000 });
    if (a.submit) await at.press("Enter");
  }
  await settle(page);
  return { ok: true, note: `typed into "${r.control.name}"` };
}

export async function perform(page: Page, a: Action): Promise<Done> {
  try {
    if (a.do === "click") return await click(page, a.control);
    if (a.do === "type") return await type(page, a);
    if (a.do === "scroll") {
      await page.evaluate((d) => window.scrollBy(0,
        (d === "down" ? 1 : -1) * window.innerHeight * 0.8), a.direction);
      await page.waitForTimeout(100);
      return { ok: true, note: `scrolled ${a.direction}` };
    }
    return { ok: true, note: "gave up" };
  } catch (e) {
    const m = e instanceof Error ? e.message.split("\n")[0]! : "failed";
    return { ok: false, note: `the action did not work: ${m}` };
  }
}
