// Live proof of the scene variables: bundles the page, opens headless
// Chromium (software WebGL2), runs three variants through the real
// shader runtime, files the stills and the numbers.
import { build } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openPage } from "./bundle";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(here,
  "../../../lab/cap-map/web-a/cap-scene-variables");
const js = (await build({ entryPoints: [path.join(here,
  "variables-page.ts")], bundle: true, write: false, format: "iife",
  platform: "browser", alias: { "@payroll/marketing-site-shaders":
    path.join(here, "shim.ts") } })).outputFiles[0]!.text;
const { browser, page } = await openPage(js);
const res = await page.evaluate(() => (globalThis as unknown as {
  VARS_PROOF: () => Promise<{ out: object; shots: Record<string,
    string> }> }).VARS_PROOF());
await browser.close();
mkdirSync(dir, { recursive: true });
for (const [k, url] of Object.entries(res.shots))
  writeFileSync(path.join(dir, `${k}.png`),
    Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
writeFileSync(path.join(dir, "run.json"),
  JSON.stringify(res.out, null, 1) + "\n");
console.log(JSON.stringify(res.out));
