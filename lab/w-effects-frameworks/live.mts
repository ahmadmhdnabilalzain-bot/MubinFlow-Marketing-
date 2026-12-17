// Live run (LEDGER 4kg): every preset, as a React and as a Svelte
// export, is mounted in Chromium, pictured and checked: live, drawing,
// not blank, still under reduced motion, gone after unmount.
// Run from the repository root:
//   node --import tsx lab/w-effects-frameworks/live.mts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { MARKETING_EFFECT_NAMES, PRESET_NAMES, chromiumPath,
  marketingExportEffect, type PresetName } from
  "../../packages/site-shaders/src/index";

const here = path.resolve("lab/w-effects-frameworks");
const work = path.join(here, "build");
const pkg = path.resolve("packages/site-shaders");
// the dev dependencies live in the package, not at the root
const need = createRequire(path.join(pkg, "package.json"));
const load = (m: string) => import(pathToFileURL(need.resolve(m)).href);
const { build } = await load("esbuild");
const { chromium } = (await load("playwright-core")).default;
const svc = await load("svelte/compiler");
const compile = svc.compile ?? svc.default.compile;
const BRAND = ["#101820", "#ff2d2d", "#2dff5a", "#2d6bff", "#ffee2d"];
const ALL = [...PRESET_NAMES, ...MARKETING_EFFECT_NAMES] as PresetName[];
mkdirSync(work, { recursive: true });
mkdirSync(path.join(here, "pictures"), { recursive: true });

const sveltePlugin = { name: "svelte", setup(b: any) {
  b.onLoad({ filter: /\.svelte$/ }, (a: any) => ({ loader: "js",
    contents: compile(readFileSync(a.path, "utf8"), { generate: "client",
      filename: a.path }).js.code })); } };

async function bundle(name: PresetName, fw: "react" | "svelte") {
  const x = marketingExportEffect(name, BRAND, { format: fw });
  writeFileSync(path.join(work, x.file), x.code);
  const cname = x.file.replace(/\..*$/, "");
  const entry = path.join(work, `${fw}-${name}.entry.${fw === "react"
    ? "tsx" : "ts"}`);
  writeFileSync(entry, fw === "react"
    ? `import { createRoot } from "react-dom/client";
import { ${cname} } from "./${cname}";
const root = createRoot(document.getElementById("app")!);
(window as any).mountFx = () => root.render(<${cname} />);
(window as any).unmountFx = () => root.render(null);`
    : `import { mount, unmount } from "svelte";
import C from "./${cname}.svelte";
let inst: any;
(window as any).mountFx = () => {
  inst = mount(C, { target: document.getElementById("app")! }); };
(window as any).unmountFx = () => unmount(inst);`);
  const out = path.join(work, `${fw}-${name}.js`);
  await build({ entryPoints: [entry], outfile: out, bundle: true,
    format: "iife", jsx: "automatic", plugins: [sveltePlugin],
    nodePaths: [path.join(pkg, "node_modules")],
    define: { "process.env.NODE_ENV": '"production"' },
    conditions: ["browser"], logLevel: "error" });
  return out;
}

const exe = chromiumPath();
if (!exe) throw new Error("no chromium");
const browser = await chromium.launch({ executablePath: exe,
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader"] });
const rows: string[] = [];
let failed = 0;
const html = (js: string) => `<!doctype html><body style="margin:0">
<div id="app" style="width:480px;height:300px"></div>
<script>${js.replace(/<\/script/g, "<\\/script")}</script>`;

async function inkOf(page: any, png: Buffer) {
  return page.evaluate(async (b64: string) => {
    const im = new Image(); im.src = "data:image/png;base64," + b64;
    await im.decode();
    const c = document.createElement("canvas"); c.width = im.width;
    c.height = im.height; const g = c.getContext("2d")!;
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const seen = new Set<number>(); let s = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      seen.add((d[i]! >> 3) << 10 | (d[i + 1]! >> 3) << 5 | d[i + 2]! >> 3);
      s += d[i + 1]!; n++; }
    const m = s / n; let v = 0;
    for (let i = 1; i < d.length; i += 4) v += (d[i]! - m) ** 2;
    return { colours: seen.size, variance: v / n }; }, png.toString("base64"));
}

for (const fw of ["react", "svelte"] as const) for (const name of ALL) {
  const file = await bundle(name, fw);
  const js = readFileSync(file, "utf8");
  const tag = `${fw}/${name}`;
  const errs: string[] = [];
  const page = await browser.newPage({ viewport: { width: 480,
    height: 300 } });
  page.on("pageerror", (e: Error) => errs.push(e.message));
  await page.setContent(html(js));
  await page.evaluate("window.mountFx()");
  // software GL draws the heavy shaders slowly: wait for a second frame
  await page.waitForFunction(() => ((document.querySelector(
    "#app > div") as any)?.__frames ?? 0) >= 2, null, { timeout: 30000 });
  const live = await page.evaluate(() => {
    const e = document.querySelector("#app > div") as any;
    return { fx: e.getAttribute("data-fx"), frames: e.__frames ?? 0,
      canvas: !!e.querySelector("canvas") }; });
  const png = await page.screenshot({
    path: path.join(here, "pictures", `${fw}-${name}.png`) });
  const ink = await inkOf(page, png);
  await page.evaluate("window.unmountFx()");
  await page.waitForTimeout(300);
  const gone = await page.evaluate(() =>
    document.querySelectorAll("canvas").length);
  await page.close();
  const rm = await browser.newPage({ viewport: { width: 480, height: 300 },
    reducedMotion: "reduce" });
  await rm.setContent(html(js));
  await rm.evaluate("window.mountFx()");
  await rm.waitForTimeout(300);
  const calm = await rm.evaluate(() => {
    const e = document.querySelector("#app > div") as any;
    return { fx: e.getAttribute("data-fx"), why: e.getAttribute("data-why"),
      canvas: !!e.querySelector("canvas") }; });
  await rm.close();
  const ok = live.fx === "live" && live.frames >= 2 && live.canvas
    && ink.colours > 8 && ink.variance > 1 && gone === 0
    && calm.fx === "still" && calm.why === "reduced-motion"
    && !calm.canvas && errs.length === 0;
  if (!ok) failed++;
  rows.push(`${ok ? "PASS" : "FAIL"} ${tag} fx=${live.fx} `
    + `frames=${live.frames} colours=${ink.colours} `
    + `variance=${ink.variance.toFixed(1)} canvasesAfterUnmount=${gone} `
    + `reduced=${calm.fx}/${calm.why} errors=${errs.length}`);
  console.log(rows[rows.length - 1]);
}
await browser.close();
const stamp = new Date().toISOString().slice(0, 10);
writeFileSync(path.join(here, "log.txt"), `live run ${stamp}\n`
  + rows.join("\n") + `\n${rows.length - failed}/${rows.length} passed\n`);
if (failed) process.exit(1);
