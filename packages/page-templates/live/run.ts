// Live run: every template rendered in headless Chromium today, both
// languages, desktop and phone; covers and facts go to lab/.
import fs from "node:fs";
import path from "node:path";
import { MARKETING_TEMPLATES, marketingTemplateRender } from "../src/index";
import { inspect, launch } from "./browser";

const OUT = path.resolve(import.meta.dirname, "../../../lab/w-gap-templates");
fs.mkdirSync(path.join(OUT, "covers"), { recursive: true });
const b = await launch();
const rows: string[] = [];
for (const t of MARKETING_TEMPLATES) {
  for (const lang of ["en", "ar"] as const) {
    const html = marketingTemplateRender(t.id,
      { preview: true, settings: { lang } }).html;
    const d = await inspect(b, html, 1280, lang === "en" ? {
      path: path.join(OUT, "covers", `${t.id}.jpg`), full: false }
      : undefined);
    const p = await inspect(b, html, 390);
    const ok = !d.errors.length && !p.errors.length && !d.external.length
      && p.scrollW <= p.clientW && !p.overflowing;
    rows.push(`| ${t.id} | ${lang} | ${d.height} | ${p.height} | ${
      ok ? "ok" : "FAIL"} |`);
  }
}
await b.close();
const head = `# Live run, ${new Date().toISOString().slice(0, 10)}\n\n`
  + `Real tool: headless Chromium via playwright-core, every template `
  + `from the public API, English and Arabic.\n\n`
  + `| template | lang | page height 1280 | page height 390 | result |\n`
  + `|---|---|---|---|---|\n`;
fs.writeFileSync(path.join(OUT, "live-run.md"),
  `${head}${rows.join("\n")}\n`);
console.log(rows.filter((r) => r.includes("FAIL")).length, "failures");
