// The picture sheet of the form elements: each one at rest and in the
// states a person meets (hover, focus, typed, pressed, chosen), taken
// in Chromium at 2x and set on one page. Our own pictures, for review.
//   node --import tsx <this file> <out dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";
import { buildPage } from "./check";
import { FORM_ELEMENTS } from "./specs";

type Shot = { label: string; png: string };
const out = process.argv[2] ?? "/tmp/sheet";
mkdirSync(out, { recursive: true });

async function card(p: Page, id: string, what: string) {
  const png = await p.locator(`[data-spec=${id}]`).screenshot();
  return { label: what, png: png.toString("base64") };
}

/** The states, by element, with the real input events. */
async function states(p: Page, id: string): Promise<Shot[]> {
  const q = (s: string) => p.locator(`[data-spec=${id}] ${s}`);
  const shots: Shot[] = [await card(p, id, "rest")];
  const more = async (what: string, act: () => Promise<void>) => {
    await act(); await p.waitForTimeout(350);
    shots.push(await card(p, id, what));
  };
  if (id === "text-field") await more("hover", () => q("input").first()
    .hover());
  if (id === "text-field") await more("focus, typed", async () => {
    await q("input").first().focus(); await p.keyboard.type("Layla Al"); });
  if (id === "otp-input") await more("typed 4 2 7", async () => {
    await q("input").first().focus(); await p.keyboard.type("427"); });
  if (id === "phone-field") await more("typed, shaped", async () => {
    await q("input").first().focus(); await p.keyboard.type("501234567"); });
  if (id === "switch") await more("pressed", async () => {
    const b = await q("button").boundingBox();
    await p.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2);
    await p.mouse.down(); });
  if (id === "switch") await more("off", async () => {
    await p.mouse.up(); });
  if (id === "checkbox") await more("hover", () => q("input").nth(1)
    .hover());
  if (id === "segmented") await more("second chosen", () => q("label")
    .nth(1).click());
  if (id === "range") await more("moved to the end", async () => {
    await q("input").focus(); await p.keyboard.press("End"); });
  if (id === "stepper") await more("plus pressed", () => q("button")
    .nth(1).click());
  return shots;
}

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const file = await buildPage();
for (const [lang, mode] of [["en", "light"], ["ar", "dark"]] as const) {
  const p = await browser.newPage({ viewport: { width: 560, height: 900 },
    deviceScaleFactor: 2 });
  await p.addInitScript("window.__name = (f) => f");
  await p.goto(`file://${file}?lang=${lang}&mode=${mode}`);
  await p.waitForSelector("[data-spec]");
  let html = `<body dir="${lang === "ar" ? "rtl" : "ltr"}" style="margin:0;`
    + `padding:32px;background:${mode === "dark" ? "#0e1118" : "#eef0f4"};`
    + `font:600 13px system-ui;color:#8a93a3"><div style="display:grid;`
    + `grid-template-columns:repeat(2,minmax(0,1fr));gap:24px">`;
  for (const s of FORM_ELEMENTS) {
    const shots = await states(p, s.id);
    html += `<section><h3 style="margin:0 0 8px">${s.name}</h3>`
      + shots.map((x) => `<figure style="margin:0 0 10px"><img `
        + `style="max-width:100%;border-radius:16px" src="data:image/png;`
        + `base64,${x.png}"><figcaption>${x.label}</figcaption></figure>`)
        .join("") + "</section>";
  }
  html += "</div></body>";
  const h = await browser.newPage({ viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1 });
  await h.setContent(html);
  const name = `forms-${lang}-${mode}.png`;
  await h.screenshot({ path: join(out, name), fullPage: true });
  writeFileSync(join(out, `${name}.html`), html);
  await p.close(); await h.close();
}
await browser.close();
console.log(`sheets in ${out}`);
