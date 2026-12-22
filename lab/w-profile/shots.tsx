// Pictures of the client's profile page on the live run's invented
// client, phone and desktop. The real component and the app's own CSS,
// rendered without the server. Run from apps/web:
//   node --import tsx ../../lab/w-profile/shots.tsx <scratch> <out>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { ProfileView } from
  "../../apps/web/src/components/client/profile-view";
import { marketingDossierChange } from
  "../../packages/contract/src/marketing-dossier-ops";

const need = createRequire(path.resolve("package.json"));
const tailwind = need("@tailwindcss/postcss");
const postcss = createRequire(need.resolve("@tailwindcss/postcss"))("postcss");
const { chromium } = need("playwright");
const React = need("react");
const { renderToStaticMarkup } = need("react-dom/server");
(globalThis as { React?: unknown }).React = React;
const [work, out] = process.argv.slice(2) as [string, string];
const held = JSON.parse(readFileSync(path.join(work, "service",
  "client-dossier", "sidr-post.json"), "utf8")).value;
const line = held.facts.find((f: { area: string }) => f.area === "today");
const shown = marketingDossierChange(held, line.id,
  "Today the guard signs for parcels and residents queue for them.",
  "2026-12-22T12:00:00Z") ?? held;

async function main() {
  const file = path.resolve("src/app/globals.css");
  const css = (await postcss([tailwind()]).process(
    readFileSync(file, "utf8"), { from: file })).css;
  const nothing = async () => {};
  const body = renderToStaticMarkup(<ProfileView profile={shown} l="en"
    remove={nothing} confirm={nothing} change={nothing} />);
  mkdirSync(out, { recursive: true });
  const page = path.join(work, "profile.html");
  writeFileSync(page, `<!doctype html><html lang="en" dir="ltr"><head>`
    + `<meta charset="utf-8"><meta name="viewport" `
    + `content="width=device-width,initial-scale=1"><style>${css}</style>`
    + `</head><body>${body}</body></html>`);
  const browser = await chromium.launch();
  for (const [name, width, height] of [["phone", 390, 844],
    ["desktop", 1440, 900]] as const) {
    const p = await browser.newPage({ viewport: { width, height } });
    await p.goto(`file://${page}`);
    const over = await p.evaluate(() => document.documentElement
      .scrollWidth - window.innerWidth);
    await p.screenshot({ path: path.join(out, `${name}.png`) });
    await p.screenshot({ path: path.join(out, `${name}-full.png`),
      fullPage: true });
    console.log(name, "sideways overflow", over);
    await p.close();
  }
  await browser.close();
}
void main();
