// Local stills of the built page (software GL: for looking only).
// node tools/still.mjs <url> <out-prefix> <width> <height> y1,y2,...
import { chromium } from
  "../../packages/site-check/node_modules/playwright-core/index.mjs";

const [url, out, w, h, ys] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--use-gl=angle",
  "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
  "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h },
  deviceScaleFactor: 1 });
p.on("console", (m) => m.type() === "error" && console.log("ERR", m.text()));
p.on("pageerror", (e) => console.log("PAGEERR", e.message));
await p.goto(url, { waitUntil: "load" });
if (process.env.HIDE) {
  await p.addStyleTag({ content: "main,.company,.bar,.pin,.skip"
    + "{visibility:hidden!important}" });
}
await p.waitForTimeout(4000);
for (const y of ys.split(",")) {
  await p.evaluate((v) => scrollTo(0, v), +y);
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}-${y}.png` });
}
await b.close();
