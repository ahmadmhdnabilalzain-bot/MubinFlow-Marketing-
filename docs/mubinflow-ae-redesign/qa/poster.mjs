// node poster.mjs <baseUrl> <outDir>: renders the still posters the page
// shows before (or without) the 3D scene, from the scene itself.
import { createRequire } from "node:module";
const req = createRequire(
  process.env.PW_FROM ||
    new URL("../../../packages/arabic-check/package.json",
    import.meta.url).pathname,
);
const { chromium } = req("playwright-core");
const [, , base, out] = process.argv;
const b = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: [
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});
const shot = async (path, w, h, dpr, sel, file) => {
  const ctx = await b.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: dpr,
    bypassCSP: true,
  });
  const p = await ctx.newPage();
  await p.goto(base + path, { waitUntil: "load" });
  await p.waitForFunction(
    () => document.querySelector("[data-hero]").dataset.scene === "on",
    null,
    { timeout: 20000 },
  );
  await p.waitForTimeout(1500);
  await p.addStyleTag({
    content:
      ".hero__text,.tour__stops,.tour__scroll,.scene__poster" +
      "{visibility:hidden!important}",
  });
  await p.locator(sel).screenshot({ path: `${out}/${file}.png` });
  await ctx.close();
};
await shot("/", 1440, 900, 1, ".tour__stage", "poster-wide-ltr");
await shot("/ar/", 1440, 900, 1, ".tour__stage", "poster-wide-rtl");
await shot("/", 390, 844, 2, "canvas.scene", "poster-tall");
await b.close();
