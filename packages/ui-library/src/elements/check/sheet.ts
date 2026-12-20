// The picture sheet of a unit's elements: each at rest and in the states
// a person meets, taken in Chromium at 2x on one page. Our own pictures,
// for review. A unit gives the states of each element.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";
import { buildPage } from "./browser";

export type Shot = { label: string; png: string };

/** A picture of one element's section, as a labelled shot. */
export async function card(p: Page, id: string, label: string):
  Promise<Shot> {
  const png = await p.locator(`[data-spec=${id}]`).screenshot();
  return { label, png: png.toString("base64") };
}

export type SheetUnit = { entry: string; slug: string;
  items: { id: string; name: string }[];
  states: (p: Page, id: string) => Promise<Shot[]> };

const page = (html: string, dark: boolean, rtl: boolean) =>
  `<body dir="${rtl ? "rtl" : "ltr"}" style="margin:0;padding:32px;`
  + `background:${dark ? "#0e1118" : "#eef0f4"};font:600 13px system-ui;`
  + `color:#8a93a3"><div style="display:grid;grid-template-columns:`
  + `repeat(2,minmax(0,1fr));gap:24px">${html}</div></body>`;

export async function renderSheet(u: SheetUnit, out: string):
  Promise<void> {
  mkdirSync(out, { recursive: true });
  const b: Browser = await chromium.launch({
    executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
  const file = await buildPage(u.entry);
  for (const [lang, mode] of [["en", "light"], ["ar", "dark"]] as const) {
    const p = await b.newPage({ viewport: { width: 560, height: 900 },
      deviceScaleFactor: 2 });
    await p.addInitScript("window.__name = (f) => f");
    await p.goto(`file://${file}?lang=${lang}&mode=${mode}`);
    await p.waitForSelector("[data-spec]");
    let html = "";
    for (const s of u.items) {
      const shots = await u.states(p, s.id);
      html += `<section><h3 style="margin:0 0 8px">${s.name}</h3>`
        + shots.map((x) => `<figure style="margin:0 0 10px"><img `
          + `style="max-width:100%;border-radius:16px" src="data:image/png;`
          + `base64,${x.png}"><figcaption>${x.label}</figcaption></figure>`)
          .join("") + "</section>";
    }
    const h = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await h.setContent(page(html, mode === "dark", lang === "ar"));
    const name = `${u.slug}-${lang}-${mode}.png`;
    await h.screenshot({ path: join(out, name), fullPage: true });
    writeFileSync(join(out, `${name}.html`), page(html, mode === "dark",
      lang === "ar"));
    await p.close(); await h.close();
  }
  await b.close();
}
