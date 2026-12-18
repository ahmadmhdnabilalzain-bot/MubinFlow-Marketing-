// Pointer art at close range: each pointer at the largest size, one
// picture each, for checking the drawing.
import fs from "node:fs";
import path from "node:path";
import { bundle, openPage } from "./bundle";

const out = process.argv[2] ?? "zoom";
fs.mkdirSync(out, { recursive: true });
const { browser, page } = await openPage(await bundle());
const ids = (process.argv[3] ?? "").split(",").filter(Boolean);
for (const id of ids) {
  const r: string[] = await page.evaluate(([i]) =>
    (globalThis as never as { LIVE: { film: (...a: unknown[]) =>
      string[] } }).LIVE.film(i, { size: 2 }, { w: 120, h: 120, keys:
      [{ t: 0, x: 40, y: 40 }], bg: "#10151c", dpr: 3 }, [0.5]),
  [id] as const);
  fs.writeFileSync(path.join(out, `${id}.png`),
    Buffer.from(r[0]!.split(",")[1]!, "base64"));
}
await browser.close();
