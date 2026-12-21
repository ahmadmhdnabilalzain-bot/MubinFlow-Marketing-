// Live proof: node lab/cap-map/web-c/glow-surfaces/proof.mjs
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire(path.join(here,
  "../../../../packages/site-runtime/package.json"));
const { chromium } = req("playwright-core");
const exe = ["/opt/pw-browsers/chromium"].find((p) => fs.existsSync(p));
const out = path.join(here, "out"); fs.mkdirSync(out, { recursive: true });
const url = "file://" + path.join(here, "index.html");
const log = [];
const say = (s) => { log.push(s); console.log(s); };
const browser = await chromium.launch(
  exe ? { executablePath: exe } : {});
const runs = [
  ["1440-dark", { width: 1440, height: 1000 }, {}, ""],
  ["1440-light", { width: 1440, height: 1000 }, {}, "?theme=light"],
  ["375-dark", { width: 375, height: 2600 }, { hasTouch: false }, ""],
  ["1440-reduced", { width: 1440, height: 1000 },
    { reducedMotion: "reduce" }, ""],
];
for (const [name, viewport, opts, q] of runs) {
  const ctx = await browser.newContext({ viewport, ...opts });
  const page = await ctx.newPage();
  await page.goto(url + q); await page.waitForTimeout(300);
  const g = await page.evaluate(() => window.__glow);
  say(`[${name}] live flags ${JSON.stringify(g.live)} reducedMotion=` +
    g.env.reducedMotion);
  const vars = (sel, names) => page.$eval(sel, (el, n) =>
    n.map((k) => el.style.getPropertyValue(k)), names);
  const box = async (sel) => (await (await page.$(sel)).boundingBox());
  // spotlight
  const sp = "#spotlight .card:nth-child(2)", sb = await box(sp);
  await page.screenshot({ path: `${out}/${name}-0-rest.png`, fullPage: true });
  await page.mouse.move(sb.x + sb.width * 0.7, sb.y + sb.height * 0.3);
  await page.mouse.move(sb.x + sb.width * 0.75, sb.y + sb.height * 0.35);
  say(`[${name}] spotlight vars ` +
    JSON.stringify(await vars(sp, ["--spot-x", "--spot-y", "--spot-on"])));
  // beam
  const bm = "#beam .card:nth-child(3)";
  const a1 = await page.$eval(bm, (el) =>
    getComputedStyle(el, "::after").backgroundImage.length);
  const p1 = await page.$eval(bm, (el) =>
    getComputedStyle(el, "::after").getPropertyValue("--beam-angle"));
  await page.waitForTimeout(900);
  const p2 = await page.$eval(bm, (el) =>
    getComputedStyle(el, "::after").getPropertyValue("--beam-angle"));
  say(`[${name}] beam gradient length ${a1}; angle ${p1.trim()} -> ` +
    `${p2.trim()}; radius ` + await page.$eval(bm, (el) =>
      getComputedStyle(el).borderRadius));
  // glare
  const gl = "#glare .card:nth-child(1)", gb = await box(gl);
  const peak = (buf) => page.evaluate(async (b64) => {
    const im = new Image(); im.src = "data:image/png;base64," + b64;
    await im.decode();
    const c = document.createElement("canvas");
    c.width = im.width; c.height = im.height;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let hi = 0, sum = 0;
    for (let i = 0; i < d.length; i += 4) {
      const v = d[i] + d[i + 1] + d[i + 2]; sum += v; if (v > hi) hi = v;
    }
    return { sum, hi };
  }, buf.toString("base64"));
  await page.mouse.move(gb.x - 40, gb.y - 40);
  await page.waitForTimeout(200);
  const rest = await peak(await page.screenshot({ clip: gb,
    fullPage: true }));
  await page.mouse.move(gb.x + gb.width - 4, gb.y + gb.height / 2);
  await page.waitForTimeout(250);
  const mid = await peak(await page.screenshot({ clip: gb,
    fullPage: true }));
  say(`[${name}] glare pixel sum rest ${rest.sum} -> mid-sweep ` +
    `${mid.sum} (${mid.sum === rest.sum ? "unchanged" : "changed"})`);
  await page.screenshot({ path: `${out}/${name}-2-glare.png`, clip: gb, fullPage: true });
  say(`[${name}] glare vars ` + JSON.stringify(await vars(gl,
    ["--glare-angle", "--glare-from", "--glare-on"])));
  await page.screenshot({ path: `${out}/${name}-1-spot.png`,
    fullPage: true });
  // measured contrast: text hidden, glow at its peak, worst pixel
  const cc = "#spotlight .card:nth-child(1)", cb = await box(cc);
  await page.mouse.move(cb.x + cb.width * 0.3, cb.y + cb.height * 0.2);
  await page.mouse.move(cb.x + cb.width * 0.31, cb.y + cb.height * 0.21);
  const textCss = await page.$eval(cc + " p",
    (e) => getComputedStyle(e).color);
  await page.addStyleTag({ content: `${cc} *{color:transparent!important}` });
  const png = (await page.screenshot({ clip: cb, fullPage: true })).toString("base64");
  const m = await page.evaluate(async ([b64, textCss]) => {
    const im = new Image(); im.src = "data:image/png;base64," + b64;
    await im.decode();
    const c = document.createElement("canvas");
    c.width = im.width; c.height = im.height;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    const lin = (v) => { v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const L = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) +
      0.0722 * lin(b);
    let lo = 9, hi = -9;
    for (let i = 0; i < d.length; i += 4) {
      const l = L(d[i], d[i + 1], d[i + 2]);
      if (l < lo) lo = l; if (l > hi) hi = l;
    }
    const t = textCss.match(/\d+/g).map(Number), lt = L(...t);
    const cr = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    return { worst: Math.min(cr(lt, lo), cr(lt, hi)) };
  }, [png, textCss]);
  say(`[${name}] measured worst text contrast on glow ` +
    m.worst.toFixed(2));
  // contrast: text colour against the brightest painted pixel behind it
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${out}/run.log`, log.join("\n") + "\n");
