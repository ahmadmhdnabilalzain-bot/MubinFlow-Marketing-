// A contact sheet for study: every cursor through one scripted run,
// three pictures each. Writes PNG files to the folder given.
import fs from "node:fs";
import path from "node:path";
import { bundle, openPage } from "./bundle";

const out = process.argv[2] ?? "gallery";
const only = process.argv[3]?.split(",");
fs.mkdirSync(out, { recursive: true });
const { browser, page } = await openPage(await bundle());
const ids: string[] = await page.evaluate(() => (globalThis as never as {
  LIVE: { ids: () => string[] } }).LIVE.ids());
const DOMS = ["magnetic", "liquid-glass", "liquid-glass-trail",
  "variable-type"];
const keys = [{ t: 0, x: 50, y: 150 }, { t: 0.5, x: 150, y: 90 },
  { t: 1.0, x: 260, y: 170 }, { t: 1.5, x: 340, y: 110 },
  { t: 1.7, x: 340, y: 110, down: true }, { t: 2.0, x: 340, y: 110,
    down: true }, { t: 2.1, x: 340, y: 110 }, { t: 2.4, x: 300, y: 140 }];
for (const id of ids) {
  if (only && !only.includes(id)) continue;
  const dom = DOMS.includes(id);
  const shots = [1.0, 1.75, 2.4];
  try {
    const r: string[] = await page.evaluate(([i, k, s, d]) =>
      (globalThis as never as { LIVE: { film: (...a: unknown[]) =>
        string[] } }).LIVE.film(i, null, { w: 400, h: 260, keys: k,
        bg: "#10151c", dpr: 2 }, s, d), [id, keys, shots, dom] as const);
    r.forEach((u, n) => fs.writeFileSync(path.join(out, `${id}-${n}.png`),
      Buffer.from(u.split(",")[1]!, "base64")));
  } catch (e) { console.error(id, (e as Error).message.slice(0, 200)); }
}
await browser.close();
