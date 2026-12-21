// Live proof: every control in Chromium at 390 and 1440 wide, four ways
// (English and Arabic, light and dark). Writes screenshots under
// lab/cap-map/web-a/cap-ui-micro and the report the lead files.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Page } from "playwright-core";
import { MICRO_SPECS } from "../src";
import type { Measure } from "./audit";
import { auditAll, openView, startGallery, viewName, type View }
  from "./harness";

const ROOT = resolve(import.meta.dirname, "../../..");
const OUT = resolve(ROOT, "lab/cap-map/web-a/cap-ui-micro");
const REPORT = resolve(ROOT, "docs/verification/cap-ui-micro.txt");

/** Put a control in the state worth looking at before the picture. */
async function stage(p: Page, id: string): Promise<void> {
  if (id === "tooltip") {
    await p.locator(".mu-tip button").focus();
    await p.waitForTimeout(400);
  }
  if (id === "modal") {
    await p.locator(".mu-btn").first().click();
    await p.waitForTimeout(400);
  }
  if (id === "accordion") await p.locator(".mu-acc-head").nth(1).click();
}

async function main(): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  const { file, browser } = await startGallery();
  const lines: string[] = [];
  let bad = 0;
  for (const lang of ["en", "ar"] as const)
    for (const mode of ["light", "dark"] as const)
      for (const width of [390, 1440]) {
        const v: View = { lang, mode, width };
        const page = await openView(browser, file, v, 1000);
        const issues = await auditAll(page);
        bad += issues.length;
        const m = await page.evaluate(() => (window as unknown as {
          MicroAudit: { measure: () => Measure[] } }).MicroAudit.measure());
        lines.push(`${viewName(v)}: ${issues.length} audit issues`);
        for (const r of m) lines.push(`  ${r.spec.padEnd(11)} controls `
          + `${String(r.controls).padStart(2)}  smallest side `
          + `${r.minTarget.toFixed(1)} px  weakest text `
          + `${r.minContrast.toFixed(2)}:1`);
        await page.close();
        for (const s of MICRO_SPECS) {
          const q = await openView(browser, file, { ...v, only: s.id }, 700);
          await stage(q, s.id);
          const open = await auditAll(q);
          bad += open.length;
          if (open.length) lines.push(`  ${s.id} staged: ${open.length}`
            + ` issues ${JSON.stringify(open)}`);
          const shot = `${s.id}-${viewName(v)}.png`;
          await q.screenshot({ path: resolve(OUT, shot) });
          await q.close();
        }
      }
  await browser.close();
  const head = [`cap-ui-micro live proof, run ${new Date().toISOString()}`,
    "Chromium via our own gallery build (packages/ui-micro).",
    `${MICRO_SPECS.length} controls x 8 views (en/ar, light/dark, 390/1440)`,
    `= ${MICRO_SPECS.length * 8} pictures in lab/cap-map/web-a/cap-ui-micro/`,
    `Audit issues in all views (idle and staged): ${bad}`,
    "Spend: none (no model, no fal).",
    ""];
  writeFileSync(REPORT, head.concat(lines).join("\n") + "\n");
  console.log(`done, ${bad} audit issues`);
}
await main();
