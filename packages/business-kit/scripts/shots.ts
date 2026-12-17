// Renders the digital card pages of three made-up clients in Chromium
// at phone width, English and Arabic, light and dark, and with the
// share sheet open; files the pictures: `tsx scripts/shots.ts <dir>`.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { type Layout, cardPage, layoutFor } from "../src/card-page";
import { viewOf } from "../src/gate";
import { identity } from "../tests/fixtures";
import { cafeIdentity, cafeShot, clinicIdentity, clinicShot,
  contractingShot } from "../tests/fixtures-more";

const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2];
if (!out) throw new Error("usage: shots <dir>");
mkdirSync(out, { recursive: true });
const samples = [["contracting", identity, contractingShot],
  ["clinic", clinicIdentity, clinicShot], ["cafe", cafeIdentity, cafeShot]];
const browser = await chromium.launch();
type Mode = { layout: Layout; scheme: "light" | "dark"; open: boolean };
for (const [name, id, sh] of samples as [string, typeof identity,
  typeof contractingShot][]) {
  const en = viewOf(sh, "en"), ar = viewOf(sh, "ar");
  const dflt = layoutFor(en, 0);
  const modes: Mode[] = [];
  for (const layout of ["cover", "portrait"] as Layout[]) {
    modes.push({ layout, scheme: "light", open: false });
    if (layout === dflt) modes.push({ layout, scheme: "dark", open: false },
      { layout, scheme: "light", open: true });
  }
  for (const v of [en, ar]) {
    for (const m of modes) {
      const html = cardPage(id, v, en, ar, 0, m.layout);
      const page = await browser.newPage({ viewport: { width: 390,
        height: 844 }, deviceScaleFactor: 2 });
      await page.emulateMedia({ reducedMotion: "reduce",
        colorScheme: m.scheme });
      await page.setContent(html);
      if (m.open) await page.click("summary");
      const h = await page.evaluate(() => document.body.scrollHeight);
      await page.setViewportSize({ width: 390, height: Math.max(844, h) });
      const tag = `${name}-${m.layout}-${v.lang}-${m.scheme}` +
        (m.open ? "-share" : "");
      await page.screenshot({ path: join(out, `${tag}.jpg`), type: "jpeg",
        quality: 82 });
      if (v.lang === "ar" && m.scheme === "light" && !m.open) {
        const ok = await page.evaluate(() => {
          const t = document.querySelector("bdi")!.firstChild as Text;
          const xs: number[] = [];
          for (let i = 0; i < t.length; i++) {
            const r = document.createRange();
            r.setStart(t, i); r.setEnd(t, i + 1);
            xs.push(r.getBoundingClientRect().left);
          }
          return xs.every((x, i) => i === 0 || x >= xs[i - 1]!);
        });
        console.log(`${tag}: number reads in order: ${ok}`);
        if (!ok) throw new Error("number reads reversed");
      }
      await page.close();
    }
  }
}
await browser.close();
