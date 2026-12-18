import { writeFileSync, mkdirSync } from "node:fs";
import { MARKETING_MODELS, marketingPose } from "../src/index";
import { bundle, openPage } from "./bundle";
const only = process.argv[2];
const { browser, page } = await openPage(await bundle());
page.on("pageerror", (e) => console.log("pageerror:", e.message));
mkdirSync("/tmp/mock", { recursive: true });
for (const m of MARKETING_MODELS) {
  if (only && !only.split(",").includes(m.id)) continue;
  const p = marketingPose(m.poses[0]!);
  const s = { tilt: p.tilt, turn: p.turn, lean: p.lean, zoom: p.zoom,
    perspective: p.perspective, mood: m.mood };
  const url = await page.evaluate(([i, q]) => (globalThis as unknown as {
    LIVE: { shoot: (...a: unknown[]) => string } }).LIVE.shoot(i, q, 400,
    500), [m.id, s] as const);
  writeFileSync(`/tmp/mock/${m.id}.png`, Buffer.from(url.split(",")[1]!,
    "base64"));
}
await browser.close();
